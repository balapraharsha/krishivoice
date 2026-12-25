const $=id=>document.getElementById(id), esc=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;')
const roles=['worker','supervisor','expert','farmer'], fields=['crop','symptoms','time','location','severity']
const labels={'te-IN':['పంట','లక్షణాలు','సమయం','ప్రదేశం','తీవ్రత','పంట, లక్షణాలు, ప్రదేశం, సమయం చెప్పండి','అందింది'],'hi-IN':['फसल','लक्षण','समय','स्थान','गंभीरता','फसल, लक्षण, जगह और समय बताएं','मिल गया']}
let hosted=false
let role='worker', rows=[], rec, timer, db, stream, busy=false
function say(s){$('message').textContent=s}
function connectivity(){$('net').textContent=navigator.onLine?'Online':'Offline · device only'}
ononline=onoffline=connectivity
connectivity()
$('lang').onchange=()=>$('tip').textContent=labels[$('lang').value][5]
$('lang').onchange()
if('serviceWorker' in navigator) navigator.serviceWorker.register('./sw.js')
function store(method,item){
 return new Promise((resolve,reject)=>{
  const tx=db.transaction('drafts','readwrite'), req=tx.objectStore('drafts')[method](item)
  tx.oncomplete=()=>resolve(req.result)
  tx.onabort=()=>reject(tx.error)
 })
}
async function outbox(){
 const items=await store('getAll')
 $('outbox').innerHTML=items.length?'<h2>Device outbox</h2>'+items.map(d=>`<article>Saved · ${d.lang} · ${d.id.slice(0,8)}<audio controls src="data:audio/wav;base64,${d.audio}"></audio><button data-sync="${d.id}" ${localDemo?"disabled":""}>${localDemo?"Cloud sync unavailable":"Sync report"}</button> <button data-delete="${d.id}">Delete draft</button></article>`).join(''):''
}
async function api(body){
 if(localDemo)return sandbox(body,role)
 const r=await fetch(body?'/api/'+role:'/api/list',body?{method:'POST',headers:{'Content-Type':'application/json','X-Field':'1'},body:JSON.stringify(body)}:{})
 const data=await r.json()
 if(!r.ok) throw Error(typeof data.detail==='string'?data.detail:'Check the report fields')
 return data
}
async function refresh(){
 const r=await api()
 rows=r.cases
 if(r.role){hosted=true;role=r.role;$('net').textContent=navigator.onLine?'Online':'Offline · device only'}
 $('provider').textContent=localDemo?'Browser storage · no cloud calls':r.online?'Sarvam connected · shared free credits':'Voice unavailable · synthetic workflow available'
 render()
}
function render(){
 $('roles').innerHTML=roles.map(r=>`<button class="${role===r?'active':''}" data-role="${r}">${r[0].toUpperCase()+r.slice(1)}</button>`).join('')
 $('capture').hidden=$('outbox').hidden=role!=='worker'
 $('heading').textContent={worker:'Field cases',supervisor:'Operations',expert:'Agronomist review',farmer:'Approved messages'}[role]
 $('cases').innerHTML=rows.filter(c=>role!=='farmer'||c.update).map(c=>{
 const l=labels[c.lang], f=c.facts||c.evidence||{}, s=c.state
 const actions={worker:{received:['confirm'],clarify:['confirm'],confirmed:['voice']},supervisor:{confirmed:['assign','clarify'],acknowledged:['resolve']},expert:{assigned:['verify','reject','uncertain'],verified:['approve'],inconclusive:['approve'],rejected:['approve']},farmer:{approved:['voice','acknowledge'],acknowledged:['voice','reopen'],resolved:['voice','reopen']}}[role][s]||[]
 const hint={received:'Worker · check the transcript and confirm',confirmed:'Supervisor · assign for review',assigned:'Expert · review evidence and record a decision',verified:'Expert · approve an update',rejected:'Expert · approve an update',inconclusive:'Expert · approve an update',approved:'Farmer · read or listen and acknowledge',acknowledged:'Supervisor · resolve or let the farmer reopen',resolved:'Farmer · reopen if needed',clarify:'Worker · answer the clarification'}[s]
 const edit=actions.includes('confirm')&&c.evidence
 return `<article id="${c.id}"><small>${c.sample?'SYNTHETIC':'REPORTED'} · ${c.lang} · ${c.id.slice(0,8)}</small>
 <h2>${esc(f.crop||'Observation')} · ${s}</h2><b>${hint}</b>
 ${role==='farmer'?'':`<blockquote>${esc(c.source)}</blockquote>
 ${!c.evidence?'Extraction incomplete. Retry from outbox.':fields.map((k,i)=>edit?`<label>${l[i]} · ${k}${!f[k]?' — clarify?':''}<input maxlength="120" name="${k}" value="${esc(f[k])}"></label>`:`<p>${l[i]} · ${k} — ${esc(f[k]||'Unknown')}</p>`).join('')}
 <details><summary>Evidence & history</summary>${fields.map(k=>esc(k+' → '+(c.evidence?.[k]||'unknown'))).join('<br>')}<ol>${c.history.map(h=>`<li>${new Date(h.at*1000).toLocaleString()} · ${h.role} · ${h.action} ${esc(h.note)}</li>`).join('')}</ol></details>`}
 ${c.update?`<blockquote>${esc(c.update)}</blockquote>`:''}
 ${s==='clarify'?esc(c.history.at(-1).note):''}
 ${actions.some(x=>['verify','approve','clarify'].includes(x))?`<textarea maxlength="400" placeholder="${actions.includes('approve')?'Farmer update in '+c.lang+' · no chemical advice':'Review notes or clarification request'}"></textarea>`:''}
 <div class="row">${actions.filter(x=>!(localDemo&&x==="voice")).filter(x=>x!=='confirm'||edit).map(a=>`<button data-action="${a}">${({voice:'Play voice',assign:'Assign to demo agronomist',acknowledge:l[6]+' · Acknowledge',confirm:'Confirm report',approve:'Approve message',uncertain:'Inconclusive'})[a]||a}</button>`).join('')}</div></article>`
 }).join('')||'<article>No cases here yet.</article>'
}
async function wav(blob){
 const ctx=new OfflineAudioContext(1,480000,16000)
 const decoded=await ctx.decodeAudioData(await blob.arrayBuffer())
 const samples=decoded.getChannelData(0).slice(0,480000)
 const buf=new ArrayBuffer(44+2*samples.length), v=new DataView(buf)
 function tag(i,s){for(const c of s)v.setUint8(i++,c.charCodeAt(0))}
 tag(0,'RIFF');tag(8,'WAVEfmt ');tag(36,'data')
 for(const [i,n] of [[4,buf.byteLength-8],[16,16],[24,16000],[28,32000],[40,buf.byteLength-44]])v.setUint32(i,n,true)
 for(const [i,n] of [[20,1],[22,1],[32,2],[34,16]])v.setUint16(i,n,true)
 samples.forEach((n,i)=>v.setInt16(44+i*2,32767*Math.max(-1,Math.min(n,1)),true))
 let raw=''
 for(let i=0;i<buf.byteLength;i+=8192)raw+=String.fromCharCode(...new Uint8Array(buf.slice(i,i+8192)))
 return btoa(raw)
}
async function record(){
 if(rec?.state==='recording'){rec.stop();return}
 const chunks=[],lang=$('lang').value
 stream=await navigator.mediaDevices.getUserMedia({audio:true})
 rec=new MediaRecorder(stream)
 rec.ondataavailable=e=>chunks.push(e.data)
 rec.onstop=async()=>{
  clearTimeout(timer)
  stream.getTracks().forEach(t=>t.stop())
  $('record').textContent='● Record observation'
  try{
   const audio=await wav(new Blob(chunks))
   await store('put',{id:crypto.randomUUID(),lang,audio,action:'sync'})
   await outbox();say('Saved on device. Sync when connected.')
  }catch(e){say('Could not save recording: '+e.message)}
 }
 rec.start();$('record').textContent='■ Stop & save'
 timer=setTimeout(()=>{if(rec.state==='recording')rec.stop()},29500)
}
document.onclick=async e=>{
 const b=e.target.closest('button')
 if(!b)return
 if(busy){say('Please wait for the current action to finish.');return}
 if(rec?.state==='recording'&&b.id!=='record')return say('Stop recording first')
 busy=true;b.disabled=true;document.body.setAttribute('aria-busy','true');say('Working…')
 try{
  const {role:r,sync,action}=b.dataset
  if(r){
   if(hosted){
    const response=await fetch('/api/switch',{method:'POST',headers:{'Content-Type':'application/json','X-Field':'1'},body:JSON.stringify({role:r})})
    if(!response.ok)throw Error('Cannot switch role. Refresh or try later.')
    await refresh()
   }else{role=r;render()}
   return
  }
  if(b.id==='record'){say('');return await record()}
  if(b.dataset.delete){await store('delete',b.dataset.delete);await outbox();return}
  if(sync){say('Uploading…');try{await api(await store('get',sync))}catch(err){await refresh().catch(()=>{});throw err}await store('delete',sync);await outbox();say('Received')}
  if(b.id==='sample')await api({action:'sample',id:crypto.randomUUID(),lang:$('lang').value})
  if(b.id==='reset'){
   if(!confirm('Erase this demo and device drafts?'))return
   await api({action:'reset',id:crypto.randomUUID()});await store('clear');await outbox()
  }
  if(action){
   const box=b.closest('article')
   const result=await api({id:box.id,action,note:box.querySelector('textarea')?.value||'',facts:Object.fromEntries([...box.querySelectorAll('input')].map(i=>[i.name,i.value]))})
   if(action==='voice'){
    const player=new Audio('data:audio/wav;base64,'+result.audio)
    player.controls=true;box.append(player);say(result.cached?'Cached speech':'Generated speech');player.play().catch(()=>say('Press play on the audio control.'));return
   }
  }
  await refresh()
 }catch(err){say('Failed · '+err.message+(b.dataset.sync?' · draft retained':''));if(b.id==='record')stream?.getTracks().forEach(t=>t.stop())}
 finally{busy=false;b.disabled=false;document.body.removeAttribute('aria-busy');if($('message').textContent==='Working…')say('')}
}
const openDB=indexedDB.open(localDemo?'kv-rehearsal':'field',1)
openDB.onupgradeneeded=()=>openDB.result.createObjectStore('drafts',{keyPath:'id'})
openDB.onsuccess=async()=>{db=openDB.result;await outbox();render();refresh().catch(()=>say('Server unavailable · capture locally'))}
openDB.onerror=()=>say('Storage unavailable. Enable IndexedDB.')

