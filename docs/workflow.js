const $=id=>document.getElementById(id)
const names=[['Saaras v4',5,'Speech recognition'],['Sarvam 105B',7,'Quoted observation fields'],['Mayura v1',18,'English review translation'],['Bulbul v3',19,'Approved regional speech'],['Document AI',0,'Inspection page · manual desk'],['Prism',0,'Advisory review · manual desk'],['Dictate',0,'Inspection notes · manual desk'],['Token Factory',0,'Operator evaluation'],['Voice Agents',0,'External simulator'],['Content Studio',0,'External dubbing'],['Cowork',0,'Manual export and review']]
let native=false,id,r,clipKind,blob,recording,busy=false,stop=false,online=false,config,bufferURL
const message=t=>$('error').textContent=t
const put=(parent,tag,text)=>{const el=document.createElement(tag);el.textContent=text;parent.append(el);return el}
let slot=Number(new URLSearchParams(location.search).get('slot')||0)
const api=(op,data)=>workflowRequest(op,data,id,slot)
function details(parent,title,status,body){
 const el=put(parent,'details',''),summary=put(el,'summary',title)
 put(summary,'span',status).className=status
 put(el,'pre',body)
}
function products(){
 $('products').replaceChildren();$('optional').replaceChildren()
 for(const [name,n,why] of names){
  const e=r?.events[n-1],a=n===7&&!e?.calls?.length?r?.events[4]:e
  const path={5:'speech-to-text',7:'v2/chat/completions',18:'translate',19:'text-to-speech'}[n]
  const receipt=r?.events.flatMap(event=>event.calls||[]).flatMap(call=>call.provider||[]).findLast(item=>item.endpoint===path)||r?.providerReceipts?.find(item=>item.endpoint===path)
  const state=!n||e?.status==='Skipped'||!r&&($('mode').value==='synthetic'||n===5&&$('kind').value==='text')?'Not required for this run':e?.status||'Awaiting execution'
  const worker=a?.calls?.filter(c=>['sync','text','translate','voice'].includes(c.action))||[]
  details($(n?'products':'optional'),name,state,[why,...worker.map(c=>'Worker HTTP '+c.http+' · '+c.ms+' ms'),receipt?(receipt.status?'Sarvam HTTP '+receipt.status:'No provider response · '+(receipt.transport||'transport failure'))+' · '+receipt.elapsedMs+' ms · ₹'+(receipt.reservedMilli/1000).toFixed(3)+' reserved'+(receipt.tokens?' · '+receipt.tokens.input+' input / '+receipt.tokens.output+' output tokens':''):worker.length?'Provider metadata unavailable':'',e?.output].filter(Boolean).join('\n'))
 }
}
let timer
const phases=[[1,'Intake'],[5,'Transcription and extraction'],[9,'Evidence and confirmation'],[13,'Inspection and approval'],[18,'Translation and speech'],[21,'Acknowledgement and closure']]
function timeline(events,step,done,failure){
 const open=new Set(Array.from($('timeline').querySelectorAll('details[open]'),x=>x.dataset.key))
 $('timeline').replaceChildren()
 let group
 for(const e of events){
  const phase=phases.findIndex(([n])=>n===e.number)
  if(phase!==-1){
   const chunk=events.slice(e.number-1,(phases[phase+1]?.[0]||26)-1)
   group=put($('timeline'),'details','')
   group.dataset.key='phase'+phase
   const current=chunk.find(x=>x.number===step)
   group.open=!done&&(open.has(group.dataset.key)||!!current)
   const title=put(group,'summary',phases[phase][1])
   const finished=chunk.filter(x=>['Completed','Simulated','Skipped'].includes(x.status)).length
   put(title,'span',finished===chunk.length?finished+' / '+chunk.length:current?.status||chunk[0].status)
  }
  details(group,String(e.number).padStart(2,'0')+'  '+e.name,e.status==='Skipped'?'Not required for this run':e.status,[e.type,e.output,e.ms!=null?e.ms+' ms · '+new Date(e.start).toISOString()+' · retries '+e.retries:'',...(e.calls||[]).map(c=>c.action+' · Worker HTTP '+c.http+' · '+c.ms+' ms')].filter(Boolean).join('\n'))
  group.lastChild.dataset.key=String(e.number)
  group.lastChild.open=!done&&(open.has(String(e.number))||failure&&e.number===step)
 }
}
const archivedLabel='Archived synthetic recording of the report. Not generated in this run.'
const archivedReport=document.createElement('section')
const archivedPlayer=document.createElement('audio')
archivedReport.hidden=true
archivedPlayer.controls=true
archivedPlayer.preload='none'
archivedPlayer.setAttribute('aria-label',archivedLabel)
put(archivedReport,'p',archivedLabel)
archivedReport.append(archivedPlayer)
$('outcome').after(archivedReport)
function render(data){
 r=data;id=r.id
 const done=r.state==='Completed',wait=r.state==='Awaiting human approval'
 const clip=done&&r.mode==='synthetic'&&r.kind==='demo'&&r.lang!=='en-IN'&&Object.hasOwn(KV,r.lang)
 archivedReport.hidden=!clip
 if(clip){
  const src='/proof/'+r.lang+'.wav'
  if(archivedPlayer.getAttribute('src')!==src)archivedPlayer.src=src
 }else if(archivedPlayer.hasAttribute('src')){
  archivedPlayer.pause()
  archivedPlayer.removeAttribute('src')
  archivedPlayer.load()
 }
 if(r.mode==='live'&&Number.isFinite(r.remainingMilli))showAllowance(r.remainingMilli)
 $('config').disabled=true;$('run').hidden=true;$('reset').hidden=false
 const failure=r.state==='Failed'
 const limited=failure&&r.events[r.step-1]?.status==='Rate limited'
 $('cancel').hidden=!['Running','Awaiting input','Awaiting human approval'].includes(r.state)
 $('demo').hidden=!failure||recording?.state==='recording'
 clearTimeout(timer)
 $('retry').disabled=true
 function retryClock(){
  const left=Math.ceil((r.retryAt-Date.now())/1000)
  $('retry').disabled=left>0
  $('retry').textContent=left>0?'Retry in '+left+' s':'Retry stage'
  if(left>0)timer=setTimeout(retryClock,1000)
 }
 if(failure&&Number.isFinite(r.retryAt))retryClock()
 $('again').hidden=(!done&&r.state!=='Cancelled')||r.kind!=='demo'
 $('retry').hidden=r.state!=='Failed'||r.attempt>=2||!Number.isFinite(r.retryAt)
 $('clarify').hidden=r.state!=='Awaiting input'
 $('status').textContent=done?(r.mode==='live'?'Live API Demonstration Completed — Human Actions Simulated':'Synthetic demonstration completed'):wait?'Paused · verified staff access is unavailable':limited?'Rate limited':r.state
 $('id').textContent='Run '+r.id+' · '+(r.storage||'Session checkpoint')
 $('quoteSource').textContent=r.source||''
 const count=s=>r.events.filter(e=>e.status===s).length
 if(done&&r.mode==='manual')$('status').textContent='Manual review'
 $('bar').value=count('Completed')+count('Skipped')+count('Simulated')
 $('stats').replaceChildren()
 for(const [k,v] of Object.entries({Stages:25,Completed:count('Completed'),'Case':r.caseState||(failure?'Not confirmed':r.state==='Cancelled'?'Cancelled':'Awaiting creation'),[r.providerReceipts?.length?'Sarvam receipts':'Live API steps']:r.providerReceipts?.length||r.events.filter(e=>e.type==='Live external API').length,Simulated:count('Simulated'),Failed:count('Failed')+count('Rate limited'),Duration:(r.duration/1000).toFixed(1)+' s',[r.tokenEstimate!=null?'Estimated cost':'Est. excl. 105B']:'₹'+(r.estimate+(r.tokenEstimate||0)).toFixed(3)})){
  put(put($('stats'),'div',k),'b',v)
 }
 timeline(r.events,r.step,done,failure)
 if(r.source){
  $('report').hidden=false
  if(done)$('outcome').after($('report'))
  const table=$('caseTable')
  table.replaceChildren()
  for(const [label,value] of Object.entries({
   'Case':r.caseState,'Transcript':r.source,'Crop':r.evidence?.crop,'Symptoms':r.evidence?.symptoms,
   'Review flags':r.flags?.join(' · '),'Approved update':r.update,
   'Reference only':r.translation,'Translation warnings':r.translationWarnings?.join(' · ')
  })){
   if(!value)continue
   const tr=put(table,'tr','')
   put(tr,'th',label).scope='row'
   const cell=put(tr,'td',value)
   if(!['Case','Translation warnings','Review flags'].includes(label)){
    cell.dataset.original=''
    const language=label==='Reference only'?r.referenceLanguage:r.lang
    if(language)cell.lang=language==='od-IN'?'or-IN':language
   }
  }
  $('evidence').textContent=JSON.stringify({case:r.caseId,state:r.caseState,source:r.source,extracted:r.evidence,warnings:r.flags,approved:r.update,referenceLanguage:r.referenceLanguage,reference:r.translation,translationWarnings:r.translationWarnings,events:r.history},null,2)
 }
 if(r.audio){$('speech').src='data:audio/wav;base64,'+r.audio;$('speech').hidden=false;delete r.audio}
 $('downloads').hidden=!done
 $('outcome').hidden=!done
 if(done){
  $('summary').textContent='Case '+r.caseState+' · '+(r.duration/1000).toFixed(1)+' seconds'
  $('update').textContent=r.update||'Receipt unavailable'
  $('update').lang=r.outputLanguage||r.lang
  $('audioNote').textContent=r.audioHash?r.messageKind==='receipt'?'Receipt only · no crop or symptom readback.':'Bulbul speech · approved original. Acknowledgement was simulated.':'Synthetic demo · no speech requested.'
 }
 if(r.error)message(r.error+(Number.isFinite(r.retryAt)?' · Retry after '+new Date(r.retryAt).toLocaleString():' · Reset or run the no-credit demo.'))
 products()
}
async function loop(data){
 render(data)
 while(r.state==='Running'&&!stop){
  const body={step:r.step}
  if([5,7,8].includes(r.step)){
   if(!config&&r.kind==='demo')config=r.mode==='synthetic'?{}:{audio:await wav(await demo(r.lang))}
   if(!config)throw Error('Original private input unavailable. Reset and submit again.')
   Object.assign(body,{audio:config.audio,text:config.text})
  }
  render(await api('step',body))
 }
 if(stop&&['Running','Awaiting input','Awaiting human approval'].includes(r.state))render(await api('cancel',{}))
 if(r.mode==='live'&&r.state==='Failed'){
  try{showAllowance((await api('config')).remainingMilli)}
  catch{showAllowance(undefined)}
 }
 if(r.state==='Completed'){
  render(await api('report'))
  if(r.audioHash&&$('speech').hidden)render(await api('audio',{}))
  $('outcome').scrollIntoView({block:'start'})
 }
}
async function execute(fn){
 if(busy)return
 busy=true;stop=false;message('');$('resume').hidden=true;$('run').disabled=true
 try{await fn()}catch(e){message(e.message);$('resume').hidden=!id;$('reset').hidden=false}
 finally{busy=false;$('run').disabled=false;$('demo').disabled=false}
}
for(const [code,l] of Object.entries(KV)){
 if(![...$('lang').options].some(o=>o.value===code))$('lang').add(new Option(l.name,code))
}
function controls(){
 const kind=$('kind').value,custom=kind!=='demo',voice=custom&&kind!=='text'
 const synthetic=$('mode').value==='synthetic'
 $('en').disabled=$('en').hidden=!native||(!custom&&!synthetic)
 if($('en').disabled&&$('lang').value==='en-IN')$('lang').value='hi-IN'
 $('benchmarkPanel').hidden=custom||synthetic
 $('detectBox').hidden=!voice
 $('prompt').textContent=synthetic?'Enter crop | symptoms':native?'Enter the full observation for 105B':'Live text requires the Worker upgrade. Choose Synthetic Demo to enter guided fields.'
 $('text').disabled=!synthetic&&!native
 $('selected').textContent=!custom?KV[$('lang').value].source:voice?'Preview your recording before sending. Maximum 30 seconds, 4 MB.':'Review the text before sending.'
 $('expected').textContent=synthetic?'Previous no-credit examples took about 9 seconds.':'Live timing varies with speech length and network conditions.'
 $('consent').checked=false
 $('record').hidden=kind!=='microphone';$('upload').hidden=kind!=='upload';$('typed').hidden=kind!=='text'
 $('terms').hidden=!custom;$('mixedBox').hidden=!voice;$('preview').hidden=custom||$('mode').value==='synthetic'
 if(!custom&&!synthetic)$('preview').src='/proof/'+$('lang').value+'.wav'
 else if(voice&&bufferURL&&clipKind===kind){$('preview').src=bufferURL;$('preview').hidden=false}
 products()
 $('scope').textContent=($('mode').value==='synthetic'?'No provider calls. Synthetic data.':$('mode').value==='manual'?'Real processing stops before staff confirmation. No staff identities are provisioned.':(custom?'Real APIs · your consented input · simulated human actions.':'Real APIs · authorized synthetic recording · simulated human actions.'))+' No real field intervention.'
}
function show(file){
 if(bufferURL)URL.revokeObjectURL(bufferURL)
 blob=file;clipKind=$('kind').value;bufferURL=URL.createObjectURL(file);$('preview').src=bufferURL;$('preview').hidden=false
}
$('upload').onchange=()=>{if($('upload').files[0])show($('upload').files[0])}
$('record').onclick=async()=>{
 if(recording?.state==='recording')return recording.stop()
 if(!$('consent').checked)return message('Confirm recording permission first.')
 try{
  const stream=await navigator.mediaDevices.getUserMedia({audio:true})
  if(!window.MediaRecorder){stream.getTracks().forEach(t=>t.stop());throw Error('Unsupported recorder')}
  const rec=recording=new MediaRecorder(stream),chunks=[]
  rec.ondataavailable=e=>chunks.push(e.data)
  rec.onstop=()=>{$('demo').disabled=false;$('kind').disabled=false;stream.getTracks().forEach(t=>t.stop());show(new Blob(chunks,{type:rec.mimeType}));$('record').textContent='Record again';$('run').disabled=false}
  rec.start();$('demo').disabled=true;$('kind').disabled=true;$('record').textContent='Stop recording';$('run').disabled=true
  setTimeout(()=>{if(rec.state==='recording')rec.stop()},29000)
 }catch{message('Microphone unavailable. Upload a clip instead.')}
}
for(const k of ['lang','kind','mode'])$(k).onchange=controls
async function begin(){
 const mode=$('mode').value,lang=$('lang').value,kind=$('kind').value
 if(kind!=='demo'&&!$('consent').checked)throw Error('Confirm permission first.')
 if(mode==='synthetic'&&!['demo','text'].includes(kind))throw Error('Synthetic mode accepts the built-in case or typed fields. Select Live for audio.')
 if(!online&&mode!=='synthetic')throw Error('Shared live quota unavailable. Select Synthetic Demo explicitly.')
 if(!native&&mode!=='synthetic'&&kind==='text')throw Error('Typed input requires Synthetic Demo on this Worker.')
 const audio=mode==='synthetic'||kind==='text'?undefined:await wav(kind==='demo'?await demo(lang):kind==='microphone'?(clipKind===kind?blob:null):$('upload').files[0])
 config={mode,lang,kind,audio,benchmark:!$('benchmarkPanel').hidden&&$('benchmark').checked,permission:kind==='demo'?undefined:'non-sensitive-v1',english:!$('detectBox').hidden&&$('detect').checked,text:kind==='text'?$('text').value:undefined,key:crypto.randomUUID(),mixed:!$('mixedBox').hidden&&$('mixed').checked,consent:true}
 await loop(await api('run',config))
}
$('demo').onclick=()=>execute(async()=>{
 if(id){
  if(!confirm('Delete the failed run and its private case to start the no-credit demo?'))return
  await api('reset',{})
  location.replace('/workflow-runner?demo=1')
  return
 }
 $('mode').value='synthetic';$('kind').value='demo';controls()
 await begin()
})
$('run').onclick=()=>execute(begin)
$('retry').onclick=()=>execute(async()=>loop(await api('retry',{})))
$('resume').onclick=()=>execute(async()=>loop(await api('status')))
$('cancel').onclick=()=>{if(busy){stop=true;message('Stopping after the in-flight request.');return}execute(async()=>render(await api('cancel',{})))}
$('input').onclick=()=>execute(async()=>loop(await api('input',{crop:$('crop').value,symptoms:$('symptoms').value})))
$('reset').onclick=()=>execute(async()=>{if(confirm('Delete this run and its private case?')){await api('reset',{});location.replace('/workflow-runner')}})
$('again').onclick=()=>execute(async()=>{if(!confirm('Delete this case and start a fresh run with the same settings?'))return;await api('reset',{});id=null;online=(await api('config')).online;$('speech').hidden=true;$('report').hidden=true;await begin()})
function download(ext){
 const body=ext==='json'?JSON.stringify(r,null,2):['KrishiVoice · '+$('status').textContent,r.id,r.limitations,$('evidence').textContent,...r.events.map(e=>e.number+' '+e.name+' · '+e.status+' · '+e.ms+' ms · '+e.output)].join('\n\n')
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([body],{type:'text/plain;charset=utf-8'}));a.download='KrishiVoice-'+r.id+'.'+ext;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)
}
$('json').onclick=()=>download('json');$('doc').onclick=()=>download('txt')
$('copy').onclick=async()=>{await navigator.clipboard.writeText(location.origin+'/workflow-runner?slot='+slot+'&run='+r.id);message('Copied · same private session only until '+new Date(r.expires).toLocaleString())}
function showAllowance(remaining){
 $('availability').textContent=online?'Live service connected · '+(Number.isFinite(remaining)?(remaining/1000).toFixed(3)+' INR shared allowance remaining':'shared allowance unknown'):'Live quota unavailable. Run the no-credit demo.'
}
controls();products()
execute(async()=>{
 let c=await api('config')
 const fresh=location.search==='?demo=1'
 while(fresh&&c.active&&slot<2){
  slot++
  c=await api('config')
 }
 if(slot){
  const previous=document.createElement('a')
  previous.href='/workflow-runner?slot='+(slot-1)
  previous.textContent='Open previous run'
  $('availability').after(previous)
 }
 if(fresh&&c.active)message('Three runs are saved. Open a run and reset it explicitly to free space.')
 online=c.online;native=!!c.native;controls()
 showAllowance(c.remainingMilli)
 const link=new URLSearchParams(location.search).get('run')
 if(link&&link!==c.active)throw Error('This report belongs to another session or has expired.')
 if(!c.active&&c.stages)timeline(c.stages.map((name,i)=>({name,number:i+1,status:'Awaiting execution'})),0,false,false)
 if(!c.active&&location.search==='?demo=1'){
  history.replaceState(null,'',slot?'/workflow-runner?slot='+slot:'/workflow-runner')
  $('mode').value='synthetic';controls();await begin()
 }else if(c.active){
  id=c.active
  const data=await api('status')
  for(const k of ['kind','mode'])$(k).value=data[k]
  controls();$('lang').value=data.lang;$('detect').checked=!!data.english;$('mixed').checked=!!data.mixed;$('benchmark').checked=!!data.benchmark
  controls()
  await loop(data)
 }
})
