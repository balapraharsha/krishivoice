import {observationReceipt} from '../receipts.mjs'
import {createHash,randomBytes,createCipheriv,createDecipheriv} from 'node:crypto'
import {deflateRawSync,inflateRawSync} from 'node:zlib'
// The Vercel project stages docs/ under public/. Worker tests load the same module.
const origin=process.env.KV_WORKER_URL
const stages=['Configuration','Consent and input','Private workspace','Observation intake','Saaras transcription','Transcript received','105B extraction','Structured observation','Source validation','Missing information','Worker confirmation','Case readback','Case uniqueness and priority','Assign inspection','Review record','Draft receipt','Approve source message','Translate receipt','Generate farmer speech','Verify audio storage','Farmer dashboard','Acknowledge','Resolve','Database readback','Execution report']
const simulated=[11,14,15,17,22,23]
// A lost checkpoint can follow a committed batch. Later case states satisfy earlier stages.
const order=['received','confirmed','assigned','verified','approved','acknowledged','resolved']
const reached=(row,state)=>order.indexOf(row.state)>=order.indexOf(state)
const hash=s=>createHash('sha256').update(s).digest('hex')
function ensure(ok,message,status=422){if(!ok)throw Object.assign(new Error(message),{status})}
function seal(data,key){
 const iv=randomBytes(12),cipher=createCipheriv('aes-256-gcm',key,iv)
 return Buffer.concat([iv,cipher.update(deflateRawSync(JSON.stringify(data))),cipher.final(),cipher.getAuthTag()]).toString('base64url')
}
function open(value,key){
 try{
  const data=Buffer.from(value,'base64url'),d=createDecipheriv('aes-256-gcm',key,data.subarray(0,12))
  d.setAuthTag(data.subarray(-16))
  return JSON.parse(inflateRawSync(Buffer.concat([d.update(data.subarray(12,-16)),d.final()])))
 }catch{return null}
}
function validAudio(s){
 ensure(typeof s==='string'&&s.length<=1280100&&/^[A-Za-z0-9+/]+=*$/.test(s),'Check WAV data')
 const b=Buffer.from(s,'base64')
 ensure(b.length>=3244&&b.length<=960044&&b.toString('ascii',0,4)==='RIFF'&&b.toString('ascii',8,16)==='WAVEfmt '&&b.readUInt32LE(24)===16000&&b.readUInt16LE(22)===1&&b.readUInt16LE(34)===16&&b.readUInt32LE(40)===b.length-44,'Expected mono 16 kHz PCM, 0.1–30 seconds')
 return Math.ceil((b.length-44)/32000)
}
const acknowledgements={
 'ta-IN':'அறிக்கை பெறப்பட்டது.', 'kn-IN':'ವರದಿ ಸ್ವೀಕರಿಸಲಾಗಿದೆ.',
 'ml-IN':'റിപ്പോർട്ട് ലഭിച്ചു.', 'mr-IN':'अहवाल मिळाला.',
 'bn-IN':'রিপোর্ট পাওয়া গেছে।', 'gu-IN':'અહેવાલ મળ્યો.',
 'pa-IN':'ਰਿਪੋਰਟ ਮਿਲੀ।', 'od-IN':'ରିପୋର୍ଟ ମିଳିଲା।'
}
function receiptFor(language){
 if(Object.hasOwn(acknowledgements,language))return acknowledgements[language]
 return language==='en-IN'?'Report received.':language==='te-IN'?'నివేదిక అందింది.':'रिपोर्ट मिली।'
}
function requiredMilli(seconds){
 const length=120 // maximum approved update before extraction
 return (seconds?seconds*10+12:0)+100+Math.ceil(length*2.5)+Math.ceil(length*3.6)
}
const now=()=>Date.now()
const locks=new Set()
export default async function workflow(req,res){
 res.setHeader('Cache-Control','private, no-store')
 const {op,id}=req.query
 const read=['config','status','events','report'].includes(op)
 let locked
 try{
  ensure(read?req.method==='GET':req.method==='POST','Wrong method',405)
  if(!read)ensure(req.headers.origin==='https://'+req.headers.host&&req.headers['x-field']==='1'&&req.headers['content-type']?.startsWith('application/json'),'Same origin JSON required',403)
  const secret=process.env.KV_RUNNER_SECRET?.trim()
  ensure(secret?.length>=32,'Runner key unavailable',503)
  const key=Buffer.from(hash(secret),'hex')
  const slot=req.query.slot??'0'
  ensure(typeof slot==='string'&&/^[0-3]$/.test(slot),'Invalid workspace')
  const cookieName='__Host-kvr'+(slot==='0'?'':'-'+slot)
  const tokenValue=req.headers.cookie?.split(/; */).find(pair=>pair.startsWith(cookieName+'='))
  let s=open(tokenValue?.slice(cookieName.length+1),key)
  if(s?.expiry<=now())s=null
  const b=req.body||{}
  ensure(read||Buffer.byteLength(JSON.stringify(b))<1300000,'Request too large',413)
  let row,role,audio,beforeState,operations=[]
  const request=async(path,body)=>{
   ensure(origin?.startsWith('https://')&&process.env.KV_PROXY_SECRET,'Worker connection unavailable',503)
   const start=now()
   const response=await fetch(origin+'/api/'+path,{method:body?'POST':'GET',headers:{'x-kv-proxy':process.env.KV_PROXY_SECRET,'x-kv-ip':req.headers['x-vercel-forwarded-for']||req.headers['x-forwarded-for']||'','x-kv-runner':'1',...(s?.sid?{cookie:'__Host-kv='+s.sid}:{}),...(body?{'x-field':'1',origin,'content-type':'application/json'}:{})},body:body?JSON.stringify({...body,liveConsent:'review-v1'}):undefined,signal:AbortSignal.timeout(48000),redirect:'error'})
   const result=await response.json().catch(error=>{
    if(response.status===429)return {}
    throw error
   })
   operations.push({action:body?.action||path,http:response.status,ms:now()-start,...(!response.ok&&result.receipts?{provider:result.receipts}:{})})
   if(!response.ok&&result.storageFailure)throw Object.assign(new Error('D1 case write failed. Retry to reconcile the saved transcript. Extraction may be billed again.'),{status:503,storage:true})
   if(response.status===429){
    const delay=response.headers.get('retry-after')
    const numeric=/^\d+$/.test(delay)
    const until=numeric?now()+Number(delay)*1000:Date.parse(delay)
    const valid=Number.isFinite(until)&&until<8640000000000000&&(numeric||new Date(until).toUTCString()===delay)
    const retryAt=valid?until:null
    if(valid)res.setHeader('Retry-After',delay)
    throw Object.assign(new Error(result.limit||'Worker quota or rate limit reached'),{status:429,retryAt})
   }
   if(!s){
    const sid=response.headers.get('set-cookie')?.match(/__Host-kv=([a-f0-9-]{36})/)?.[1]
    ensure(sid,'Workspace unavailable',503)
    s={sid,expiry:now()+23*3600000,native:result.runnerVersion===1}
   }else if(response.headers.get('set-cookie')?.includes('__Host-kv=')&&path==='list')ensure(false,'Workspace expired',410)
   ensure(response.ok,response.status===429?'Worker quota or rate limit reached':response.status>=500?'Worker or provider unavailable':'Worker rejected '+(body?.action||path),response.status)
   return result
  }
  const restore=info=>{
   if(!s.native)return
   ensure(info.runnerVersion===1,'Worker upgrade unavailable. Retry later.',503)
   if(info.checkpoint){
    const saved=open(info.checkpoint.sealed,key)
    ensure(saved&&saved.sid===s.sid&&saved.expiry===s.expiry&&saved.rev===info.checkpoint.revision,'Invalid checkpoint',409)
    if(!s.offlineFailure||s.rev!==saved.rev)s=saved
   }else ensure(!s.id,'Case expired. Reset this workspace.',410)
  }
  const reply=async data=>{
   if(s.native&&s.id&&!read&&op!=='audio'&&!s.offlineFailure){
    const revision=s.rev||0
    s.rev=revision+1
    const result=await request('checkpoint',{revision,sealed:seal(s,key)})
    ensure(result.revision===s.rev,'Checkpoint conflict',409)
   }
   const token=seal(slot!=='0'&&s.native&&s.state==='Completed'
    ?{sid:s.sid,expiry:s.expiry,native:true,id:s.id}:s,key)
   ensure(token.length<3970,'Checkpoint exceeds cookie capacity',507)
   res.setHeader('Set-Cookie',cookieName+'='+token+'; HttpOnly; Secure; SameSite=Strict; Path=/; Max-Age='+Math.max(0,Math.floor((s.expiry-now())/1000)))
   return res.status(200).json(data)
  }
  if(op==='config'){
   const info=await request('list')
   restore(info)
   return await reply({online:!!info.online,native:!!s.native,active:s.id,manual:false,stages,remainingMilli:info.remainingMilli})
  }
  ensure(s,'Open the lab first',401)
  if(!read){
   ensure(!locks.has(s.sid),'An operation is running',409)
   locked=s.sid;locks.add(locked)
  }
  let snapshot
  let remainingMilli
  const list=async()=>{
   const info=snapshot||await request('list')
   snapshot=null
   remainingMilli=info.remainingMilli
   role=info.role
   row=info.cases.find(c=>c.id===s.id)
   return info
  }
  const as=async who=>{
   if(role!==who){await request('switch',{role:who});role=who
   // A farmer projection omits the evidence needed by staff stages.
   if(row&&!row.source&&who!=='farmer')await list()}
  }
  const post=async(action,extra={})=>request(role,{action,id:s.id||crypto.randomUUID(),...extra})
  if(op==='reset'){
   const current=await list()
   if(current.checkpoint)restore(current)
   ensure((id||null)===(s.id||null),'Run changed. Refresh before deleting.',409)
   await post('logout')
   res.setHeader('Set-Cookie',cookieName+'=; Secure; HttpOnly; SameSite=Strict; Path=/; Max-Age=0')
   return res.status(200).json({deleted:true})
  }
  if(s.native){
   try{snapshot=await request('list');restore(snapshot)}
   catch(e){
    if((e.status&&e.status!==503)||!s.id||s.id!==id||op!=='step'||s.state!=='Running')throw e
    s.offlineFailure=true;s.ended=now()
    s.state='Failed';s.error=e.status===503?'Worker checkpoint storage unavailable. Retry after recovery.':'Checkpoint unavailable. Retry after reconnecting.';s.retryAt=now()+2000*2**s.attempt
    s.events[s.step-1]={number:s.step,status:'Failed',start:now(),end:now(),ms:0,output:s.error,retries:s.attempt,calls:[]}
   }
  }
  const start=op==='run'
  const received=now()
  if(start){
   ensure(typeof b.key==='string'&&/^[a-f0-9-]{36}$/.test(b.key),'Idempotency key required')
   if(b.guided===true)ensure(b.scenario==='rice'?b.kind==='demo':b.kind==='text'&&b.mode==='synthetic'&&['cotton','tomato','water','missing','nearby','soil','offline'].includes(b.scenario),'Invalid guided scenario')
   const digest=hash(s.sid+b.key+JSON.stringify([b.kind,b.lang,b.mode,b.consent,b.mixed,b.english,b.audio,b.text,...(b.benchmark===true?[true]:[]),...(b.guided===true?["guided",b.scenario]:[])]))
   if(s.id)ensure(digest===s.digest,'Reset the current execution first',409)
   else{
    ensure(['live','synthetic','manual'].includes(b.mode)&&(['te-IN','hi-IN'].includes(b.lang)||s.native&&(Object.hasOwn(acknowledgements,b.lang)||(b.lang==='en-IN'&&(b.mode==='synthetic'||b.kind!=='demo')))),'Select a supported mode and output language')
    ensure(['demo','upload','microphone','text'].includes(b.kind)&&b.consent===true,'Authorized demonstration data only')
    if(b.kind!=='demo'&&b.mode!=='synthetic')ensure(b.permission==='non-sensitive-v1','Explicit processing permission required',403)
    ensure(b.mode==='synthetic'?['demo','text'].includes(b.kind):b.kind!=='text'||s.native,'Live text requires the pending Worker upgrade')
    const seconds=b.mode!=='synthetic'&&b.kind!=='text'?validAudio(b.audio):0
    if(b.kind==='text')ensure((b.mode==='synthetic'||!b.audio)&&typeof b.text==='string'&&b.text.trim().length>=3&&b.text.length<=600&&!/(?:\p{Nd}[ -]?){10,}|\S+@\S+\.\S+/u.test(b.text),'Use 3–600 characters without contact information')
    if(b.kind==='text'&&b.mode==='synthetic')ensure(typeof b.text==='string'&&b.text.length<=200&&b.text.split('|').length===2&&b.text.split('|').every(x=>x.trim()&&x.length<=95),'Enter crop | symptoms')
    const info=await list()
    ensure(!info.cases.length,'Workspace already used. Reset first.',409)
    ensure(b.mode==='synthetic'||info.online,'Live service unavailable. Choose Synthetic explicitly.',503)
    if(b.mode!=='synthetic'){
     const need=requiredMilli(seconds)
     ensure(Number.isFinite(info.remainingMilli)&&info.remainingMilli>=need,
      'A full run needs ₹'+(need/1000).toFixed(3)+'. Insufficient shared allowance. Run the no-credit demo.',429)
    }
    const id=[digest.slice(0,8),digest.slice(8,12),digest.slice(12,16),digest.slice(16,20),digest.slice(20,32)].join('-')
    Object.assign(s,{id,digest,scenario:b.guided===true?b.scenario:undefined,guided:b.guided===true,mode:b.mode,lang:b.lang,kind:b.kind,seconds,input:hash(b.audio||b.text||''),benchmark:b.kind==='demo'&&b.benchmark===true,mixed:b.mixed===true,english:b.english===true,started:received,step:1,events:[],state:'Running',attempt:0})
   }
  }else ensure(s.id&&id===s.id,'Unknown execution',404)
  const fixture=s.mode==='synthetic'
  const mark=(n,output,status='Completed',ms=now(),calls=[])=>{
   const end=now()
   s.events[n-1]={number:n,status,output,...(s.guided&&[5,11,14,15,17,22,23].includes(n)?{before:beforeState??null,after:row?.state??null}:{}),start:ms,end,ms:end-ms,retries:s.attempt,calls:[...calls]}
   s.step=n+1;s.attempt=0
  }
  if(start&&s.step===1){
   mark(1,s.mode+' · '+s.lang)
   mark(2,'Demo consent recorded · '+s.kind)
   mark(3,'Isolated Worker session','Completed',s.started,operations)
   mark(4,s.seconds?s.seconds+' s WAV accepted':fixture?'Synthetic input':'Typed observation accepted','Completed')
  }
  if(op==='cancel'){
   ensure(!['Completed','Failed','Cancelled'].includes(s.state),'Already terminal',409)
   delete s.offlineFailure;s.state='Cancelled';s.ended=now();delete s.error
  }
  if(op==='retry'){
   ensure(s.state==='Failed'&&s.attempt<2&&Number.isFinite(s.retryAt)&&now()>=s.retryAt,'Retry unavailable or backing off',409)
   ;(s.failures??=[]).push(s.events[s.step-1])
   s.events[s.step-1]=null;delete s.offlineFailure;delete s.ended;delete s.retryAt;s.attempt++;s.state='Running';delete s.error
  }
  if(op==='input'){
   ensure(s.state==='Awaiting input'||(s.guided&&s.step===11&&s.state==='Running'),'No clarification requested',409)
   await list()
   ensure([b.crop,b.symptoms].every(v=>typeof v==='string'&&v.trim()&&v.length<=80&&row.source.includes(v)),'Use exact source quotes')
   s.clarified={crop:b.crop,symptoms:b.symptoms};s.state=s.mode==='manual'?'Awaiting human approval':'Running'
  }
  if(op==='step'&&!s.offlineFailure){
   ensure(s.state==='Running'&&s.step===b.step,'Stale execution step',409)
   // Batch only adjacent automatic transitions. Each action still uses the
   // Worker state machine. Never cross a manual, retry or paid-call boundary.
   do {
   const n=s.step,t=now()
   try{
    const info=await list()
    beforeState=row?.state
    if(n===5||n===7||n===8){
     ensure(s.kind!=='text'||fixture||!b.audio,'Unexpected audio for text')
     ensure(hash(b.audio||b.text||'')===s.input,'Supply the original input again')
     await as('worker')
     if(!row?.evidence){
      if(!fixture&&s.kind==='text')row=await post('text',{text:b.text,lang:s.lang})
      else if(!fixture)row=await post('sync',{audio:b.audio,lang:s.lang,mixed:s.mixed,detect:s.english,riceBenchmark:s.kind==='demo'&&s.benchmark===true})
      else if(s.kind==='text'){
       const [crop,symptoms]=b.text.split('|').map(x=>x.trim())
       row=await post('guided',{lang:s.lang,consent:true,confirmed:true,report:{crop,symptoms,part:'',time:'',location:''}})
      }else row=await post('sample',{lang:s.lang})
     }
     ensure(row?.evidence&&row.source,'Extraction incomplete',502)
     ensure(['hi-IN','te-IN','en-IN',...Object.keys(acknowledgements)].includes(row.lang),'Language mismatch. Select the spoken language or disable auto detection.',422)
     const status=fixture?'Simulated':'Completed'
     const silent=fixture||s.kind==='text'
     if(n===5){
     mark(5,silent?'No speech service':'Saaras v4 · bundled sync',silent?'Skipped':status,t,operations)
     mark(6,'Source received',status)
     }
     if(n!==8)mark(7,fixture?'Fixture fields':silent?'Sarvam 105B · text':'Sarvam 105B · same sync request',status,t,silent?operations:[])
     mark(8,Object.values(row.evidence).filter(Boolean).length+' populated fields',status)
     const grounded=Object.values(row.evidence).every(v=>!v||row.source.includes(v))
     ensure(grounded,'Unquoted evidence. Review the original.',422)
     mark(9,'Nonempty values found in source')
     const missing=['crop','symptoms','time','location','part'].filter(k=>!row.evidence[k])
     mark(10,missing.length?'Missing '+missing.join(', '):'Core fields present')
     if(!row.evidence.crop||!row.evidence.symptoms||s.mixed||row.evidence.uncertain)s.state='Awaiting input'
     else if(s.mode==='manual')s.state='Awaiting human approval'
    }else{
     ensure(row,'Case missing',409)
     if(n===9){
      ensure(Object.values(row.evidence).every(v=>!v||row.source.includes(v)),'Unquoted evidence. Review the original.',422)
      mark(9,'Evidence rechecked');mark(10,'Check core evidence');s.state='Awaiting input'
     }
     else if(s.mode==='manual'){s.state='Awaiting human approval'}
     else if(n===11){
      await as('worker')
      if(row.state==='received')row=await post('confirm',{oneIncident:!!s.clarified,facts:{...Object.fromEntries(Object.entries(row.evidence).map(([k,v])=>[k,s.mixed?'':v||''])),...s.clarified}})
      ensure(row.state==='confirmed','Confirmation missing',409)
      mark(11,'Demonstration worker','Simulated',t,[...operations])
      await list();ensure(row?.state==='confirmed','Case readback failed',502)
      mark(12,s.id,'Completed',s.events[10].end,operations.slice(s.events[10].calls.length))
      if(!globalThis.KVPolicy)await import('../public/policy.js')
     const matches=info.cases.filter(x=>x.id===s.id).length
     ensure(matches===1,'Duplicate or missing case',409)
     mark(13,matches+' matching ID · priority '+globalThis.KVPolicy.priority(row,Math.floor(now()/1000))+' · due '+new Date(row.due*1000).toISOString()+' · no geographic data')
     }else if(n===14){
      await as('supervisor')
      if(row.state==='confirmed')row=await post('assign')
      ensure(reached(row,'assigned'),'Assignment missing',409)
      mark(14,row.owner,'Simulated',t,operations)
     }else if(n===15){
      await as('expert')
      if(row.state==='assigned')row=await post('verify',{note:'Simulation only. Observation record reviewed. No field inspection.',sign:'record-reviewed'})
      ensure(reached(row,'verified'),'Review missing',409)
      mark(15,'Record reviewed only','Simulated',t,operations)
      mark(16,'Receipt only for confirmed report '+s.id.slice(0,8))
     }else if(n===17){
      await as('expert')
      const receipt=s.native?observationReceipt(row,receiptFor(row.lang)):receiptFor(row.lang)
      if(row.state==='verified')row=await post('approve',{template:s.native?'observation':'received',cycle:row.cycle,version:0})
      ensure(reached(row,'approved')&&row.update===receipt,'Approval missing',409)
      mark(17,receipt,'Simulated',t,operations)
     }else if(n===18){
      if(!fixture){
       await as('expert')
       if(!row.translation)row=await post('translate',{target:row.lang==='en-IN'?'hi-IN':'en-IN'})
       ensure(row.translation?.original===row.update&&row.translation.text,'Translation unavailable',502)
      }
      mark(18,fixture?'No translation requested':'Mayura v1 · '+row.translation.target+' reference only',fixture?'Skipped':'Completed',t,operations)
     }else if(n===19){
      await as('farmer')
      if(!fixture){
       const speech=await post('voice')
       ensure(speech.audio,'Audio missing',502)
       s.audioHash=hash(speech.audio)
       audio=speech.audio
       mark(19,speech.cached?'Recovered case audio':'Bulbul v3 · approved original','Completed',t,operations)
      }else mark(19,'No synthesis','Skipped',t,operations)
     }else if(n===20){
      await as('farmer')
      if(!fixture){
       const saved=await post('voice')
       ensure(saved.cached&&hash(saved.audio)===s.audioHash,'Audio readback failed',502)
      }
      mark(20,fixture?'No audio':'Cache digest matched',fixture?'Skipped':'Completed',t,operations)
      ensure(row.update&&row.delivery==='available-in-desk','Farmer projection unavailable',409)
      mark(21,'Available in isolated farmer desk')
     }else if(n===22){
      await as('farmer')
      if(row.state==='approved')row=await post('acknowledge',{version:row.version})
      ensure(reached(row,'acknowledged'),'Acknowledgement missing',409)
      mark(22,'Demonstration farmer','Simulated',t,operations)
     }else if(n===23){
      await as('supervisor')
      if(row.state==='acknowledged')row=await post('resolve')
      ensure(row.state==='resolved','Resolution missing',409)
      mark(23,'Demonstration supervisor','Simulated',t,operations)
     }else if(n===24){
      ensure(row.state==='resolved'&&row.history?.some(h=>h.action==='resolve')&&row.versions?.length,'Persistence unverified',502)
      mark(24,'Resolved case, version and history read back','Completed',t,operations)
      mark(25,'Session report ready')
      s.ended=now();s.state='Completed'
     }else ensure(false,'Invalid stage',409)
    }
   }catch(e){
    const call=operations.at(-1)
    const receipt=call?.provider?.at(-1)
    const service={'speech-to-text':'Saaras','v2/chat/completions':'105B',translate:'Mayura','text-to-speech':'Bulbul'}[receipt?.endpoint]
    if(service==='105B'&&n===5){
     const typed=s.kind==='text'
     mark(5,typed?'Typed input':'Transcript saved',typed?'Skipped':'Completed',t)
     mark(6,'Source received')
    }
    if(e.storage&&s.step===7)mark(7,'Extraction returned before case write failed')
    const code=receipt?.status??e.status
    const guidance={
     400:'Check the input and language before starting again.',
     401:'The operator must check the service credentials.',
     402:'The operator must check the credit balance.',
     403:'Ask the operator to check account access.',
     404:'Ask the operator to check the configured endpoint.',
     408:'The request timed out. Retry after the delay.',
     429:'Rate limit reached. Wait or run the no-credit demo.'
    }
    const reason=guidance[code]||(code===200?'Unusable response. Retry the saved stage.':'Service unavailable. Retry after the delay.')
    s.state='Failed'
    s.error=e.storage?e.message:service?service+' · '+(code?'HTTP '+code:'network failure')+' · '+reason:
      e.status===429?e.message+' · Wait or run the no-credit demo.':
      e.status===503?'Worker storage or service unavailable. Refresh to reconcile the saved case.':
      e.status?e.message:'Connection interrupted. Check the workspace before retrying.'
    s.ended=now()
    const recoverable=!code||code===200||code===408||code>=500
    s.retryAt=e.status===429?e.retryAt:recoverable?now()+2000*2**s.attempt:null
    s.events[s.step-1]={number:s.step,status:e.status===429?'Rate limited':'Failed',start:t,end:now(),ms:now()-t,output:s.error,retries:s.attempt,calls:operations}
   }
   if(s.guided||s.state!=='Running'||s.step<=n)break
   // Reuse the mutation response only within this request. The farmer
   // projection and final persistence check always require a fresh read.
   if(row&&[15,17,18,19,23].includes(s.step))snapshot={role,cases:[row]}
   operations=[]
   }while([15,17,23,24].includes(s.step)||(fixture&&[18,19,20].includes(s.step)))
  }
  if(read||op==='input'||op==='retry'||op==='cancel')await list()
  if(op==='report')ensure(s.state==='Completed'&&row?.state==='resolved','Report pending or unavailable',409)
  if(op==='audio'){
   ensure(s.state==='Completed'&&s.audioHash,'Audio unavailable',409)
   await list();await as('farmer')
   try{
    const sound=await post('voice')
    ensure(sound.cached&&hash(sound.audio)===s.audioHash,'Audio changed',409)
    audio=sound.audio
   }finally{await as('supervisor')}
  }
  ensure(['status','events','report','audio','step','run','retry','cancel','input'].includes(op),'Unknown operation',404)
  const events=stages.map((name,i)=>{
   const number=i+1,event=s.events[i]
   const status=event?.status||(s.state==='Cancelled'?'Cancelled':s.step===number?s.state:s.state==='Failed'?'Blocked by upstream failure':'Awaiting execution')
   const type=status==='Simulated'?(simulated.includes(number)?'Simulated human action':'Synthetic fixture'):status==='Completed'?([5,7,18,19].includes(number)&&!fixture?'Live external API':'Backend operation'):'Not completed'
   return {number,name:s.offlineFailure&&number===s.step?'Workspace checkpoint':name,type,status,...event}
  })
  const tokens=row?.receipts?.find(x=>x.endpoint==='v2/chat/completions')?.tokens
  const previewMessage=s.guided&&s.step===17&&row?.state==='verified'?(s.native?observationReceipt(row,receiptFor(row.lang)):receiptFor(row.lang)):undefined
  const report={previewMessage,correction:s.guided&&row?.source?s.clarified:undefined,remainingMilli,messageKind:row?.update?(row.update===receiptFor(row.lang)?'receipt':'observation'):undefined,scenario:s.scenario,guided:!!s.guided,owner:row?.owner,due:row?.due,review:row?.finding,tokenEstimate:tokens?(tokens.input*10+tokens.output*25)/1000000:null,storage:s.native?'D1 checkpoint':'Encrypted browser checkpoint',providerReceipts:row?.receipts||[],detected:row?.detected,outputLanguage:row?.lang,referenceLanguage:row?.translation?.target,benchmark:!!s.benchmark,mixed:s.mixed,english:s.english,id:s.id,caseId:row?.id||null,failures:s.failures||[],inputSeconds:s.seconds,state:s.state,mode:s.mode,kind:s.kind,lang:s.lang,started:s.started,ended:s.ended,expires:s.expiry,duration:(s.ended||now())-s.started,step:s.step,events,error:s.error,retryAt:s.retryAt,attempt:s.attempt,
   limitations:'Simulated roles only. No field intervention. HTTP codes and timings refer to Worker operations. Reference translation is not released as advice.',
   audioHash:s.audioHash,source:row?.source,evidence:row?.evidence,refs:row?.refs,riskSignals:row?.riskSignals,flags:row?.flags,history:row?.history?.map(({role,action,at})=>({role,action,at})),caseState:row?.state,update:row?.update,translation:row?.translation?.text,translationWarnings:row?.translation?.warnings,
   estimate:fixture?0:(s.step>7?s.seconds*.49/60:0)+(s.step>18?s.events[16].output.length*.002:0)+(s.step>19?s.events[16].output.length*.003:0)}
  if(read)return res.status(200).json(report)
  return await reply({...report,audio})
 }catch(e){return res.status(e.status||502).json({detail:e.status?e.message:'Worker unavailable. Refresh before retrying.',...(e.status===429?{retryAt:e.retryAt??null}:{})})}
 finally{if(locked)locks.delete(locked)}
}
