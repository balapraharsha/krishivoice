function matchesAttention(c,filter,now){
 if(!filter)return true
 if(filter==='late')return c.state!=='resolved'&&Number.isFinite(c.due)&&c.due>0&&c.due<now
 return {assign:'confirmed',inspect:'assigned',close:'acknowledged'}[filter]===c.state
}
function nearby(a,b){
 const r=Math.PI/180
 return 12742*Math.asin(Math.sqrt(Math.sin((a.lat-b.lat)*r/2)**2+Math.cos(a.lat*r)*Math.cos(b.lat*r)*Math.sin((a.lon-b.lon)*r/2)**2))
}
function eligible(points,q){
 return points.filter(p=>p.accuracy<=100&&p.accuracy>0&&Number.isFinite(p.lat)&&Number.isFinite(p.lon)&&p.farm&&p.crop&&p.symptoms&&p.observed>=q.from&&p.observed<=q.to&&
 (!q.zone||q.zone===zoneOf(p))&&['crop','symptoms','farm','status'].every(k=>!q[k]||p[k].toLowerCase().includes(q[k].toLowerCase())))
}
function neighborhood(points,p,km,hours){
 const norm=globalThis.KVPolicy?.canonical||((v)=>v.toLowerCase())
 if(p.forwarded)return []
 return points.filter(t=>!t.forwarded&&norm(t.crop)===norm(p.crop)&&norm(t.symptoms)===norm(p.symptoms)&&Math.abs(t.observed-p.observed)<=hours*3600&&nearby(t,p)<=km)
}
function zoneOf(point){return !Number.isFinite(point?.lat)?'Unknown':point.lat>=20?'North':'South'}
function compareQueue(a,b,now){
 const p=c=>c.review?.probabilities?.clarify??0
 return rankCase(b,now).score-rankCase(a,now).score||
    (a.due||Infinity)-(b.due||Infinity)||p(b)-p(a)
}
function rankCase(c,now){
 const late=c.due&&c.due<now&&c.state!=='resolved'
 const severe=/high|severe|urgent|गंभीर|తీవ్ర/i.test(c.facts?.severity||'')
 const score=(late?4:0)+(severe?2:0)+(c.helpRequested?1:0)
 const reason=[late?'Overdue':null,severe?'High reported severity':null,c.helpRequested?'Escalation requested':null].filter(Boolean).join(' · ')||'Standard follow-up'
 return {score,reason}
}
function territory(){
 const now=Math.floor(Date.now()/1000)
 const demo=['A','B','C','A','D'].map((farm,i)=>({farm,id:'Scenario '+(i+1),lat:16.31+[0,.006,-.004,.001,.009][i],lon:80.43+i*.003,observed:now-i*7200,synced:now,accuracy:40,status:i===1?'verified':'reported',crop:i===4?'Cotton':'Rice',symptoms:'Yellow leaves'}))
 const points=rows.filter(c=>c.geo&&c.facts&&c.state!=='clarify').map(c=>({...c.geo,forwarded:KVPolicy.forwarded(c),id:c.id,crop:c.facts.crop,symptoms:c.facts.symptoms,priority:rankCase(c,now).reason,pending:c.state==='assigned',status:({verify:'verified',reject:'rejected',uncertain:'inconclusive'})[c.finding]||'reported'}))
 const form=$('filters'),q=Object.fromEntries(new FormData(form))
 const raw=q.source==='demo'?demo:points
 q.from=Date.parse(q.from)/1000||0;q.to=Date.parse(q.to)/1000+86399||Infinity
 const list=eligible(raw,q),km=Number(q.radius),hours=Number(q.hours)
 if(!Number.isFinite(km)||!Number.isFinite(hours)||km<=0||hours<=0||q.from>q.to){$('map').textContent='Check the dates and enter positive distance and time limits.';return}
 const min=k=>Math.min(...list.map(t=>t[k])),max=k=>Math.max(...list.map(t=>t[k]))
 const x= (min('lon')+max('lon'))/2,y=(min('lat')+max('lat'))/2
 const cos=Math.cos(y*Math.PI/180),span=Math.max(.02,(max('lon')-min('lon'))*cos,(max('lat')-min('lat'))*1.7)
 const stamp=s=>new Date(s*1000).toISOString().slice(0,16).replace('T',' ')
 $('map').innerHTML='<p>'+list.length+' of '+raw.length+' located reports · '+(q.source==='demo'?0:rows.filter(r=>!r.geo).length)+' without coordinates · ≤100 m uncertainty · UTC · North ↑</p>'+
 (list.length?'<div class="plot" aria-label="Local grid. Select a marker for evidence.">'+list.map((p,i)=>'<a aria-label="Report '+(i+1)+'" href="#marker'+i+'" style="left:'+(50+(p.lon-x)*cos*84/span)+'%;top:'+(50-(p.lat-y)*140/span)+'%">'+(i+1)+'</a>').join('')+'</div><small>Local grid · inspection leads only · '+(111*span/.84).toFixed(1)+' km across · synthetic locations</small>':'No comparable reports.')+
 list.map((p,i)=>{
 const group=neighborhood(list.filter(t=>t.status!=='rejected'),p,km,hours)
 const count=new Set(group.map(t=>t.farm.toUpperCase())).size
 return '<p tabindex="-1" id="marker'+i+'"><b>'+(i+1)+' / '+esc('Reported · '+p.crop+' · '+p.symptoms+' · '+(p.status==='verified'?'observation reviewed':p.status))+'</b><br>'+esc(p.farm)+' · '+zoneOf(p)+' · uncertainty ±'+p.accuracy+' m · '+esc(p.priority||'Scenario')+(p.pending?' · Inspection pending':'')+' · '+Math.max(0,Math.floor((now-p.observed)/3600))+' h old · Observed '+stamp(p.observed)+' · Synced '+stamp(p.synced)+'<br>'+
 (p.forwarded?'Forwarded report · excluded from farm count':p.status==='rejected'?'Excluded after review':count+' independent farms ('+new Set(group.filter(t=>t.status==='verified').map(t=>t.farm)).size+' observation reviews) within '+km+' km and ±'+hours+' h · '+(count>=3?'Candidate cluster · inspect nearby farms':'Monitor for other reports')+' · Members '+group.map(t=>esc(t.id.slice(0,10))).join(', '))+' · '+(q.source==='demo'?p.id:'<a href="#'+p.id+'">View case</a>')+'</p>'
 }).join('')
}
function download(data,name){
 const a=document.createElement('a')
 a.href=URL.createObjectURL(new Blob([data],{type:'text/plain;charset=utf-8'}));a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)
}
function inspections(c){
 const writable=role==='worker'&&['received','clarify','confirmed','assigned'].includes(c.state)
 const entries=(c.inspections||[]).map(d=>{
  const edit=writable&&!d.reviewed
  return `<details data-digest="${d.digest}" ${edit?'open':''}><summary>${d.reviewed?'Reviewed inspection':'Inspection draft'} · ${new Date(d.at*1000).toLocaleTimeString()}</summary><p>Original Dictate output</p><blockquote>${esc(d.original)}</blockquote><p>Raw transcript · ${esc(d.transcript||'Unavailable')}</p>${edit?
  '<label>Review inspection note<textarea class="note" maxlength="2000">'+esc(d.draft)+'</textarea></label><div class="grid">'+['crop','part','time'].map(k=>'<label>Inspection '+k+'<input data-note="'+k+'" maxlength="100" value="'+esc(d[k]??c.facts?.[k]??'')+'"></label>').join('')+'</div><button data-tool="save">Save draft</button> <button data-tool="confirm">Attach reviewed note</button>':
  '<p>'+esc([d.crop,d.part,d.time].filter(Boolean).join(' · '))+'</p><pre>'+esc(d.draft)+'</pre>'}</details>`
 }).join('')
 return entries+(writable?`<details><summary>Field inspection · Dictate</summary><p>${liveMode?'Use consented, non-sensitive notes only.':'Use invented inspection notes only.'} Record a clip or select audio in ${c.lang}. Up to four 30-second clips. Send each clip to Sarvam separately. Save form edits first.</p><button data-tool="mic">Record inspection</button><label>Inspection recording<input class="clip" type="file" accept="audio/*"></label><audio class="listen" controls></audio><button data-tool="dictate">Process with Dictate</button></details>`:'')
}
async function extension(b,box,id,tool){
 const panel=b.closest('details')
 if(tool==='mic'){
  if(panel.mic?.state==='recording'){panel.mic.stop();return}
  const stream=await navigator.mediaDevices.getUserMedia({audio:true})
  const parts=[]
  try{
   const m=panel.mic=new MediaRecorder(stream)
   m.ondataavailable=e=>parts.push(e.data)
   m.onstop=()=>{stream.getTracks().forEach(t=>t.stop());panel.clip=new Blob(parts);panel.querySelector('.clip').value='';panel.querySelector('.listen').src=URL.createObjectURL(panel.clip);b.textContent='Record inspection'}
   m.start();b.textContent='Stop inspection';setTimeout(()=>{if(m.state==='recording')m.stop()},29000)
  }catch(e){stream.getTracks().forEach(t=>t.stop());throw e}
  return
 }
 if(tool==='dictate'){
  const file=panel.querySelector('.clip').files[0]||panel.clip
  if(!file||!file.type.startsWith('audio/')||file.size>4000000||panel.mic?.state==='recording')throw Error('Stop or choose a clip first · 4 MB max')
  say('Processing inspection…')
  await api({id,action:tool,audio:await wav(file)})
 }else if(tool==='parsePage'||tool==='resumePage'){
  let image
  if(tool==='parsePage'){
   const file=panel.querySelector('.page').files[0]
   if(!file||file.size>220000)throw Error(consentMode?'Choose one PNG up to 220 KB':'Select the downloaded sample PNG')
   image=btoa(Array.from(new Uint8Array(await file.arrayBuffer()),v=>String.fromCharCode(v)).join(''))
  }
  for(let n=0;n<6;n++){
   say(consentMode?'Reading your inspection page…':'Reading synthetic inspection page…')
   const result=await api({id,action:n?'resumePage':tool,image:n?undefined:image})
   if(!result.pending){review(box,result,!consentMode);say('Live Document AI result · verify the fields');return}
   await new Promise(ok=>setTimeout(ok,3000))
  }
  say('Still processing. Resume to check without submitting again.');return
 }else{
  const data=Object.fromEntries([...panel.querySelectorAll('[data-note]')].map(i=>[i.dataset.note,i.value]))
  await api({id,action:'inspection',mode:tool,digest:panel.dataset.digest,note:panel.querySelector('.note').value,...data})
 }
 await refresh();say(tool==='confirm'?'Inspection attached':'Inspection saved')
}
function handoffs(c){
 const script=c.script,rec=c.recommendation
 if(consentMode||!['supervisor','expert'].includes(role))return ''
 const button=(tool,title)=>'<button data-tool="'+tool+'">'+title+'</button> '
 return '<details><summary>Communication studio · manual handoff</summary><p>Prepare a script for operator processing. <a href="lab.html#studio">Play the approved Hindi and Telugu example</a>. No automatic distribution.</p>'+
 (role==='supervisor'?'<label>Purpose<select class="topic"><option value="report">Report an observation</option><option value="visit">Prepare for inspection</option></select></label> <label>Intended language<select class="target">'+options+'</select></label> '+button('prepareContent','Prepare script'):'')+
 (script?'<blockquote>'+esc(script.text)+' · '+esc(script.target)+'</blockquote>'+(script.approved?button('exportScript','Export approved script'):role==='expert'?button('approveContent','Approve original script'):'Awaiting expert review'):'')+'</details>'+
 (role==='supervisor'&&c.sample?'<details><summary>Operations · external review</summary><p>Manual export for Cowork or human review. The queue excludes narratives and uses an approximate north/south split at 20° N. <a href="lab.html#operations">Daily operations sample</a>. No Cowork connector. Reference '+c.id+'</p>'+button('packet','Export synthetic queue')+
 '<label>Returned case ID<input class="reference" maxlength="36"></label><label>Suggested next step<select class="task"><option>check context</option><option>review evidence</option><option>follow up</option></select></label> '+button('recommend','Stage recommendation')+
 (rec?'<blockquote>'+esc(rec.task+' · '+rec.status+' · '+(rec.reason||'Review the supplied case evidence'))+'</blockquote>'+(rec.status==='pending'?button('accept','Accept recommendation')+button('dismiss','Dismiss recommendation'):''):'')+'</details>':'')
}
async function handoff(tool,p,c){
 if(tool==='exportScript'&&c.script?.approved)return download(JSON.stringify(c.script,null,2),'reviewed-script.json')
 if(tool==='packet')return download(JSON.stringify(rows.filter(t=>t.sample).map(t=>({reference:t.id,state:t.state,territory:t.geo?(t.geo.lat>=20?'North':'South'):'Unknown',overdue:!!t.due&&t.state!=='resolved'&&t.due<Date.now()/1000})),null,2),'operations.json')
 const params=tool==='prepareContent'?{target:p.querySelector('.target').value,topic:p.querySelector('.topic').value}:tool==='approveContent'?{topic:c.script.topic,target:c.script.target}:tool==='recommend'?{reference:p.querySelector('.reference').value.trim(),task:p.querySelector('.task').value}:{choice:tool,task:c.recommendation.task}
 await api({id:c.id,action:params.choice?'reviewRecommendation':tool,...params})
 await refresh();say('Recorded · open the panel to review')
}
function caseTools(c){
 const p=c.plan,s=c.state
 const btn=(k,t)=>'<button data-action="'+k+'">'+t+'</button> '
 return (enhanced?workflowTools(c):'')+inspections(c)+handoffs(c)+(c.due?'<p>'+esc(c.owner||'Unassigned')+' · '+(s==='resolved'?'Closed':Date.now()>c.due*1000?'Overdue':'Due')+' · '+new Date(c.due*1000).toLocaleString()+'</p>':'')+
 (role==='supervisor'&&s==='confirmed'?'<details '+(p?'open':'')+'><summary>Plan inspection · 105B</summary>Review the selected worker before execution. '+(!p?btn('brief','Request focus'):esc(p.focus==='context'?'Check missing context before visiting':'Inspect reported symptoms')+' · '+p.status+' '+(p.status==='pending'?btn('acceptPlan','Accept plan')+btn('dismissPlan','Dismiss plan'):p.status==='accepted'?btn('executePlan','Execute assignment'):''))+'</details>':'')+
 (role==='supervisor'&&s==='assigned'?btn('reassign','Reassign worker'):'')+
 (c.documents||[]).map(d=>'<details><summary>Inspection · page 1 · '+esc(d.crop)+'</summary>'+soilSummary(d.soil)+esc(d.symptoms+' · '+d.location)+'<pre>'+esc(d.text)+'</pre></details>').join('')+
 (role==='worker'&&['received','clarify','confirmed'].includes(s)?consentMode?'<details><summary>Inspection document</summary><p>Inspection or soil sample sheet · one non-sensitive English PNG, up to 220 KB and 2400 pixels per side. Strip metadata. Review OCR before attaching.</p><label>Inspection PNG<input type="file" class="page" accept="image/png"></label><button data-tool="parsePage">Run Document AI</button> <button data-tool="resumePage">Resume page</button><div class="review"></div></details>':`<details><summary>Inspection document</summary><p>Attach reviewed evidence only if it belongs to this case. The saved synthetic example describes cotton.</p><p><a href="./inspection.png" download>Download synthetic form</a> · This is the only page accepted by live OCR in this public demo.</p><label>Upload sample PNG<input type="file" class="page" accept="image/png"></label><button data-tool="parsePage">Run Document AI</button> <button data-tool="resumePage">Resume page</button> <button data-tool="fixture">Load saved OCR</button><label>Or import operator JSON<input type="file" accept=".json" class="import"></label><div class="review"></div></details>
 <details><summary>Locate observation</summary><form class="geo grid">`+['farm','lat','lon','accuracy','observed'].map((k,i)=>'<label>'+['Synthetic farm ID','Latitude','Longitude','Accuracy (m)','Observed locally'][i]+'<input required name="'+k+'" type="'+(i===4?'datetime-local':i?'number':'text')+'" step="any"></label>').join('')+'<button type="button" data-tool="locate">Save location</button></form></details>':'')+
 '<p><button class="secondary" data-tool="json">JSON</button> <button class="secondary" data-tool="csv">CSV</button> <button class="secondary" data-tool="print">Print summary</button></p>'
}
function soilSummary(soil){
 if(!soil)return ''
 return '<p>Soil sample · reported values only</p><ul>'+[soil.ph?.quote||'Check soil pH',soil.date?.quote||'Check sample date'].map(s=>'<li data-original>'+esc(s)+'</li>').join('')+'</ul>'
}
function review(box,d,fixture){
 if(typeof d.text!=='string'||d.text.length>3000||d.page!==1||!(/^[a-f0-9]{64}$/).test(d.sha256))throw Error('Invalid page')
 box._page=d
 box.querySelector('.review').innerHTML=(fixture?'<img width="100%" src="inspection.png" alt="Synthetic cotton inspection form">':'')+'Page 1 · Inspection evidence · Verify all missing values<pre>'+esc(d.text)+'</pre>'+soilSummary(d.soil)+(d.soil?'<label><input type="checkbox" data-soil> I checked these entries against the original soil sheet. Missing values remain unknown.</label>':'')+['Crop','Symptoms','Location'].map(k=>{
 const v=d.text.split('\n').find(line=>line.startsWith(k+':'))?.slice(k.length+1).trim()
 return '<label>'+k+(v?'':' · unknown')+'<input data-doc="'+k.toLowerCase()+'" maxlength="120" value="'+esc(v)+'"></label>'
 }).join('')+'<button data-tool="attach">Confirm and attach</button>'
}
async function operate(b){
 const box=b.closest('article'),id=box.id,c=rows.find(t=>t.id===id),tool=b.dataset.tool
 if(['mic','dictate','save','confirm','parsePage','resumePage'].includes(tool))return extension(b,box,id,tool)
 if(['exportScript','packet','prepareContent','approveContent','recommend','accept','dismiss'].includes(tool))return handoff(tool,b.closest('details'),c)
 if(tool==='fixture')return review(box,await (await fetch('./inspection.json')).json(),true)
 if(tool==='print'){
  box.classList.add('printing')
  try{window.print()}finally{box.classList.remove('printing')}
  return
 }
 if(tool==='json')return download(JSON.stringify(c,null,2),id+'.json')
 if(tool==='csv'){
  const data={id,state:c.state==='verified'?'observation-reviewed':c.state,...Object.fromEntries(Object.entries(c.facts||c.evidence).map(([k,v])=>['reported_'+k,v]))}
  const quote=v=>'"'+String(v??'').replace(/^([\s]*[=+@-])/,"'$1").replaceAll('"','""')+'"'
  return download('\uFEFF'+Object.keys(data).join(',')+'\r\n'+Object.values(data).map(quote).join(','),id+'.csv')
 }
 if(tool==='locate'){
  const f=b.closest('form')
  if(!f.reportValidity())return
  if(box.querySelector('input[name=crop]')&&!confirm('Saving location refreshes the draft and discards unsaved field edits. Continue?'))return
  const v=Object.fromEntries(new FormData(f))
  await api({action:tool,id,farm:v.farm,lat:+v.lat,lon:+v.lon,accuracy:+v.accuracy,observed:Date.parse(v.observed)/1000})
 }else{
  if(box.querySelector('input[name=crop]')&&!confirm('Attaching evidence refreshes the draft and discards unsaved field edits. Continue?'))return
  const d=Object.fromEntries([...box.querySelectorAll('[data-doc]')].map(i=>[i.dataset.doc,i.value]))
  await api({id,action:'attach',document:{...d,soilReviewed:box.querySelector('[data-soil]')?.checked,sha256:box._page.sha256,text:box._page.text}})
 }
 await refresh();say('Saved')
}

let workforce=[],visits=[],sla=24,enhanced=false
function dispatchPanel(){
 const jump=id=>'<a href="#'+id+'">'+id.slice(0,8)+'</a>'
 return '<h3>Visit sequence</h3><p>Assigned inspections only. Priority, then due hour, then nearest next stop. Distances are straight lines between reports.</p>'+visits.map((r,i)=>{
  const w=workforce.find(x=>x.id===r.worker)
  const plan=rows.find(x=>x.id===r.stops[0]?.id)?.visitPlan
  const accepted=plan&&plan.worker===r.worker&&JSON.stringify(plan.stops)===JSON.stringify(r.stops)&&JSON.stringify(plan.excluded)===JSON.stringify(r.excluded)
  return '<details><summary>'+esc(r.worker)+' · '+(w.available?'Available':'Unavailable')+' · '+esc(w.zones.join(', '))+' · '+(r.stops.length+r.excluded.length)+' assigned</summary><ol>'+
   r.stops.map(s=>'<li>'+jump(s.id)+' · '+s.priority+' points · '+new Date(s.due*1000).toLocaleString()+(s.km===null?'':' · '+s.km+' km')+'</li>').join('')+'</ol>'+
   (r.excluded.length?'<p>Check availability, territory or location precision before routing '+r.excluded.map(jump).join(', ')+'</p>':'')+
   (!r.stops.length?'':accepted?'Reviewed order':'<button data-route="'+i+'">Approve visit order</button>')+'</details>'
 }).join('')
}
function workflowTools(c){
 const opts=KVPolicy.choices(workforce,rows,c).filter(w=>w.id!==c.owner)
 let html=''
 if(c.lineage)html+='<details><summary>Field revisions</summary><pre>'+esc(JSON.stringify(c.lineage,null,2))+'</pre></details>'
 if(c.state==='assigned'&&role==='expert')html+='<details><summary>Fields checked individually</summary>'+fields.filter(k=>c.facts[k]).map(k=>'<label><input type="checkbox" data-checked="'+k+'">'+esc(k+' · '+c.facts[k])+'</label>').join('<br>')+'</details>'
 if(c.translations?.length)html+='<details><summary>Translation history</summary>'+c.translations.map(t=>'<p>'+esc(t.from+' → '+t.target+' · '+t.purpose+' · v'+(t.version||0))+'<br>'+esc(t.original)+'<br>'+esc(t.text)+'</p>').join('')+'</details>'
 if(role==='worker'&&c.owner)html+='<p>Inspection owner · '+esc(c.owner)+' · '+(c.inspections?.some(x=>x.reviewed)?'Reviewed note attached':'Check inspection history')+'</p>'
 if(role!=='supervisor')return html
 if(['confirmed','assigned'].includes(c.state))html+=opts.length?'<label>Worker · least busy first<select data-owner>'+opts.map(w=>'<option value="'+esc(w.id)+'">'+esc(w.id)+' · '+w.load+' assigned</option>').join('')+'</select></label>':'<p>No other eligible worker. Check availability and territory.</p>'
 if(c.escalations?.length&&c.state!=='resolved'&&c.due<=Date.now()/1000)html+='<p class="warn">Overdue · contact the owner. '+(opts.length?'Consider '+esc(opts[0].id):'Review manually')+'</p>'
 const group=KVPolicy.cohort(rows,c)
 if(new Set(group.map(m=>m.geo.farm.toUpperCase())).size>=3)html+='<details><summary>Review inspection lead · fixed 2 km / ±72 h</summary>'+group.map(m=>'<p><a href="#'+m.id+'">'+m.id.slice(0,8)+'</a> · '+esc(m.finding||'unverified')+'</p>').join('')+
 '<label>Lead decision<select data-decision><option value="inspect">Recommend inspection</option><option value="reject">Reject candidate</option><option value="inconclusive">Inconclusive</option></select></label><label>Reason<input data-reason maxlength="240"></label><button data-action="clusterDecision">Save lead review</button></details>'
 if(c.clusterReviews?.length)html+='<details><summary>Inspection lead history</summary><pre>'+esc(JSON.stringify(c.clusterReviews,null,2))+'</pre></details>'
 return html
}
async function recordReceipt(box){
 if(!confirm(liveMode?'Record a four-second acknowledgement? Confirm after replay.':'Record a four-second synthetic acknowledgement? Replay it before confirming. Only a fingerprint and duration are retained.'))return
 const mic=await navigator.mediaDevices.getUserMedia({audio:true})
 try{
  const recorder=new MediaRecorder(mic),parts=[]
  recorder.ondataavailable=e=>parts.push(e.data)
  say('Recording acknowledgement · speak now')
  await new Promise((ok,fail)=>{
   recorder.onstop=ok;recorder.onerror=fail;recorder.start()
   setTimeout(()=>{if(recorder.state==='recording')recorder.stop()},4000)
  })
  const audio=await wav(new Blob(parts))
  const preview=new Audio('data:audio/wav;base64,'+audio)
  preview.controls=true
  const send=document.createElement('button')
  send.disabled=true;send.dataset.action='voiceAck';send.textContent='Confirm my recorded acknowledgement'
  preview.onended=()=>{send.disabled=false}
  box._receipt=audio
  box.querySelector('[data-preview]').replaceChildren(preview,send)
  say('Listen to your recording before confirming.')
 }finally{mic.getTracks().forEach(t=>t.stop())}
}
