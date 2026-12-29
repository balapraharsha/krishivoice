const $=id=>document.getElementById(id), esc=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;')
const staffRole=!localDemo&&new URLSearchParams(location.search).get('staff')
const staffMode=['worker','supervisor','expert','farmer'].includes(staffRole)
const liveMode=!staffMode&&!localDemo&&new URLSearchParams(location.search).has('live')
const consentMode=liveMode||staffMode
if(staffMode){
 for(const id of ['roles','capture','reset','refresh','evaluation','cases','outbox','regional','casebar','heading'])$(id).hidden=true
 $('mode').textContent='Private pilot · server-assigned roles · no verified field advice'
 $('signin').querySelector('h1').textContent=staffRole[0].toUpperCase()+staffRole.slice(1)+' sign in'
 $('staffStatus').hidden=false
 $('notice').textContent='Use non-sensitive pilot data only.'
}
const modeHeaders=staffMode?{'X-KV-Mode':'staff'}:liveMode?{'X-KV-Mode':'live'}:{}
let textDraft
function consent(){
 if(!consentMode)return {}
 if(!$('allowLive').checked){$('allowLive').focus();throw Error('Read and accept the live sandbox terms first.')}
 return {liveConsent:'review-v1',workspace:activeSpace}
}
if(liveMode){
 $('privacy').hidden=$('typed').hidden=false
 for(const k of ['roles','capture','reset','refresh'])$(k).hidden=true
 $('evaluation').hidden=$('sample').hidden=true
 $('mode').textContent='Live Sandbox · roles are simulated'
 $('notice').textContent='Check your draft before sending it to Sarvam. No personal information.'
 $('reset').textContent='Delete live cases and drafts'
}
const roles=['worker','supervisor','expert','farmer']
const fields=['crop','symptoms','time','location','severity','variety','stage','part','precision','area','unit','origin','uncertain']
const names=['Crop','Symptoms','Time','Location','Severity','Variety','Growth stage','Plant part','Location precision','Affected area','Unit','First-hand or forwarded','Uncertain wording']
const options=Object.values(KV).map(l=>'<option value="'+l.id+'">'+l.name+'</option>').join('')
const chosen=()=>KV[$('lang').value]
let advanced=false
$('lang').innerHTML=options
if(consentMode){
 try{
  const selected=localStorage.getItem('kv-interface')
  if(['te','hi','en'].includes(selected))$('lang').value=selected+'-IN'
 }catch{}
}
const score=globalThis.KV_RESULTS
if(score){
 for(const row of score.languages)KV[row.lang].evaluation=row.completed?'synthetic workflow completed':'incomplete'
 $('results').innerHTML=`<p>One synthetic observation per language · ${score.firstPass} first-pass completions · ${score.completed} after retries. These are recorded tests, not current service health.</p>
 <div class="grid"><div class="metric"><strong>${score.tp}/${score.expected}</strong>Exact field matches · F1 ${score.f1}</div><div class="metric"><strong>${score.grounded}/${score.predicted}</strong>Quotes in transcript</div><div class="metric"><strong>${score.http200}/${score.requests}</strong>HTTP 200 responses</div></div>
 <p>Exact crop, plant part and symptom matches per recording</p><div class="grid">${score.languages.map(r=>`<div>${KV[r.lang].name} · ${r.matched}/3 · ${r.attempts} attempt(s)</div>`).join('')}</div>
 <p>Before reviewer edits. No human field recordings. <a href="https://github.com/balapraharsha/krishivoice/blob/main/docs-archive/MULTILINGUAL_EVALUATION.md">Method and errors</a></p>`
}
let hosted=false, managed=false, serverReady=false
let role='worker', rows=[], rec, timer, db, stream, busy=false
function say(s){$('message').textContent=s}
function connectivity(){$('net').textContent=navigator.onLine?'Online':chosen().offline+' · Offline'}
onoffline=connectivity
ononline=()=>{
 connectivity()
 if(db&&!localDemo&&!serverReady&&!busy)refresh().catch(()=>say('Reconnected. Refresh before syncing. Your draft remains on this device.'))
}
connectivity()
function localizeCapture(){
 const lang=({te:'te-IN',hi:'hi-IN',en:'en-IN'})[document.documentElement.lang]||$('lang').value
 const prompts={
  'te-IN':['పంట వివరాలు నమోదు చేయండి','వినండి','పంట పేరు, కనిపించిన లక్షణాలు, అవి ఎప్పుడు మొదలయ్యాయో చెప్పండి. వ్యక్తిగత వివరాలు చెప్పకండి.','నమోదు చేసిన వివరాలు'],
  'hi-IN':['फसल की जानकारी दर्ज करें','सुनें','फसल का नाम, दिख रहे लक्षण और वे कब शुरू हुए बताएं। निजी जानकारी न दें।','खेत की रिपोर्ट'],
  'en-IN':['Record a field report','Listen','Name the crop, what you see and when it began. Leave out personal details.','Field cases']
 }
 const strings=prompts[lang]||prompts['en-IN']
 $('capture').querySelector('h1').textContent=strings[0]
 $('promptAudio').textContent=strings[1]
 $('promptAudio').dataset.instruction=strings[2]
 $('promptAudio').lang=prompts[lang]?lang:'en-IN'
 $('tip').textContent=strings[2]
 if(role==='worker')$('heading').textContent=strings[3]
}
function playPrompt(){
 const button=$('promptAudio')
 if(!window.speechSynthesis)return say(button.dataset.instruction)
 const voice=speechSynthesis.getVoices().find(v=>v.localService&&v.lang.split('-')[0]===button.lang.split('-')[0])
 if(!voice)return say(button.dataset.instruction+' · No matching device voice installed.')
 const utterance=new SpeechSynthesisUtterance(button.dataset.instruction)
 utterance.lang=button.lang;utterance.voice=voice
 speechSynthesis.cancel();speechSynthesis.speak(utterance)
}
$('lang').onchange=()=>{
 const l=chosen()
 $('tip').textContent='Example · '+l.source
 $('record').textContent=l.record+' · Record observation'
 connectivity()
}
addEventListener('kv-language',localizeCapture)
$('lang').addEventListener('change',localizeCapture)
$('lang').onchange()
localizeCapture()
if('serviceWorker' in navigator) navigator.serviceWorker.register('./sw.js')
function store(method,item){
 return new Promise((resolve,reject)=>{
  const tx=db.transaction('drafts','readwrite'), req=tx.objectStore('drafts')[method](item)
  tx.oncomplete=()=>resolve(req.result)
  tx.onabort=()=>reject(tx.error)
 })
}
// Device clock is for provenance only. It never drives a deadline or cluster.
function deviceStamp(item){
 const t=item.capturedAt??item.importedAt
 if(!Number.isSafeInteger(t)||t<=0||t>8640000000000000)return ''
 return '<br><small>Device '+(item.capturedAt?'recording started':'file imported')+' · '+esc(new Date(t).toISOString())+'</small>'
}
const validDraft=KVPolicy.validDraft
async function outbox(){
 const active=await activeRecordings()
 const saved=(await store('getAll')).filter(d=>!active.has(d.id))
 const items=saved.filter(validDraft)
 const queued=items.filter(d=>d.delivery&&d.delivery.state!=='paused')
 $('pauseQueue').hidden=!queued.length
 if(queued.length){
  const next=Math.min(...queued.map(d=>d.delivery.next||0))
  scheduleSync(Math.max(0,next-Date.now()))
 }
 if(items.some(d=>d.delivery?.state==='paused'))$('syncStatus').textContent='Sync paused · check the saved case before retrying.'
 $('outbox').innerHTML=items.length?'<h2>Device outbox</h2>'+items.map(d=>`<article>${d.delivery?'<strong>'+({sending:'Checking receipt',paused:'Sync paused',queued:'Queued for sync'}[d.delivery.state]||'')+'</strong><br>':''}${d.partial?'<strong>Recovered partial recording · listen before syncing</strong><br>':''}Saved · ${d.lang} · ${KV[d.lang].saved} · ${d.id.slice(0,8)}${deviceStamp(d)}<audio controls src="data:audio/wav;base64,${d.audio}"></audio><button data-sync="${d.id}" ${localDemo?"disabled":""}>${localDemo?"Cloud sync unavailable":KV[d.lang].sync+" · Sync report"}</button> <button data-delete="${d.id}">Delete draft</button></article>`).join(''):''
 for(const d of saved.filter(d=>!items.includes(d))){
  const panel=document.createElement('article')
  panel.className='warn'
  panel.setAttribute('role','alert')
  panel.textContent='Damaged draft · kept on this device. Sync blocked. Record a replacement before deleting.'
  const remove=document.createElement('button')
  remove.textContent='Delete damaged draft'
  remove.onclick=async e=>{
   e.stopPropagation()
   if(!confirm('Permanently delete this damaged draft?'))return
   const latest=await store('get',d.id)
   if(latest&&!validDraft(latest))await store('delete',d.id)
   await outbox()
  }
  panel.append(remove)
  $('outbox').append(panel)
 }
}
async function api(body){
 if(localDemo)return sandbox(body,role)
 const r=await fetch(body?'/api/'+role:'/api/list',body?{method:'POST',headers:{...modeHeaders,'Content-Type':'application/json','X-Field':'1'},body:JSON.stringify({...body,...(consentMode?{workspace:activeSpace}:{}),...(['logout','reset'].includes(body.action)?{}:consent())})}:{headers:modeHeaders})
 const data=await r.json()
 if(r.status===401){
  if(staffMode){
   sessionStorage.removeItem('kv-signed')
   $('privacy').hidden=$('logout').hidden=$('heading').hidden=true
   $('staffStatus').textContent='Sign in with a provisioned pilot key.'
   db?.close();db=null;activeSpace=null;$('automatic').checked=false;$('allowLive').checked=false;$('outbox').replaceChildren()
  }
  $('signin').hidden=false
  rows=[];serverReady=false;$('cases').replaceChildren();$('daily').replaceChildren();$('map').replaceChildren();$('casebar').hidden=true
  for(const id of ['capture','outbox','cases','roles','regional','guided','logout','reset'])$(id).hidden=true
 }
 if(r.status!==429&&liveMode&&!body&&(!r.ok||!data.live))throw Error('Live processing is unavailable. No input was sent. Use Demo Mode or try again later.')
 if(r.status===429){
  const header=r.headers.get('retry-after')
  const delay=KVDelivery.retryDelay(header)
  throw Object.assign(Error((data.detail||'Rate limited')+(delay?' · retry in '+delay/1000+' s':' · use no-credit demo')),{delay})
 }
 if(!r.ok&&data.receipts?.length)throw Error(data.detail+' '+data.receipts.map(x=>x.endpoint+' HTTP '+(x.status||'unreachable')+' · '+x.elapsedMs+' ms').join(', '))
 if(!r.ok) throw Error(typeof data.detail==='string'?data.detail:'Check the report fields')
 return data
}
async function refresh(){
 const r=await api()
 if(liveMode&&(!r.live||!r.workspace))throw Error('Live backend unavailable')
 if(liveMode)$('availability').textContent=r.online?'Live workspace connected · shared credits apply.':'Provider unavailable or credits exhausted. You can still review saved cases.'
 if(liveMode&&activeSpace!==r.workspace){serverReady=false;throw Error('Workspace changed. Reload before continuing.')}
 if(staffMode&&(!r.managed||r.workspace!==activeSpace||r.role!==staffRole)){
  location.reload()
  throw Error('Staff session changed')
 }
 serverReady=true;managed=!!r.managed
 $('signin').hidden=true
 $('cases').hidden=false
 $('roles').hidden=managed
 $('reset').hidden=managed
 $('logout').hidden=localDemo||!r.role
 $('sample').hidden=managed||liveMode
 if(managed)$('mode').textContent=r.role==='admin'?'Organization administrator · '+r.count+' cases · aggregate access only':r.actor+' · '+r.role+' · organization workspace'
 workforce=r.team||[];visits=r.routes||[];sla=r.hours||24;enhanced=!!r.dispatch
 $('speechOptions').hidden=!enhanced
 rows=r.cases;advanced=r.features==='agri-2'
 if(!localDemo&&!r.role&&$('lang').options.length>2){
  $('lang').options.length=2
  if(!$('lang').value)$('lang').selectedIndex=0
  $('lang').onchange()
 }
 if(r.role){hosted=true;role=r.role;connectivity()}
 $('provider').textContent=localDemo?'Browser storage · no cloud calls':r.online?'Sarvam enabled · '+(Number.isFinite(r.remainingMilli)?(r.remainingMilli/1000).toFixed(3)+' INR shared allowance remaining':'shared quota'):liveMode?'Provider unavailable or shared quota exhausted':'Voice unavailable · synthetic workflow available'
 render()
}
function render(){
 $('roles').innerHTML=managed?'':roles.map(r=>`<button class="${role===r?'active':''}" data-role="${r}">${r[0].toUpperCase()+r.slice(1)}</button>`).join('')
 $('toolKey').type='password';$('toolKey').value=''
 $('guided').hidden=liveMode||managed||!hosted||localDemo||role!=='worker'
 $('capture').hidden=$('outbox').hidden=role!=='worker'
 $('typed').hidden=!consentMode||role!=='worker'
 $('autoPanel').hidden=!consentMode||role!=='worker'
 if(role!=='worker')$('automatic').checked=false
 $('heading').textContent={admin:'Organization summary',worker:'Field cases',supervisor:'Operations',expert:'Agronomist review',farmer:'Approved messages'}[role]
 if(role==='worker')localizeCapture()
 $('regional').hidden=role!=='supervisor'
 if(role!=='supervisor'){$('daily').replaceChildren();$('map').replaceChildren()}
 if(role==='supervisor'){
  const now=Date.now()/1000
  const open=rows.filter(c=>c.state!=='resolved').sort((a,b)=>compareQueue(a,b,now))
  $('daily').innerHTML='<b>Daily briefing · '+open.length+' open · '+open.filter(c=>c.state==='assigned').length+' awaiting inspection</b><div class="stats">'+[['Overdue',open.filter(c=>matchesAttention(c,'late',now)).length],['Expert queue',open.filter(c=>c.state==='assigned').length],['Awaiting approval',open.filter(c=>['verified','rejected','inconclusive'].includes(c.state)).length]].map(([title,n])=>'<div><strong>'+n+'</strong>'+title+'</div>').join('')+'</div><p>'+(!open.length?'No outstanding reports. Confirm a case as Worker to begin.':'Priority, then due date · '+sla+' h from confirmation')+'</p><small>'+[...new Set(open.map(c=>c.owner||'Unassigned'))].map(name=>esc(name)+' · '+open.filter(c=>(c.owner||'Unassigned')===name).length).join(' / ')+'</small>'+open.map(c=>'<p><a href="#'+c.id+'">'+c.id.slice(0,8)+'</a> · '+c.state+' · '+zoneOf(c.geo)+' · '+rankCase(c,now).reason+' · Missing '+(['time','location','part'].filter(k=>!c.facts?.[k]).join(', ')||'none')+'</p>').join('')
  if(enhanced)$('daily').insertAdjacentHTML('beforeend',dispatchPanel())
  territory()
 }
 const stage=$('stage'),prior=stage.value
 stage.innerHTML='<option value="">All stages</option>'+[...new Set(rows.map(c=>c.state))].map(s=>'<option>'+esc(s)+'</option>').join('')
 stage.value=rows.some(c=>c.state===prior)?prior:''
 $('attentionLabel').hidden=role!=='supervisor'
 if(role!=='supervisor')$('attention').value=''
 $('casebar').hidden=!rows.length||role==='farmer'
 $('cases').innerHTML=rows.filter(c=>role!=='farmer'||c.update||enhanced).map(c=>{
 const l=KV[c.lang], f=c.facts||c.evidence||{}, s=c.state
 const actions={worker:{received:['confirm'],clarify:['confirm'],confirmed:['voice']},supervisor:{confirmed:['assign','clarify'],acknowledged:['resolve']},expert:{assigned:['verify','reject','uncertain'],verified:['approve'],inconclusive:['approve'],rejected:['approve']},farmer:{approved:['voice','acknowledge'],acknowledged:['voice','reopen'],resolved:['voice','reopen']}}[role][s]||[]
 const hint={received:'Worker · check the transcript and confirm',confirmed:'Supervisor · assign for review',assigned:'Expert · review evidence and record a decision',verified:'Expert · approve an update',rejected:'Expert · approve an update',inconclusive:'Expert · approve an update',approved:'Farmer · read or listen and acknowledge',acknowledged:'Supervisor · resolve or let the farmer reopen',resolved:'Farmer · reopen if needed',clarify:'Worker · answer the clarification'}[s]
 const active=advanced||localDemo?fields:fields.slice(0,5)
 const terms=l.labels||names,language=c.lang==='od-IN'?'or-IN':c.lang
 const input=(k,i)=>`<label lang="${language}">${terms[i]}${!f[k]?' · '+terms[13]:''}<input maxlength="120" name="${k}" value="${esc(f[k])}"></label>`
 const detail=(k,i)=>caseField(language,terms[i],f[k])
 const trans=c.translation
 const showTools=advanced&&role!=='farmer'
 const edit=actions.includes('confirm')&&c.evidence
 return `<article id="${c.id}"><small>${c.sample?'SYNTHETIC':'REPORTED'} · ${c.lang} · ${c.id.slice(0,8)}</small>${deviceStamp(c)}${consentMode&&c.receipts?.length?'<details><summary>Sarvam requests · '+c.receipts.length+'</summary>'+c.receipts.map(x=>'<p>'+esc(x.endpoint)+' · HTTP '+x.status+' · '+x.elapsedMs+' ms · ₹'+(x.reservedMilli/1000).toFixed(3)+' reserved</p>').join('')+'</details>':''}${c.detect?' · Detected '+esc(c.detected||'unknown')+' · verify wording':''}
 <h2>${s==='verified'?'Observation reviewed':'<span data-original>'+esc(f.crop||'Observation')+'</span> · <span data-label>'+s+'</span>'}</h2><div class="status">${role==='farmer'?(c.update?'Expert-approved update':'Report received'):c.finding?({verify:'Expert checked the observation · no diagnosis',reject:'Expert rejected',uncertain:'Inconclusive'})[c.finding]:'Reported observation · pending verification'}${c.delivery?' / '+esc(c.delivery):''}</div><p>${esc(l[s]||'')}</p><b>${role==='farmer'?'Case '+c.id:hint}</b>
 ${role==='farmer'&&enhanced?'<p>'+(c.state!=='resolved'&&c.due?'Follow-up due '+new Date(c.due*1000).toLocaleString():'')+(c.openedAt?' · Opened':'')+(c.playedAt?' · Playback completed':'')+'</p>'+(c.update&&!c.openedAt?'<button data-action="opened">Mark as read</button>':'')+(s==='approved'?'<button data-record-receipt>Record spoken acknowledgement</button><div data-preview></div>':''):''} ${c.model==='tool-draft'?(c.farmerConfirmed?'Readback confirmed · ':'Readback unconfirmed · '):''}${c.helpRequested?'Human follow-up requested':''}
 ${hosted&&!localDemo&&role!=='farmer'?caseTools(c):''}
 ${role==='farmer'?'':`<blockquote lang="${c.lang==='od-IN'?'or-IN':c.lang}">${esc(c.source)}</blockquote>
 ${consentMode&&edit&&c.mixed?'<label><input type="checkbox" data-one-incident> I checked that crop, symptoms, timing and location describe one incident. I removed unrelated details and will record other incidents separately.</label>':''}
 ${edit?'<small>Check against the original · '+Object.keys(c.refs||{}).length+' quoted fields · unknowns need review</small>':''}
 ${edit&&consentMode?'<p role="status" data-gap class="warn" hidden></p>':''}
 ${!c.evidence?'Extraction incomplete. Retry from outbox.':`<div class="grid">${active.slice(0,5).map(edit?input:detail).join('')}</div>
 ${active.length>5?`<details><summary>${terms[14]} · ${f.part?esc(f.part):terms[13]} · ${active.filter(k=>!f[k]).length} ${terms[13]}</summary><div class="grid">${active.slice(5).map((k,i)=>(edit?input:detail)(k,i+5)).join('')}</div></details>`:''}`}
 ${[...(c.flags||[]),...(c.reviewFlags||[])].map(x=>'<p class="warn">'+esc(x)+'</p>').join('')}
 ${edit&&advanced?`<label>${esc(c.asks?.join('  ')||l.question)} · ${terms[15]}<input data-answer maxlength="300" placeholder="Optional clarification"></label>
 <button class="secondary" data-answer-voice>Voice clarification · ${l.record}</button><small> Up to 10s online. Check the answer before confirming.</small>`:''}
 ${(c.clarifications||[]).map(q=>'<blockquote>'+esc(q.text)+'</blockquote>').join('')}
 <details><summary>Evidence & history</summary>${active.map(k=>esc(k+' → '+(c.evidence?.[k]||'unknown')+(c.refs?.[k]?' ['+c.refs[k].start+', '+c.refs[k].end+') · '+c.refs[k].normalized:''))).join('<br>')}<ol>${c.history.map(h=>`<li>${new Date(h.at*1000).toLocaleString()} · ${esc(h.actor||h.role)} · ${esc(h.role)} · ${esc(h.action)} ${esc(h.note)}</li>`).join('')}</ol></details>`}
 ${role!=='farmer'?`<p><span data-label>Reported only · unverified</span> · <span data-original>${esc(f.crop||'Observation')}</span></p>${c.reportedCause?'<p>Suspected cause · unverified · '+esc(c.reportedCause.quote)+'</p>':''}${c.assessment?.sign?'<p>Reviewed sign · '+esc(c.assessment.sign)+'</p>':''}`:''}
 ${enhanced&&role==='worker'&&['received','clarify'].includes(s)?'<label>Suspected cause, if reported · exact quote<input data-cause></label>':''}
 ${enhanced&&role==='expert'&&s==='assigned'?'<label>Observation only<select data-sign><option value="record-reviewed">Record reviewed</option><option value="spots">Spots</option><option value="discoloration">Discoloration</option><option value="wilting">Wilting</option><option value="visible-damage">Visible damage</option></select></label>':''}
 ${c.localized?`<blockquote>Reviewed translation · ${esc(c.localized.target)} · ${esc(c.localized.text)}</blockquote>`:''}
 ${consentMode&&role==='farmer'&&c.localized?'<button data-action="voice" data-localized-audio>Listen to reviewed translation</button>':''}
 ${c.update?`<blockquote>${esc(c.update)}</blockquote>`:''}
 ${role!=='farmer'&&s==='clarify'?esc(c.history.at(-1).note):''}
 ${actions.includes('approve')?`<label>Farmer message · Awaiting native review<select data-template>${KVMessages.ids.map(template=>'<option value="'+template+'">'+esc(KVMessages.render(c.lang,{template,date:template==='visit'?'2027-01-01':undefined}).replace('2027-01-01','[date]'))+'</option>').join('')}</select></label><label hidden>Inspection date<input type="date" data-visit></label>`:actions.some(x=>['verify','clarify'].includes(x))?'<textarea aria-label="Review notes or update" maxlength="400" placeholder="Review notes or clarification request"></textarea>':''}
 ${showTools&&c.review?`<p>Prism suggestion · ${esc(c.review.providerRoute||'Unknown')} · Review route · ${esc(c.review.route)}${c.review.probabilities?' · P(clarify) '+Math.round(100*c.review.probabilities.clarify)+'%':''} · advisory only · ${esc(c.review.reasons?.join(' / '))}</p>`:''}
 ${showTools&&trans?`<details open><summary>Mayura · review only · ${esc(trans.target)}</summary>${esc(trans.original)}<blockquote>${esc(trans.text)}</blockquote>${trans.warnings.map(w=>'<p class="warn">'+esc(w)+'</p>').join('')}<small>Awaiting native review · reference only</small>${trans.id&&trans.purpose==='reference'&&role==='expert'&&s==='approved'&&c.localized?.id!==trans.id&&KVMessages.render(trans.target,c.versions.at(-1))?'<p data-localized>'+esc(KVMessages.render(trans.target,c.versions.at(-1)))+'</p><button data-action="approveTranslation">Approve fixed translation for simulation</button>':''}</details>`:''}
 <div class="row">${actions.filter(x=>!(localDemo&&x==="voice")).filter(x=>x!=='confirm'||edit).map(a=>`<button data-action="${a}">${({voice:l.play+' · Play voice',assign:enhanced?'Assign selected worker':'Assign to demo agronomist',acknowledge:l.ack+' · Acknowledge',confirm:l.confirm+' · Confirm report',approve:'Approve message',uncertain:'Inconclusive'})[a]||a}</button>`).join('')}</div>
 ${showTools&&((role==='supervisor'&&s==='confirmed')||(role==='expert'&&['assigned','verified','rejected','inconclusive','approved'].includes(s)))?`<details><summary>Language and evidence tools</summary>
 ${['assigned','confirmed'].includes(s)?'<button class="secondary" data-action="review">Prism · check gaps</button>':''}
 ${['approved','confirmed'].includes(s)?`<p>${s==='confirmed'?'Leave notes blank for an English report or enter an English clarification to translate into the report language.':s==='approved'?'Choose a reference language. The approved original stays unchanged.':'Enter an English update above. Review the translated draft, edit it and approve separately.'}</p>${s==='approved'&&enhanced?'<label>Reference language<select data-reference>'+(liveMode?'':'<option value="en-IN">English</option>')+options+'</select></label>':''}<button class="secondary" data-action="translate">Mayura · translate</button>`:''}
 </details>`:''}</article>`
 }).join('')||'<article>No cases here yet.</article>'
 for(const gap of $('cases').querySelectorAll('[data-gap]'))checkObservation(gap.closest('article'))
 filterCases()
}
function checkObservation(box){
 const gap=box.querySelector('[data-gap]')
 if(!gap)return
 const inputs=['crop','symptoms'].map(k=>box.querySelector('[name="'+k+'"]'))
 for(const field of inputs)field.required=true
 const missing=inputs.find(field=>!field.value.trim())
 const incident=box.querySelector('[data-one-incident]')
 const pending=missing||incident&&!incident.checked&&incident
 gap.hidden=!pending
 gap.textContent=missing?.name==='crop'?'Which crop?':missing?'What visible change did you observe?':pending?'Confirm that these details describe one incident.':''
 return pending
}
$('cases').addEventListener('input',event=>{
 const box=event.target.closest('article')
 if(box&&event.target.matches('[name="crop"],[name="symptoms"],[data-one-incident]'))checkObservation(box)
})
function filterCases(){
 const now=Date.now()/1000
 const q=$('find').value.trim().toLocaleLowerCase(),zone=$('zone').value,stage=$('stage').value
 let n=0
 for(const c of rows){
  const item=$(c.id)
  if(!item)continue
  item.hidden=role!=='farmer'&&!!((stage&&stage!==c.state)||(zone&&zone!==zoneOf(c.geo))||!matchesAttention(c,$('attention').value,now)||!([c.id,c.source,...Object.values(c.facts||c.evidence||{})].join(' ').toLocaleLowerCase().includes(q)))
  if(!item.hidden)n++
 }
 $('matches').textContent=n?n+' shown':'No matches'
}
$('casebar').oninput=filterCases
function clearFilters(){$('attention').value=$('find').value=$('stage').value=$('zone').value='';filterCases()}
$('daily').onclick=clearFilters
$('cases').addEventListener('click',e=>{if(e.target.closest('a[href^="#"]'))clearFilters()})
$('map').onclick=e=>{if(e.target.closest('a[href^="#"]'))clearFilters()}
async function wav(blob){
 const ctx=new OfflineAudioContext(1,480000,16000)
 const decoded=await ctx.decodeAudioData(await blob.arrayBuffer())
 if(decoded.duration>30.05)throw Error('Use up to 30 seconds')
 return encodeWav(decoded.getChannelData(0).slice(0,480000))
}
function encodeWav(samples){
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
async function answerVoice(box,b){
 const input=box.querySelector('[data-answer]')
 const mic=await navigator.mediaDevices.getUserMedia({audio:true})
 const parts=[]
 try{
  const capture=new MediaRecorder(mic)
  capture.ondataavailable=e=>parts.push(e.data)
  b.textContent='Recording answer · 10 seconds'
  await new Promise((ok,fail)=>{
   capture.onstop=ok;capture.onerror=fail;capture.start()
   setTimeout(()=>{if(capture.state==='recording')capture.stop()},10000)
  })
  mic.getTracks().forEach(t=>t.stop())
  const audio=await wav(new Blob(parts))
  const result=await api({id:box.id,action:'answer',audio})
  input.value=[input.value,result.answer].filter(Boolean).join(' ').slice(0,300)
  say('Review the clarification and confirm to save.')
 }finally{mic.getTracks().forEach(t=>t.stop());b.textContent='Voice clarification'}
}
function microphonePlot(mic){
 const canvas=$('wave')
 if(!window.AudioContext)return ()=>{}
 const audio=new AudioContext(),meter=audio.createAnalyser(),pen=canvas.getContext('2d')
 audio.createMediaStreamSource(mic).connect(meter)
 const values=new Uint8Array(512)
 canvas.hidden=false
 const handle=setInterval(()=>{
  meter.getByteTimeDomainData(values);pen.clearRect(0,0,860,68)
  pen.strokeStyle='#375033';pen.lineWidth=2;pen.beginPath()
  values.forEach((v,i)=>pen.lineTo(i*860/511,34+(v-128)*.4));pen.stroke()
 },80)
 return ()=>{clearInterval(handle);canvas.hidden=true;audio.close().catch(()=>{})}
}
function speechPreferences(){
 return enhanced?{detect:$('detect').checked,mixed:$('mixed').checked}:{}
}
const captureKey=id=>'kv-recording-'+id
async function activeRecordings(){
 const locks=await navigator.locks?.query?.().catch(()=>null)
 return new Set((locks?.held||[]).filter(l=>l.name.startsWith('kv-recording-')).map(l=>l.name.slice('kv-recording-'.length)))
}
async function checkpoint(mic,draft,signal){
 const ctx=new AudioContext({sampleRate:16000})
 try{
  const close=()=>ctx.close().catch(()=>{})
  signal.addEventListener('abort',close,{once:true})
  await ctx.audioWorklet.addModule('./capture.js')
  if(signal.aborted)return
  await ctx.resume()
  if(signal.aborted)return
  const input=ctx.createMediaStreamSource(mic)
  const capture=new AudioWorkletNode(ctx,'capture',{channelCount:1,channelCountMode:'explicit'})
  const samples=new Float32Array(480000)
  let length=0,failed=false
  capture.port.onmessage=({data})=>{
   if(signal.aborted||failed||length+data.length>samples.length)return
   samples.set(data,length)
   length+=data.length
   // One ID for all snapshots. IndexedDB orders read/write transactions,
   // so the final recording replaces the last partial clip on normal stop.
   store('put',{...draft,partial:true,audio:encodeWav(samples.subarray(0,length))}).catch(()=>{
    failed=true
    say('Automatic recovery unavailable. Stop and save before leaving.')
   })
  }
  input.connect(capture)
  capture.connect(ctx.destination) // The worklet outputs silence.
  signal.addEventListener('abort',()=>{
   capture.port.onmessage=null
   input.disconnect()
   capture.disconnect()
  },{once:true})
 }catch(error){ctx.close().catch(()=>{});throw error}
}
async function record(){
 if(rec?.state==='recording'){rec.stop();return}
 const chunks=[],lang=$('lang').value
 stream=await navigator.mediaDevices.getUserMedia({audio:true})
 rec=new MediaRecorder(stream)
 const draft={id:crypto.randomUUID(),lang,capturedAt:Date.now(),...speechPreferences(),action:'sync'}
 const recorder=rec,mic=stream
 let stopPlot=()=>{},stopCheckpoint=()=>{},release=()=>{}
 if(navigator.locks){
  const finished=new Promise(resolve=>{release=resolve})
  const unlock=release
  let held
  await new Promise((ok,bad)=>{
   held=navigator.locks.request(captureKey(draft.id),()=>{ok();return finished})
   held.catch(bad)
  })
  release=async()=>{unlock();await held}
 }
 try{
  recorder.ondataavailable=e=>chunks.push(e.data)
  recorder.onstop=async()=>{
   clearTimeout(timer);stopPlot();stopCheckpoint()
   mic.getTracks().forEach(t=>t.stop())
   $('lang').disabled=false;$('record').classList.remove('live');$('lang').onchange()
   try{
    const audio=await wav(new Blob(chunks))
    await store('put',{...draft,audio,...deliveryPermission()})
    say('Saved on device. Sync when connected.')
   }catch(e){say('Could not save recording: '+e.message)}
   finally{await release();await outbox()}
  }
  // Optional recovery must never hold up MediaRecorder or the Stop control.
  recorder.start()
  const recovery=new AbortController()
  const unavailable=()=>{
   if(recovery.signal.aborted)return
   recovery.abort()
   if(recorder.state==='recording')say('Automatic recovery unavailable. Stop and save before leaving.')
  }
  const startup=setTimeout(unavailable,4000)
  stopCheckpoint=()=>{clearTimeout(startup);recovery.abort()}
  checkpoint(mic,draft,recovery.signal).then(()=>clearTimeout(startup),unavailable)
  try{stopPlot=microphonePlot(mic)}catch{}
  $('lang').disabled=true;$('record').classList.add('live');$('record').textContent=chosen().stop+' · Stop & save'
  timer=setTimeout(()=>{if(recorder.state==='recording')recorder.stop()},29500)
 }catch(error){stopCheckpoint();release();throw error}
}
$('guide').oninput=()=>{
 $('readback').textContent=''
 $('guideSubmit').hidden=true
 $('areaName').disabled=!$('areaConsent').checked
 if($('areaName').disabled)$('areaName').value=''
}
const intake=async submit=>{
 const f=$('guide')
 if(!f.reportValidity())return
 const report={location:'',...Object.fromEntries(new FormData(f))}
 const summary=Object.entries(report).map(([k,v])=>k+' · '+(v||'unknown')).join(' / ')
 if(!submit||$('readback').textContent!==summary){
  $('readback').textContent=summary;$('guideSubmit').hidden=false;return
 }
 const id=f.dataset.draft||crypto.randomUUID()
 f.dataset.draft=id
 await api({action:'guided',id,lang:chosen().id,report,consent:$('agree').checked,locationConsent:$('areaConsent').checked,help:$('help').checked,confirmed:true})
 delete f.dataset.draft;f.reset();f.oninput();await refresh();say('Draft received · '+id)
}
document.onclick=async e=>{
 const b=e.target.closest('button')
 if(!b||b.closest('#signin'))return
 if(b.id==='promptAudio'){playPrompt();return}
 if(busy){say('Please wait for the current action to finish.');return}
 if(rec?.state==='recording'&&b.id!=='record')return say('Stop recording first')
 busy=true;b.disabled=true;document.body.setAttribute('aria-busy','true');say('Working…')
 try{
  const {role:r,sync,action}=b.dataset
  if(consentMode&&!b.dataset.delete&&!['logout','reset','refresh','pauseQueue'].includes(b.id)&&rec?.state!=='recording')consent()
  if(b.id==='extract'&&consentMode){
   const text=$('observation').value.trim(),lang=chosen().id
   if(text.length<3||text.length>600)throw Error('Enter 3–600 characters in live mode')
   if(!navigator.onLine)throw Error('Reconnect before extraction. Keep this page open to retain your text.')
   if(!textDraft||textDraft.text!==text||textDraft.lang!==lang)textDraft={text,lang,action:'text',id:crypto.randomUUID()}
   const report=await api(textDraft)
   if(!report.evidence)throw Error('Review extraction before continuing')
   $('observation').value='';textDraft=null;clearFilters()
   await refresh();say('Received · check the quoted evidence');return
  }
  if(b.hasAttribute('data-record-receipt'))return await recordReceipt(b.closest('article'))
  if(b.hasAttribute('data-route')){
   const route=visits[Number(b.dataset.route)]
   await api({id:route.stops[0].id,action:'approveRoute',route})
   await refresh();say('Visit order approved');return
  }
  if(b.id==='logout'){
   if(!confirm(staffMode?'Sign out of your pilot workspace? Shared records remain.':'End this session and erase its cases?'))return
   if((await store('getAll')).length)throw Error('Sync or delete local drafts before ending this session.')
   await api({action:'logout',id:crypto.randomUUID()})
   if(liveMode){db.close();indexedDB.deleteDatabase('kv-live-'+activeSpace);localStorage.removeItem('kv-last-live')}
   if(staffMode)sessionStorage.removeItem('kv-signed')
   location.replace(staffMode?'./':'./desk.html');return
  }
  if(b.id==='copyKey'){if(!$('toolKey').value)throw Error('Create a temporary key first');await navigator.clipboard.writeText($('toolKey').value);say('Copied. Clear clipboard after configuring the private secret.');return}
  if(b.id==='grant'){
   $('toolKey').value=(await api({action:'grant',id:crypto.randomUUID()})).token
   say('Temporary credential ready. Copy only to the private workspace secret.');return
  }
  if(['guideSubmit','previewReport'].includes(b.id))return await intake(b.id==='guideSubmit')
  if(b.dataset.tool)return await operate(b)
  if(r){
   clearFilters()
   if(hosted){
    const response=await fetch('/api/switch',{method:'POST',headers:{...modeHeaders,'Content-Type':'application/json','X-Field':'1'},body:JSON.stringify({role:r,...consent()})})
    if(!response.ok)throw Error('Cannot switch role. Refresh or try later.')
    await refresh()
   }else{role=r;render()}
   return
  }
  if(b.hasAttribute('data-answer-voice'))return await answerVoice(b.closest('article'),b)
  if(b.id==='record'){if(!db)throw Error('Storage unavailable. Enable browser storage before recording.');say('');return await record()}
  if(b.id==='pauseQueue'){automatic.checked=false;await setQueue(false);return}
  if(b.dataset.delete){if(!confirm('Delete this unsent recording from this device?'))return;await store('delete',b.dataset.delete);await outbox();return}
  if(sync){
   const saved=await store('get',sync)
   if(saved?.delivery&&saved.delivery.state!=='paused')throw Error('Cancel queued uploads before manual sync.')
   if(!navigator.onLine)throw Error('Offline. Connect before sending.')
   if(!serverReady)await refresh()
   if(role!=='worker')throw Error('Select Worker before sync.')
   if(!confirm(consentMode?'Send this consented, non-sensitive recording for transcription and extraction?':'Send this authorized recording to Sarvam for transcription? Use synthetic data in the judge workspace.'))return
   say('Uploading…')
   try{const body=await store('get',sync)
   if(!validDraft(body)){await outbox();throw Error('Missing or damaged draft. Refresh the outbox.')}
   const result=await api(hosted?body:{id:body.id,lang:body.lang,action:body.action,audio:body.audio,capturedAt:body.capturedAt,importedAt:body.importedAt});if(result.id!==sync||!result.evidence)throw Error('Missing case receipt')}catch(err){await refresh().catch(()=>{});throw err}await store('delete',sync);await outbox();say('Received · '+sync.slice(0,8)+' · verify the evidence')}
  if(b.id==='sample'||sync)clearFilters()
  if(b.id==='sample')await api({action:'sample',id:crypto.randomUUID(),lang:$('lang').value})
  if(b.id==='reset'){
   if(!confirm(liveMode?'Delete this live workspace’s cases and local drafts?':'Erase this demo and device drafts?'))return
   await api({action:'reset',id:crypto.randomUUID()});await store('clear');await outbox()
  }
  if(action){
   const box=b.closest('article')
   if(action==='confirm'&&consentMode){
    const missing=checkObservation(box)
    if(missing){missing.focus();say(box.querySelector('[data-gap]').textContent);return}
   }
   const current=rows.find(c=>c.id===box.id)
   const extra=enhanced?{oneIncident:box.querySelector('[data-one-incident]')?.checked,localized:b.hasAttribute('data-localized-audio'),worker:box.querySelector('[data-owner]')?.value,cycle:current.cycle,version:role==='farmer'?current.version:(current.versions?.length??0),target:box.querySelector('[data-reference]')?.value,
    sign:box.querySelector('[data-sign]')?.value,cause:box.querySelector('[data-cause]')?.value,
    translationId:current.translation?.id,reviewedText:box.querySelector('[data-localized]')?.textContent,
    checkedFields:[...box.querySelectorAll('[data-checked]:checked')].map(el=>el.dataset.checked)}:{}
   if(action==='clusterDecision')Object.assign(extra,{members:KVPolicy.cohort(rows,current).map(c=>c.id),decision:box.querySelector('[data-decision]').value,reason:box.querySelector('[data-reason]').value})
   if(action==='voiceAck')Object.assign(extra,{audio:box._receipt,consent:true,confirmed:true})
   const result=await api({id:box.id,action,...extra,...(advanced?{answer:box.querySelector('[data-answer]')?.value||''}:{}),...(action==='approve'?{template:box.querySelector('[data-template]').value,date:box.querySelector('[data-template]').value==='visit'?box.querySelector('[data-visit]').value:undefined}:{note:box.querySelector('textarea:not(.note)')?.value||''}),facts:Object.fromEntries([...box.querySelectorAll('input[name]:not(form input)')].map(i=>[i.name,i.value]))})
   if(action!=='voice'){
    clearFilters()
    if(result.state)say('Case '+box.id.slice(0,8)+' · '+result.state.replaceAll('_',' '))
   }
   if(action==='translate'||action==='review'){
    const text=box.querySelector('textarea:not(.note)')?.value
    await refresh()
    const area=$(box.id)?.querySelector('textarea:not(.note)')
    if(area)area.value=text||''
    return
   }
   if(action==='voice'){
    const player=new Audio('data:audio/wav;base64,'+result.audio)
    if(role==='farmer'&&enhanced)player.onended=async()=>{
     try{await api({id:box.id,action:'played',version:current.version});say('Playback completed. Acknowledge separately.')}
     catch{say('Played locally. Could not save playback status.')}
    }
    player.controls=true;box.append(player);say(result.cached?'Cached speech':'Generated speech');player.play().catch(()=>say('Press play on the audio control.'));return
   }
  }
  await refresh()
 }catch(err){say(chosen().error+' · '+err.message+(b.dataset.sync?' · draft retained':''));if(b.id==='record')stream?.getTracks().forEach(t=>t.stop())}
 finally{busy=false;b.disabled=false;document.body.removeAttribute('aria-busy');if(['Working…','काम जारी है…','పని జరుగుతోంది…'].includes($('message').textContent))say('')}
}
$('filters').oninput=territory
$('upload').onchange=async e=>{
 const file=e.target.files[0],lang=chosen().id
 if(!file)return
 try{
  consent()
  if(file.size>4000000||!file.type.startsWith('audio/'))throw Error('Maximum 4 MB')
  await store('put',{id:crypto.randomUUID(),lang,...speechPreferences(),...deliveryPermission(),importedAt:Date.now(),audio:await wav(file),action:'sync'})
  await outbox();say('Saved on device')
 }catch(err){say(liveMode&&!$('allowLive').checked?err.message:'Use a valid audio clip up to 30 seconds and 4 MB')}
 e.target.value=''
}
document.addEventListener('change',async e=>{
 if(e.target.matches('[data-template]')){e.target.closest('label').nextElementSibling.hidden=e.target.value!=='visit';return}
 if(!e.target.matches('.import'))return
 const f=e.target.files[0]
 try{
  if(!f||f.size>20000)throw Error()
  review(e.target.closest('article'),JSON.parse(await f.text()),false)
 }catch{say('Choose one valid operator JSON file')}
})
$('signin').onsubmit=async e=>{
 e.preventDefault()
 const credential=$('access').value
 $('access').value=''
 try{
  const r=await fetch('/api/switch',{method:'POST',headers:{...modeHeaders,'Content-Type':'application/json','X-Field':'1'},body:JSON.stringify({credential})})
  if(!r.ok)throw Error('Sign in failed. Check access or try later.')
  if(staffMode){sessionStorage.setItem('kv-signed','1');location.reload();return}
  await refresh();say('Signed in')
 }catch(error){if(staffMode)$('staffStatus').textContent=error.message;else say(error.message)}
}
let syncTimer
const automatic=$('automatic')
const queueMode=staffMode?'staff':'live'
function deliveryPermission(){
 return consentMode&&automatic.checked&&$('allowLive').checked?{delivery:KVDelivery.grant(Date.now())}:{}
}
async function setQueue(enabled){
 if(!db||!consentMode)return
 clearTimeout(syncTimer)
 for(const draft of await store('getAll')){
  if(!validDraft(draft)||draft.partial)continue
  await KVDelivery.change(db,draft,row=>{
   if(enabled&&!row.delivery&&automatic.checked&&$('allowLive').checked)return {...row,delivery:KVDelivery.grant(Date.now())}
   if(!enabled&&row.delivery){delete row.delivery;return row}
  })
 }
 $('syncStatus').textContent=enabled?'Automatic sync enabled':'Manual sync'
 await outbox()
}
function scheduleSync(delay){
 clearTimeout(syncTimer)
 if(!consentMode||!db||role!=='worker')return
 if(!delay&&navigator.locks&&navigator.serviceWorker){
  navigator.serviceWorker.ready.then(reg=>reg.sync?.register(KVDelivery.tag(queueMode,activeSpace))).catch(()=>{})
 }
 if(!navigator.onLine){$('syncStatus').textContent='Offline · waiting for connection';return}
 syncTimer=setTimeout(drainDrafts,Math.max(1800,delay))
}
async function drainDrafts(){
 if(!db||role!=='worker'||!navigator.onLine)return
 if(busy||rec?.state==='recording'){syncTimer=setTimeout(drainDrafts,2000);return}
 busy=true
 try{
  const pending=await KVDelivery.process(queueMode,activeSpace,store,validDraft,db)
  $('syncStatus').textContent=pending?'Waiting to retry':'Sync check complete'
  await refresh()
 }catch{ $('syncStatus').textContent='Check connection and outbox' }
 finally{busy=false;if(db)await outbox().catch(()=>{})}
}
automatic.onchange=()=>{
 if(automatic.checked&&!$('allowLive').checked){automatic.checked=false;return say('Confirm processing consent first.')}
 setQueue(automatic.checked).catch(()=>say('Check device storage'))
}
$('allowLive').onchange=()=>{if(!$('allowLive').checked){automatic.checked=false;automatic.onchange()}}
addEventListener('online',()=>{if(db&&consentMode)outbox().catch(()=>{})})
navigator.serviceWorker?.addEventListener('message',async event=>{
 if(event.data?.type!=='kv-delivery'||event.data.workspace!==activeSpace||!db)return
 clearTimeout(syncTimer)
 try{
  if(!busy&&rec?.state!=='recording'){await refresh();$('syncStatus').textContent='Sync check complete'}
 }catch{say('Check connection and outbox')}
 finally{if(db)await outbox().catch(()=>{})}
})
let activeSpace,restoredOffline=false
// Copy first and delete only after the new workspace has committed every draft.
function draftDB(name){
 return new Promise((ok,bad)=>{
  const open=indexedDB.open(name,1)
  open.onupgradeneeded=()=>open.result.createObjectStore('drafts',{keyPath:'id'})
  open.onsuccess=()=>ok(open.result)
  open.onerror=()=>bad(open.error)
 })
}
async function moveDrafts(from,to){
 const source=await draftDB(from),target=await draftDB(to)
 try{
  const items=await new Promise((ok,bad)=>{const r=source.transaction('drafts').objectStore('drafts').getAll();r.onsuccess=()=>ok(r.result);r.onerror=()=>bad(r.error)})
  await new Promise((ok,bad)=>{
   const tx=target.transaction('drafts','readwrite')
   // Sync consent belonged to the old session. Require it again.
   for(const {delivery,...draft} of items)tx.objectStore('drafts').put(draft)
   tx.oncomplete=ok;tx.onabort=()=>bad(tx.error)
  })
 }finally{source.close();target.close()}
 indexedDB.deleteDatabase(from)
}
async function boot(){
 if(staffMode){
  $('signin').hidden=false
  if(!sessionStorage.getItem('kv-signed'))return
  const info=await api()
  $('signin').hidden=true
  if(!info.managed||!info.workspace)throw Error('Staff access unavailable')
  if(info.role!==staffRole){
   if(!roles.includes(info.role))throw Error('Check your assigned role')
   location.replace('./desk.html?staff='+info.role);return
  }
  managed=true;role=info.role;activeSpace=info.workspace
  $('privacy').hidden=$('liveTerms').hidden=$('refresh').hidden=$('heading').hidden=false
  $('privacy').querySelector('h2').textContent='Private pilot'
  $('availability').textContent='Signed in · '+role
  $('liveTerms').querySelector('p').textContent='Non-sensitive observations only. Pilot accounts have assigned permissions.'
  $('liveTerms').querySelectorAll('p')[1].textContent='Audio cleanup starts after 24 hours. Sign-in lasts one hour. Sign-out leaves shared pilot records in place. Do not submit personal information.'
  $('typed').hidden=role!=='worker'
  $('staffStatus').textContent=''
 }
 if(liveMode){
  if(navigator.onLine){
   let r
   try{r=await api()}catch(error){
    const last=localStorage.getItem('kv-last-live')
    if(!(error instanceof TypeError)||!last||!/^[a-f0-9]{24}$/.test(last))throw error
    r={workspace:last,live:true}
    restoredOffline=true
   }
   if(!r.live||!r.workspace)throw Error('Live Sandbox unavailable')
   activeSpace=r.workspace
   const old=localStorage.getItem('kv-last-live')
   if(old&&old!==activeSpace&&/^[a-f0-9]{24}$/.test(old)){
    if(!confirm('The previous session expired or changed. Move unsent drafts from this browser into the new private workspace?'))throw Error('Previous drafts retained. New workspace closed.')
    await moveDrafts('kv-live-'+old,'kv-live-'+activeSpace)
   }
   localStorage.setItem('kv-last-live',activeSpace)
  }else activeSpace=localStorage.getItem('kv-last-live')
  if(!activeSpace)throw Error('Connect once to set up offline recording')
 }
if(liveMode){
 $('availability').textContent=navigator.onLine&&!restoredOffline?'Workspace connected. Review the terms before recording.':'Offline · drafts stay on this device.'
 $('liveTerms').hidden=$('refresh').hidden=false
}
const openDB=indexedDB.open(staffMode?'kv-staff-'+activeSpace:liveMode?'kv-live-'+activeSpace:localDemo?'kv-rehearsal':'field',1)
openDB.onupgradeneeded=()=>openDB.result.createObjectStore('drafts',{keyPath:'id'})
openDB.onsuccess=async()=>{db=openDB.result;db.onversionchange=()=>db.close();await outbox();render();refresh().catch(()=>say('Server unavailable · capture locally'))}
openDB.onerror=()=>say('Storage unavailable. Enable IndexedDB.')
}
boot().catch(e=>{
 if(staffMode)$('staffStatus').textContent=e.message
 else if(liveMode)$('availability').textContent=e.message
 else say(e.message)
})

