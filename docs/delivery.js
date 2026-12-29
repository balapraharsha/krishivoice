// Shared by the foreground fallback and the service worker. No credentials in storage.
globalThis.KVDelivery = (() => {
  const tag = (mode, workspace) => 'kv-send-v1:' + mode + ':' + workspace
  function parse(value) {
    const match = /^kv-send-v1:(live|staff):([0-9a-f]{24})$/.exec(value)
    return match && {mode:match[1], workspace:match[2]}
  }
  function retryDelay(value,now=Date.now()){
    if(!value)return null
    if(/^\d+$/.test(value))return Number(value)*1000
    const date=Date.parse(value)
    return Number.isFinite(date)&&new Date(date).toUTCString()===value?Math.max(0,date-now):null
  }
  const grant = now => ({until:now+3600000, attempts:0, next:now, state:'queued'})
  // Recheck consent and recording identity inside the write transaction.
  // A concurrent cancellation or replacement must win over a stale network callback.
  function change(db,draft,update){
    return new Promise((resolve,reject)=>{
      const tx=db.transaction('drafts','readwrite')
      const store=tx.objectStore('drafts')
      const read=store.get(draft.id)
      let applied=false
      read.onsuccess=()=>{
        const row=read.result
        if(!row||row.audio!==draft.audio||row.delivery?.until!==draft.delivery?.until)return
        const next=update(row)
        if(next===undefined)return
        if(next===null)store.delete(draft.id)
        else store.put(next)
        applied=true
      }
      tx.oncomplete=()=>resolve(applied)
      tx.onabort=()=>reject(tx.error)
    })
  }
  async function deliver({mode, workspace, draft, get, put, remove, valid, request, atomic, now=Date.now()}) {
    const job=draft.delivery&&{...draft.delivery}
    if(!job || job.state==='paused' || !valid(draft) || draft.partial) return 'skip'
    async function save(state, next=0) {
      if(atomic){
        const ok=await atomic(draft,row=>({...row,delivery:{...job,state,next}}))
        return ok?state:'cancelled'
      }
      const latest=await get(draft.id)
      if(!latest || latest.delivery?.until!==job.until || latest.audio!==draft.audio)return 'cancelled'
      await put({...latest,delivery:{...job,state,next}})
      return state
    }
    if(!['queued','sending'].includes(job.state)||!Number.isInteger(job.attempts)||job.attempts<0||job.attempts>4||!Number.isFinite(job.next)||!Number.isSafeInteger(job.until)||job.until<=now||job.until>now+3600000)return save('paused')
    if(job.next>now)return 'queued'
    function retry(response){
      const delay=retryDelay(response?.headers.get('retry-after'),now)
      if(response && delay===null)return save('paused')
      job.attempts++
      const next=now+Math.max(delay||0,2000*2**job.attempts)
      return job.attempts>4||next>=job.until?save('paused'):save('queued',next)
    }
    const headers={'x-kv-mode':mode}
    let info
    try {
      const r=await request('/api/list',{headers,cache:'no-store',redirect:'error',signal:AbortSignal.timeout(12000)})
      if(job.state==='sending'&&!r.ok)return save('paused')
      if(r.status===429)return retry(r)
      if(r.status>=500)return retry(r.headers.has('retry-after')?r:undefined)
      if(!r.ok)return save('paused')
      info=await r.json()
    } catch {return job.state==='sending'?save('paused'):retry()}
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
    if(atomic)return await atomic(draft,()=>null)?'delivered':'cancelled'
    const latest=await get(draft.id)
    if(latest?.audio!==draft.audio||latest.delivery?.until!==job.until)return 'cancelled'
    await remove(draft.id)
    return 'delivered'
  }
  async function process(mode,workspace,store,valid,db){
    const run=async()=>{
      let pending=false
      for(const d of await store('getAll')){
        if(!d.delivery||d.delivery.state==='paused')continue
        const draft=await store('get',d.id)
        if(!draft?.delivery)continue
        const state=await deliver({mode,workspace,draft,valid,atomic:(d,fn)=>change(db,d,fn),
          request:(...args)=>fetch(...args),get:id=>store('get',id),
          put:d=>store('put',d),remove:id=>store('delete',id)})
        if(state==='queued')pending=true
      }
      return pending
    }
    return navigator.locks?navigator.locks.request(tag(mode,workspace),run):run()
  }
  return {retryDelay,tag,parse,grant,deliver,process,change}
})()
