// Shared by the foreground fallback and the service worker. No credentials in storage.
globalThis.KVDelivery = (() => {
  const tag = (mode, workspace) => 'kv-send-v1:' + mode + ':' + workspace
  function parse(value) {
    const match = /^kv-send-v1:(live|staff):([0-9a-f]{24})$/.exec(value)
    return match && {mode:match[1], workspace:match[2]}
  }
  const grant = now => ({until:now+3600000, attempts:0, next:now, state:'queued'})
  async function deliver({mode, workspace, draft, get, put, remove, valid, request, now=Date.now()}) {
    const job=draft.delivery
    if(!job || job.state==='paused' || !valid(draft) || draft.partial) return 'skip'
    async function save(state, next=0) {
      const latest=await get(draft.id)
      if(!latest || latest.delivery?.until!==job.until || latest.audio!==draft.audio)return 'cancelled'
      await put({...latest,delivery:{...job,state,next}})
      return state
    }
    if(!Number.isSafeInteger(job.until)||job.until<=now||job.until>now+3600000)return save('paused')
    if(job.next>now)return 'queued'
    function retry(response){
      const seconds=response?.headers.get('retry-after')
      if(response && (!seconds || !/^\d+$/.test(seconds)))return save('paused')
      job.attempts++
      const next=now+Math.max(Number(seconds||0)*1000,2000*2**job.attempts)
      return job.attempts>4||next>=job.until?save('paused'):save('queued',next)
    }
    const headers={'x-kv-mode':mode}
    let info
    try {
      const r=await request('/api/list',{headers,cache:'no-store',redirect:'error',signal:AbortSignal.timeout(12000)})
      if(r.status===429)return retry(r)
      if(r.status>=500)return retry()
      if(!r.ok)return save('paused')
      info=await r.json()
    } catch {return retry()}
    if(info.workspace!==workspace||info.role!=='worker'||!(mode==='live'?info.live:info.managed)||!Array.isArray(info.cases))return save('paused')
    const existing=info.cases.find(c=>c.id===draft.id)
    const complete=c=>c?.id===draft.id&&c.audioRef===draft.id&&c.source&&c.evidence&&typeof c.evidence==='object'
    if(!complete(existing)){
      // Never repeat a possibly billed POST after a crash, timeout or lost receipt.
      if(existing||job.state==='sending'||!info.online)return save('paused')
      if(await save('sending')!=='sending')return 'cancelled'
      const {id,action,lang,audio,capturedAt,importedAt,mixed,detect}=draft
      try {
        const r=await request('/api/worker',{method:'POST',headers:{...headers,'x-field':'1','content-type':'application/json'},
          body:JSON.stringify({id,action,lang,audio,capturedAt,importedAt,mixed,detect,workspace,liveConsent:'review-v1'}),
          redirect:'error',signal:AbortSignal.timeout(57000)})
        if(!r.ok||!complete(await r.json()))return save('paused')
      }catch{return save('paused')}
    }
    const latest=await get(draft.id)
    if(latest?.audio!==draft.audio||latest.delivery?.until!==job.until)return 'cancelled'
    await remove(draft.id)
    return 'delivered'
  }
  async function process(mode,workspace,store,valid){
    const run=async()=>{
      let pending=false
      for(const d of await store('getAll')){
        if(!d.delivery||d.delivery.state==='paused')continue
        const draft=await store('get',d.id)
        if(!draft?.delivery)continue
        const state=await deliver({mode,workspace,draft,valid,
          request:(...args)=>fetch(...args),get:id=>store('get',id),
          put:d=>store('put',d),remove:id=>store('delete',id)})
        if(state==='queued')pending=true
      }
      return pending
    }
    return navigator.locks?navigator.locks.request(tag(mode,workspace),run):run()
  }
  return {tag,parse,grant,deliver,process}
})()
