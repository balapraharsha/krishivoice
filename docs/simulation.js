'use strict'
const el=id=>document.getElementById(id)
const value=id=>el(id).value
const text=(id,s)=>{el(id).textContent=s||''}
const show=(id,on)=>{el(id).hidden=!on}
const roles=['Field worker','Supervisor','Expert','Farmer']
const samples={
 cotton:['Cotton','Small insects on leaves'],
 tomato:['Tomato','Leaves curled at the edges'],
 water:['Rice','Standing water between rows'],
 missing:['Maize','Dry lower leaves'],
 nearby:['Cotton','White spots on leaves'],
 soil:['Wheat','Uneven growth'],
 offline:['Rice','Leaves turned yellow']
}
const decisions={
 missing:['Maize','Rice'],
 soil:['Sampling date unknown','Sample collected today'],
 nearby:['Keep separate for review','Automatically merge'],
}
const prompts={
 missing:'The worker reported dry lower leaves. Ask which crop. The fictional worker confirms maize. Include that reply?',
 nearby:'Nearby observations can be separate incidents. Keep the reports separate for supervisor review?',
 soil:'Check the fictional soil report against the crop observation. Record the visible sign only?',
 offline:'This synthetic draft is on this device. Reconnect and send it to the demonstration workspace?'
}
let run=null,frames=[],cursor=-1,playing=false,busy=false,gate=false,timer,locked=false,existing=false
let archive=[],config={},pending=null,stopping=false
let slot=0,reconnect=false
const api=(op,body)=>workflowRequest(op,body,run?.id||(op==='reset'&&existing||undefined),slot)
const historyMode=()=>value('mode')==='history'
const fixed=()=>value('scenario')!=='rice'
const complete=()=>run?.state==='Completed'
const terminal=()=>['Completed','Cancelled','Failed'].includes(run?.state)
const append=(target,tag,str)=>{
 const node=document.createElement(tag)
 node.textContent=str
 target.append(node)
 return node
}
for(const l of Object.values(KV))el('lang').add(new Option(l.name,l.id))
let initial='hi-IN'
try{if(localStorage.getItem('kv-interface')==='te')initial='te-IN'}catch{}
el('lang').value=initial
for(const role of roles)append(el('roles'),'span',role)
function setup(){
 const mode=value('mode'),live=mode==='live',manual=mode==='manual'
 if(mode!=='synthetic')el('scenario').value='rice'
 if(fixed())el('lang').value='en-IN'
 if(live&&value('lang')==='en-IN')el('lang').value=initial
 el('lang').querySelector('[value="en-IN"]').disabled=live
 show('journey',!manual)
 show('manual',manual)
 show('terms',live)
 el('consent').checked=false
 text('notice',manual?'Use your own authorized input in the desk.':historyMode()?'Archived provider receipts · no new processing or audio generation.':live?'Real Sarvam calls · synthetic recording · simulated people. English uploads are available in Workflow Lab.':'Fictional case · simulated decisions · no Sarvam calls. Extra scenarios use English text.')
 const sample=samples[value('scenario')]
 const l=KV[value('lang')]
 el('source').lang=l.id==='od-IN'?'or-IN':l.id
 text('source',historyMode()?'Select a saved recording to inspect its results.':sample?value('scenario')==='missing'?sample[1]:sample.join(' · '):l.source)
 show('preview',!sample&&!historyMode()&&l.id!=='en-IN')
 show('source',true)
 if(!el('preview').hidden)el('preview').src='./proof/'+l.id+'.wav'
 else el('preview').removeAttribute('src')
 text('quota',Number.isFinite(config.remainingMilli)?'Shared allowance · ₹'+(config.remainingMilli/1000).toFixed(3):'')
 show('decision',false)
 lesson()
 controls()
}
function controls(){
 const active=!!run||gate||!!pending
 const atEnd=cursor===frames.length-1
 for(const id of ['mode','scenario','lang'])el(id).disabled=busy||active||existing||
   id==='scenario'&&value('mode')!=='synthetic'||id==='lang'&&fixed()
 const blocked=busy||gate||existing||locked||atEnd&&terminal()
 el('play').disabled=!!(blocked||playing||run?.state==='Awaiting input')
 el('presentation').disabled=busy||playing
 el('applyQuote').disabled=busy||playing
 show('skip',playing&&!busy)
 el('skip').disabled=busy
 el('chapters').querySelectorAll('button').forEach(b=>b.disabled=busy||b.dataset.frame==='-1')
 el('step').disabled=!!(blocked||playing||run?.state==='Awaiting input'&&atEnd)
 el('previous').disabled=busy||cursor<0||playing
 el('pause').disabled=!playing
 el('stop').disabled=(!active&&!playing)||terminal()&&atEnd||stopping
 el('reset').disabled=busy||stopping
 el('consent').disabled=active||busy
 show('play',!(terminal()&&atEnd))
 show('stop',!!active&&!(terminal()&&atEnd))
 text('play',active?'Resume':value('presentation')==='quick'?'Run quickly':'Play full journey')
 text('step',cursor<frames.length-1?'Continue':run?.step===22?'Acknowledge in demo':run?.step===11?'Confirm report':run?.step===17?'Approve in demo':run?.step===14?'Assign in demo':'Run current step')
 show('repeat',complete()&&!playing&&atEnd)
 show('retry',run?.state==='Failed'&&Number.isFinite(run.retryAt)&&run.attempt<2)
 el('retry').disabled=busy||Date.now()<run?.retryAt
}
function roleOf(n){return n<=11?0:n<=14||n>=23?1:n<=18?2:3}
function render(){
 const frame=frames[cursor],d=frame?.data
 const archived=historyMode()
 const role=frame?.role??0
 show('intro',!frame)
 const current=cursor===frames.length-1
 const events=d?.events?.filter(e=>e.end!=null)||[]
 const state=!current?'Reviewing':d?.state||'Ready'
 const last=events.at(-1)
 el('state').dataset.state=state
 text('state',state)
 text('role',roles[role])
 Array.from(el('roles').children).forEach((n,i)=>n.classList.toggle('active',i===role))
 text('title',frame?.label||last?.name||'Record a field report')
 el('note').toggleAttribute('data-original',!!last&&[11,14,17].includes(last.number))
 text('note',archived?'Historical evidence':last?[last.type,last.output].join(' · '):'')
 text('source',d?.source||pending?.text||samples[value('scenario')]?.join(' · ')||KV[value('lang')].source)
 show('source',role!==3)
 const fields=el('fields')
 fields.replaceChildren()
 const l=KV[d?.lang]||KV[value('lang')]
 if(d?.evidence&&role!==3)fields.innerHTML=['crop','symptoms','time','location'].map((k,i)=>caseField(l.id,l.labels[i],d.evidence[k])).join('')
 const view=el('roleView')
 view.replaceChildren()
 if(d){
  if(role!==3&&d.history?.length){
   append(view,'p',d.history.map(h=>h.action).join(' → '))
  }
  if(role===1){
   append(view,'strong',d.caseState==='resolved'?'Resolution recorded':'Supervisor queue')
   append(view,'p',[d.id.slice(0,8),d.caseState,d.owner,d.due&&new Date(d.due*1000).toLocaleString()].filter(Boolean).join(' · '))
  }else if(role===2){
   append(view,'strong','Expert review · simulated')
   if(typeof d.review==='string')append(view,'p',d.review).dataset.original=''
   append(view,'p',d.flags?.join(' · ')||'Observation record only. No field inspection.')
  }else if(role===0&&d.evidence){
   append(view,'p',d.flags?.join(' · ')||'Check the quoted fields against the source.')
  }else if(role===3)append(view,'strong',d.caseState)
 }
 show('clipLength',!archived&&!fixed()&&role===0&&l.id!=='en-IN')
 show('preview',!archived&&!fixed()&&role===0&&l.id!=='en-IN')
 if(el('preview').hidden)el('preview').pause()
 show('farmer',!!d?.update)
 text('update',d?.update)
 el('update').lang=l.id==='od-IN'?'or-IN':l.id
 el('translation').lang=d?.referenceLanguage|| (l.id==='en-IN'?'hi-IN':'en-IN')
 show('reference',role!==3&&!!d?.translation)
 text('translation',d?.translation)
 text('warnings',(d?.translationWarnings||[]).join(' · '))
 show('speech',!!d?.audioHash&&!!el('speech').getAttribute('src')&&!archived)
 show('soundLength',!el('speech').hidden)
 if(el('speech').hidden)el('speech').pause()
 text('audioNote',archived?'Archived text only.':d?.mode==='synthetic'?'No audio generated in this mode.':d?.messageKind==='receipt'?'Receipt only · no crop or symptom readback.':'Approved original · reference translation is for review only.')
 text('summary',state==='Completed'?'Case '+d.caseState+' · '+d.providerReceipts.length+' provider receipts':'')
 const total=archived?4:25
 text('count',events.length+' / '+total)
 el('progress').max=total
 el('progress').value=events.length
 text('runId',d?[archived?'Archived':'Run',d.id,archived?new Date(d.at||d.providerReceipts[0].at*1000).toLocaleString():''].filter(Boolean).join(' · '):'')
 const feed=el('feed')
 feed.replaceChildren()
 for(const e of events.reverse()){
  const li=append(feed,'li','')
  stageInspector(li,e,d)
  append(li,'small',new Date(e.end).toLocaleTimeString()+' · '+e.type+' · '+e.status)
  if(e.output){
   const line=append(li,'span',e.output)
   if(![11,21,22,23,24,25].includes(e.number))line.dataset.original=''
  }
 }
 lesson()
 text('receipts',d?JSON.stringify({id:d.id,started:d.started,history:d.history,receipts:d.providerReceipts,failures:d.failures,events:d.events?.filter(e=>e.end!=null)},null,2):'')
 controls()
}
function save(data){
 if(Number.isFinite(data.remainingMilli))text('quota','Shared allowance · ₹'+(data.remainingMilli/1000).toFixed(3))
 const prior=run
 run=data
 if(data.audio){
  el('speech').src='data:audio/wav;base64,'+data.audio
  delete data.audio
 }
 const merged={...data}
 for(const k of ['source','evidence','refs','riskSignals','review','flags','owner','due','translation','translationWarnings','history','update','messageKind']){
  if(merged[k]==null)merged[k]=frames.at(-1)?.data[k]
 }
 if(!data.providerReceipts?.length)merged.providerReceipts=frames.at(-1)?.data.providerReceipts||[]
 const latest=data.events.filter(e=>e.end!=null).at(-1)
 const n=latest?.number||1
 const role=roleOf(n)
 const f={role,data:merged,label:({4:'Observation captured',10:'Check the evidence',13:'Confirmed field report',14:'Inspection assigned',16:'Review recorded',17:'Message approved',19:'Farmer audio ready',21:'Farmer inbox',22:'Acknowledgement recorded',25:'Case resolved'})[n]}
 if(prior?.step===data.step&&prior.state===data.state)frames.pop()
 frames.push(f)
 cursor=frames.length-1
 if(data.error)text('error',data.error)
 render()
}
function pause(){
 clearTimeout(timer)
 playing=false
 controls()
}
async function perform(fn){
 if(busy)return
 busy=true
 text('error','')
 controls()
 try{
  if(reconnect){
   const previous=run
   if(run)save(await api('status'))
   else await restoreJourney()
   reconnect=false
   // A committed step may have lost only its response. Show it before advancing.
   if(existing||gate||previous?.step!==run?.step||previous?.state!==run?.state){
    pause()
    return
   }
  }
  await fn()
 }catch(e){
  pause()
  if(e.name==='TimeoutError'||(e instanceof TypeError&&/failed to fetch|networkerror|load failed|network request failed/i.test(e.message))){
   reconnect=!historyMode()
   text('error','Connection lost. Reconnect and continue.')
  }else{
   text('error',e.message+' · Open Workflow Lab to reconcile the saved run.')
   locked=true
  }
 }
 finally{
  busy=false
  if(stopping){stopping=false;await stopJourney()}
  controls()
 }
}
function schedule(){
 if(terminal()&&cursor===frames.length-1||gate||locked){pause();return}
 if(playing){clearTimeout(timer);timer=setTimeout(()=>perform(next),value('presentation')==='quick'?0:Number(value('pace')));controls()}
}
async function prepare(){
 const key=value('scenario'),mode=value('mode'),lang=value('lang')
 const sample=samples[key]
 if(mode==='live'&&!el('consent').checked){
  text('error','Confirm permission before live processing.')
  pause()
  return false
 }
 const body={kind:sample?'text':'demo',lang,mode,key:crypto.randomUUID(),guided:true,scenario:key,consent:true}
 if(sample)body.text=sample.join(' | ')
 if(mode==='live')body.audio=await wav(await demo(lang))
 pending=body
 if(prompts[key]){
  const choices=decisions[key]
  show('soilCard',key==='soil')
  show('answerBox',!!choices)
  const answer=el('answer')
  answer.replaceChildren(new Option('Choose…',''))
  if(choices)for(const item of [...choices].sort())answer.add(new Option(item,item))
  gate=true
  text('question',prompts[key])
  show('decision',true)
  if(key==='nearby'){
   const points=[0,.004,.2].map((v,i)=>({lat:16+v,lon:80,crop:sample[0],symptoms:sample[1],observed:100,id:i}))
   const neighbors=neighborhood(points,points[0],2,24).filter(p=>p.id!==0)
   text('roleView',neighbors.length+' nearby match within 2 km · fictional locations · no automatic merge')
  }
  if(key==='soil')text('roleView','Fictional soil report · Wheat · uneven growth · sampling date missing. No laboratory analysis was performed.')
  if(key==='offline'){
   localStorage.setItem('kv-guide-draft',JSON.stringify({scenario:key,text:body.text}))
   text('roleView','Saved on this device · simulated network interruption. The next step needs a connection.')
  }
  pause()
  return false
 }
 return true
}
function replay(){
 const record=archive.find(x=>x.lang===value('lang'))
 if(!record)throw Error('Archived report unavailable')
 frames=record.providerReceipts.map((receipt,i)=>{
  const data={...record,providerReceipts:record.providerReceipts.slice(0,i+1),events:[],state:i===3?record.state:'Archived',caseState:i===3?record.caseState:'Archived'}
  data.events=data.providerReceipts.map(r=>({name:r.endpoint,end:r.at*1000,status:'HTTP '+r.status,type:'Archived',output:r.elapsedMs+' ms'}))
  if(i<3)delete data.update
  if(i<2)delete data.translation
  if(i<1)delete data.evidence
  return {data,role:[0,0,2,3][i],label:receipt.endpoint}
 })
 run=frames.at(-1).data
}
async function next(){
 if(!run&&historyMode()){
  if(!archive.length)archive=(await (await fetch('./proof/case-audio.json')).json()).runs
  if(stopping)return
  replay()
 }
 if(cursor<frames.length-1){cursor++;render();schedule();return}
 if(!run){
  const autoplay=playing
  if(!pending&&!await prepare())return
  if(stopping||autoplay&&!playing)return
  save(await api('run',pending))
  if(value('scenario')==='offline')clearDraft()
 }else if(run.state==='Running'){
  const body={step:run.step}
  if([5,7,8].includes(run.step)){
   if(!pending)throw Error('Original input unavailable')
   Object.assign(body,{audio:pending.audio,text:pending.text})
  }
  save(await api('step',body))
 }
 if(run.state==='Awaiting input'){
  text('error','Clarification required. Select exact source quotes above.')
  pause()
  return
 }
 if(complete()){
  const report=await api('report')
  save(report)
  pause()
  return
 }
 schedule()
}
async function stopJourney(){
 pause()
 if(busy){stopping=true;return}
 if(terminal()){cursor=frames.length-1;render();return}
 if(run&&!historyMode()&&!terminal())await perform(async()=>save(await api('cancel',{})))
 else if(!run||historyMode()){clearDraft();gate=false;pending=null;show('decision',false);text('state','Cancelled');controls()}
}
el('play').onclick=()=>{
 if(busy||playing)return
 if(value('presentation')==='learn')el('presentation').value=value('pace')==='0'?'quick':'auto'
 playing=true;schedule()
}
el('skip').onclick=()=>{if(!busy&&playing){clearTimeout(timer);perform(next)}}
el('presentation').onchange=()=>{if(value('presentation')==='auto'&&value('pace')==='0')el('pace').value='10000';controls()}
el('pace').onchange=()=>{if(value('pace')==='0')el('presentation').value='quick';if(playing&&!busy)schedule();controls()}
el('pause').onclick=pause
el('previous').onclick=()=>{pause();cursor--;render()}
el('step').onclick=e=>{if(e.detail<=1&&!playing)perform(next)}
el('stop').onclick=stopJourney
el('repeat').onclick=()=>{cursor=-1;playing=true;perform(next)}
el('continue').onclick=()=>{
 if(!gate||busy)return
 const choices=decisions[value('scenario')]
 if(choices&&value('answer')!==choices[0]){
  text('error','Check the source again. Only confirmed details can continue.')
  return
 }
 gate=false
 show('decision',false)
 playing=value('presentation')!=='learn'
 perform(next)
}
el('retry').onclick=()=>perform(async()=>{
 save(await api('retry',{}))
 playing=value('presentation')!=='learn'
 schedule()
})
el('reset').onclick=()=>perform(async()=>{
 pause()
 if((run||existing)&&!historyMode()){
  if(!confirm('Delete this demonstration workspace and reset?'))return
  await api('reset',{})
 }
 clearDraft()
 location.replace('./simulation')
})
for(const name of ['lang','scenario','mode'])el(name).onchange=setup
setInterval(()=>{if(!el('retry').hidden)controls()},1000)
function clearDraft(){
 if(savedDraft())localStorage.removeItem('kv-guide-draft')
}
function savedDraft(){
 try{return localStorage.getItem('kv-guide-draft')}catch{return null}
}
bindLessons()
setup()
perform(restoreJourney)
async function restoreJourney(){
 const hint=setTimeout(()=>text('error','Still connecting. Reload to check the saved journey. No run starts automatically.'),8000)
 try{
  config=await api('config')
  // A Workflow Lab run must not block this page. Use the reserved workspace.
  if(config.active&&!(await workflowRequest('status',undefined,config.active,slot)).guided){
   slot=3
   document.querySelector('main a[href="/workflow-runner"]').href='/workflow-runner?slot=3'
   config=await api('config')
  }
 }finally{clearTimeout(hint)}
 text('error','')
 setup()
 if(!config.active&&savedDraft()===JSON.stringify({scenario:'offline',text:samples.offline.join(' | ')})){
  el('scenario').value='offline'
  setup()
  await prepare()
  return
 }
 if(config.active){
  clearDraft()
  const data=await workflowRequest('status',undefined,config.active,slot)
  if(!data.guided){
   existing=config.active
   text('error','A Workflow Lab case already exists. Open Workflow Lab to continue it or reset this session.')
   return
  }
  el('mode').value=data.mode
  el('lang').value=data.lang
  if(data.kind==='text'){
   const scenario=Object.hasOwn(samples,data.scenario)?data.scenario:Object.keys(samples).find(k=>samples[k].join(' · ')===data.source)
   if(scenario)el('scenario').value=scenario
   pending=scenario?{text:samples[scenario].join(' | ')}:null
  }else pending=data.mode==='synthetic'?{}:{audio:await wav(await demo(data.lang))}
  setup()
  save(data)
  if(complete()&&data.audioHash)save(await api('audio',{}))
 }
}
