// Run only with a confirmed free-credit allowance. Test the production handler in memory.
import {DatabaseSync} from 'node:sqlite'
import {writeFileSync,readFileSync,existsSync} from 'node:fs'
import worker from '../worker.mjs'
if(!process.env.SARVAM_API_KEY||!process.argv.includes('--free'))throw Error('Explicit free-credit authorization required')
const ledger='.day3-reserve'
let spent=existsSync(ledger)?Number(readFileSync(ledger,'utf8')):0
const real=fetch,results=[],file=process.env.RESULT_FILE||'evaluation/day3.json'
let current
globalThis.fetch=async(url,opt)=>{
 const endpoint=url.split('ai/')[1]
 const isForm=opt.body instanceof FormData
 const data=isForm?null:JSON.parse(opt.body)
 const cost=isForm?Math.ceil(opt.body.get('file').size/32000)*10+12:
 endpoint==='text-to-speech'?Math.ceil(data.text.length*3.6):endpoint==='translate'?Math.ceil(data.input.length*2.5):endpoint==='v2/systemone'?20:100
 if(!(cost>0&&spent+cost<=8500))throw Error('Probe budget reached')
 spent+=cost
 writeFileSync(ledger,String(spent))
 const start=performance.now()
 const entry={endpoint,reservedMilliINR:cost}
 current.calls.push(entry)
 try{
  const r=await real(url,opt)
  entry.status=r.status
  const d=await r.clone().json().catch(()=>({}))
  if(d.usage)entry.usage=d.usage
  if(d.transcript)current.transcript=d.transcript
  if(!r.ok)entry.failure=String(d.error?.code||d.error?.type||'unavailable').slice(0,45)
  return r
 }finally{entry.ms=Math.round(performance.now()-start)}
}
const sql=new DatabaseSync(':memory:')
const DB={
 prepare(query){
  const s=sql.prepare(query)
  let args=[]
  return {bind(...values){args=values;return this},async first(){return s.get(...args)},
   async run(){return {meta:s.run(...args)}},async all(){return {results:s.all(...args)}}}
 },
 async batch(statements){return Promise.all(statements.map(s=>s.run()))}
}
const origin='https://fixture.invalid',env={DB,SARVAM_API_KEY:process.env.SARVAM_API_KEY}
for(const lang of (process.env.LANGS?.split(',')||Object.keys(KV))){
 const held=process.env.HELD, prefix=held?'held-':''
 const l={...KV[lang]}
 if(held)l.source=JSON.parse(readFileSync('evaluation/held.json')).sources[lang]
 const unused=l,id=crypto.randomUUID()
 current={lang,reference:l.source,calls:[],completed:false}
 results.push(current)
 try{
  const existing='.fixture-'+prefix+lang+'.wav'
  const r=existsSync(existing)?null:await fetch('https://api.sarvam.ai/text-to-speech',{method:'POST',headers:{'api-subscription-key':env.SARVAM_API_KEY,'content-type':'application/json'},body:JSON.stringify({model:l.tts,speaker:'shubh',text:l.source,target_language_code:lang,speech_sample_rate:16000,output_audio_codec:'wav'}),signal:AbortSignal.timeout(20000)})
  const audio=r?(await r.json()).audios?.[0]:readFileSync(existing,'base64')
  if(!audio)throw Error('No synthetic audio')
  writeFileSync('.fixture-'+prefix+lang+'.wav',Buffer.from(audio,'base64'))
  const session=await worker.fetch(new Request(origin+'/api/list'),env)
  const cookie=session.headers.get('set-cookie').split(';')[0]
  let role='worker'
  async function act(action,params={}){
   const body=JSON.stringify({id,action,lang,...params})
   const res=await worker.fetch(new Request(origin+'/api/'+(action==='switch'?'switch':role),{method:'POST',headers:{cookie,origin,'x-field':'1','content-length':String(Buffer.byteLength(body))},body}),env)
   const out=await res.json()
   if(!res.ok)throw Error(action+' '+res.status+' '+out.detail)
   if(action==='switch')role=params.role
   if(action==='voice'&&Buffer.from(out.audio,'base64').toString('ascii',0,4)!=='RIFF')throw Error('Invalid synthesized WAV')
   if(action==='voice')writeFileSync('docs/proof/'+lang+'-'+role+'.wav',Buffer.from(out.audio,'base64'))
   return out
  }
  writeFileSync('docs/proof/'+prefix+lang+'.wav',Buffer.from(audio,'base64'))
  const c=await act('sync',{audio})
  current.evidence=c.evidence;current.refs=c.refs;current.flags=c.flags
  if(held){current.completed=true;writeFileSync(file,JSON.stringify(results,null,2));continue}
  const facts={crop:l.source.includes(l.crop)?l.crop:l.source.split(' ')[0],symptoms:l.part+' '+l.color,part:l.part}
  current.confirmed=facts
  await act('confirm',{facts})
  await act('voice')
  await act('switch',{role:'supervisor'})
  if(!held){
   for(const a of ['review','translate']){
    try{const d=await act(a);current[a]=d[a==='review'?'review':'translation']}
    catch(e){current[a+'Error']=e.message}
   }
  }
  await act('assign')
  await act('switch',{role:'expert'})
  await act('uncertain',{note:'Synthetic reference only'})
  await act('approve',{cycle:1,version:0,note:l.update})
  await act('switch',{role:'farmer'})
  await act('voice')
  await act('acknowledge',{version:1})
  await act('switch',{role:'supervisor'})
  current.completed=(await act('resolve')).state==='resolved'
 }catch(e){current.failure=e.message.slice(0,150)}
 writeFileSync(file,JSON.stringify(results,null,2))
 console.log(lang,current.completed,current.calls.map(c=>c.status),current.failure||'',current.reviewError||'',current.translateError||'',spent)
 if(spent>8100||!current.calls[0]?.status||[401,402,403,429].includes(current.calls.at(-1)?.status))break
}
