const $=id=>document.getElementById(id)
const names=[['Saaras v4',5,'Speech recognition'],['Sarvam 105B',7,'Quoted observation fields'],['Mayura v1',18,'English review translation'],['Bulbul v3',19,'Approved regional speech'],['Document AI',0,'Inspection page · manual desk'],['Prism',0,'Advisory review · manual desk'],['Dictate',0,'Inspection notes · manual desk'],['Token Factory',0,'Operator evaluation'],['Voice Agents',0,'External simulator'],['Content Studio',0,'External dubbing'],['Cowork',0,'Manual export and review']]
let native=false,id,r,clipKind,blob,recording,busy=false,stop=false,online=false,config,bufferURL
const message=t=>$('error').textContent=t
const put=(parent,tag,text)=>{const el=document.createElement(tag);el.textContent=text;parent.append(el);return el}
async function api(op,data){
 const url='/api/workflow?op='+op+(id?'&id='+encodeURIComponent(id):'')
 const response=await fetch(url,data?{method:'POST',headers:{'content-type':'application/json','x-field':'1'},body:JSON.stringify(data),signal:AbortSignal.timeout(58000)}:{cache:'no-store'})
 const result=await response.json()
 if(!response.ok)throw Error(result.detail||'Service unavailable')
 return result
}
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
function render(data){
 r=data;id=r.id
 const done=r.state==='Completed',wait=r.state==='Awaiting human approval'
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
   put(tr,'td',value).dataset.original=''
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
  $('audioNote').textContent=r.audioHash?'Bulbul speech · approved original. Acknowledgement was simulated.':'Synthetic demo · no speech requested.'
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
async function wav(file){
 if(!file||file.size>4000000)throw Error('Choose audio up to 4 MB.')
 const ctx=new OfflineAudioContext(1,480000,16000)
 const decoded=await ctx.decodeAudioData(await file.arrayBuffer())
 if(decoded.duration>30||decoded.duration<.1)throw Error('Choose 0.1–30 seconds.')
 const samples=decoded.getChannelData(0),buf=new ArrayBuffer(44+samples.length*2),v=new DataView(buf)
 for(const [offset,str] of [[0,'RIFF'],[8,'WAVEfmt '],[36,'data']])Array.from(str).forEach((c,i)=>v.setUint8(offset+i,c.charCodeAt(0)))
 for(const [i,n] of [[4,buf.byteLength-8],[16,16],[24,16000],[28,32000],[40,buf.byteLength-44]])v.setUint32(i,n,true)
 for(const [i,n] of [[20,1],[22,1],[32,2],[34,16]])v.setUint16(i,n,true)
 samples.forEach((x,i)=>v.setInt16(44+i*2,32767*Math.max(-1,Math.min(1,x)),true))
 let raw=''
 for(let i=0;i<buf.byteLength;i+=8192)raw+=String.fromCharCode(...new Uint8Array(buf.slice(i,i+8192)))
 return btoa(raw)
}
async function demo(lang){return (await fetch('/proof/'+lang+'.wav')).blob()}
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
$('copy').onclick=async()=>{await navigator.clipboard.writeText(location.origin+'/workflow-runner?run='+r.id);message('Copied · same private session only until '+new Date(r.expires).toLocaleString())}
controls();products()
execute(async()=>{
 const c=await api('config');online=c.online;native=!!c.native;controls()
 $('availability').textContent=online?'Live service connected · '+(Number.isFinite(c.remainingMilli)?(c.remainingMilli/1000).toFixed(3)+' INR shared allowance remaining':'shared allowance unknown'):'Live quota unavailable. Run the no-credit demo.'
 const link=new URLSearchParams(location.search).get('run')
 if(link&&link!==c.active)throw Error('This report belongs to another session or has expired.')
 if(!c.active&&c.stages)timeline(c.stages.map((name,i)=>({name,number:i+1,status:'Awaiting execution'})),0,false,false)
 if(!c.active&&location.search==='?demo=1'){
  history.replaceState(null,'','/workflow-runner')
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
