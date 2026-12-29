process.env.KV_WORKER_URL='https://test.chatgpt.site'
process.env.KV_PROXY_SECRET='test-only'
import test from 'node:test'
import {worker,env,origin,sql,fixture,assert} from '../audit/helper.mjs'
import {readFileSync} from 'node:fs'
const source='Millet leaves curled yesterday'
const facts={crop:'Millet',symptoms:'curled',time:'yesterday',location:null,severity:null,part:'leaves'}
const requests=[]
let failure=false,ocrText=source,prismResult=null
globalThis.fetch=async(url,init)=>{
 requests.push(url)
 if(url.endsWith('/v2/systemone'))return Response.json(prismResult)
 if(failure)return Response.json({}, {status:429})
 if(url.endsWith('/parse'))return Response.json({job_id:'page-1'})
 if(url.endsWith('/status'))return Response.json({status:'completed'})
 if(url.endsWith('/results'))return Response.json({documents:[{pages:[{blocks:[{text:ocrText}]}]}]})
 if(url.endsWith('/translate'))return Response.json({translated_text:'कल निरीक्षण होगा'})
 if(url.endsWith('/text-to-speech')){
  const data=JSON.parse(init.body)
  assert.equal(data.target_language_code,'hi-IN')
  assert.equal(data.text,'कल निरीक्षण होगा')
  return Response.json({audios:[fixture().audio]})
 }
 if(url.endsWith('/speech-to-text'))return Response.json({transcript:source})
 assert(url.endsWith('/completions'))
 return Response.json({choices:[{message:{content:JSON.stringify(facts)}}]})
}
async function session(){
 const headers={'x-kv-mode':'live',origin,'x-field':'1'}
 const list=()=>worker.fetch(new Request(origin+'/api/list',{headers}),env)
 const r=await list()
 headers.cookie=r.headers.get('set-cookie').split(';')[0]
 assert.match(headers.cookie,/^__Host-kvl=/)
 const {workspace}=await r.json()
 const id=crypto.randomUUID()
 const send=async(role,action,extra={},expected=200)=>{
  const body=JSON.stringify({workspace,liveConsent:'review-v1',id,action,...extra})
  const result=await worker.fetch(new Request(origin+'/api/'+role,{method:'POST',headers:{...headers,'content-length':String(Buffer.byteLength(body))},body}),env)
  const data=await result.json()
  assert.equal(result.status,expected,action+' '+JSON.stringify(data).slice(0,150))
  return data
 }
 return {send,list,id,switchTo:role=>send('switch','switch',{role})}
}
const text={text:source,lang:'en-IN'}
test('Live requires consent and the current workspace, rejects samples, contacts and cross-session mutations',async()=>{
 const a=await session(),b=await session()
 await a.send('worker','text',{...text,liveConsent:null},403)
 await a.send('worker','text',{...text,workspace:'stale'},409)
 await a.send('worker','sample',{},403)
 await a.send('worker','text',{...text,text:'Call 1234567890'},422)
 await a.send('worker','text',text)
 await b.send('worker','confirm',{id:a.id,facts:{}},404)
 assert.equal((await (await b.list()).json()).cases.length,0)
 await a.send('worker','logout')
 assert.equal(sql.prepare('SELECT count(*) n FROM kv_case WHERE id=?').get(a.id).n,0)
})
test('Live retry, OCR integrity, role gates, translation approval, localized speech cache and resolution',async()=>{
 const {send,list,switchTo}=await session()
 failure=true
 const fail=await send('worker','text',text,429)
 assert.equal(fail.receipts[0].status,429)
 failure=false
 const c=await send('worker','text',text)
 assert.equal(c.source,source)
 assert.equal(c.receipts[0].status,200)
 const n=requests.length
 await send('worker','text',text)
 await send('worker','text',{...text,text:'Different report'},409)
 assert.equal(n,requests.length)
 await send('worker','parsePage',{image:'AAAA'},422)
 const page=await send('worker','parsePage',{image:readFileSync('docs/inspection.png','base64')})
 const document={...page,crop:'Millet',symptoms:'curled',location:''}
 await send('worker','attach',{document:{...document,text:'changed'}},422)
 await send('worker','attach',{document})
 await send('worker','approve',{},403)
 const report=await send('worker','confirm',{facts:{crop:'Millet',symptoms:'curled'}})
 await switchTo('supervisor')
 await send('supervisor','assign')
 await switchTo('expert')
 await send('expert','verify',{note:'Reviewed the visible signs'})
 await send('expert','approve',{note:'Inspection tomorrow',cycle:report.cycle,version:0})
 const t=(await send('expert','translate',{target:'hi-IN'})).translation
 await switchTo('farmer')
 await send('farmer','voice',{localized:true},409)
 await switchTo('expert')
 await send('expert','approveTranslation',{translationId:t.id,reviewedText:t.text})
 await switchTo('farmer')
 assert.equal((await send('farmer','voice',{localized:true})).cached,false)
 assert.equal((await send('farmer','voice',{localized:true})).cached,true)
 await send('farmer','acknowledge',{version:1})
 await switchTo('supervisor')
 await send('supervisor','resolve')
 const final=(await (await list()).json()).cases[0]
 assert.equal(final.state,'resolved')
 assert.equal(final.receipts.length,4)
 assert.equal(final.documents.length,1)
})
test('Live audio replays once with two provider receipts',async()=>{
 const {send}=await session()
 const input={...fixture(),lang:'te-IN',mixed:true}
 const result=await send('worker','sync',input)
 assert.equal(result.receipts.length,2)
 const n=requests.length
 assert.equal((await send('worker','sync',input)).id,result.id)
 assert.equal(requests.length,n)
 const confirm={id:input.id,facts:{crop:'Millet',symptoms:'curled',time:'',location:''}}
 await send('worker','confirm',confirm,422)
 const checked=await send('worker','confirm',{...confirm,oneIncident:true})
 assert.equal(checked.incidentReviews.length,1)
 assert.equal(checked.facts.time,'')
})

test('Vercel isolates cookies, blocks legacy responses and does not accept live posts without a live session',async()=>{
 const {default:proxy}=await import('../vercel/api/[endpoint].mjs')
 const session='__Host-kvl='+crypto.randomUUID(),legacy='__Host-kv='+crypto.randomUUID()
 const req={query:{endpoint:'list'},method:'GET',headers:{'x-kv-mode':'live',cookie:legacy+'; '+session}}
 const res={setHeader(){},status(n){this.code=n;return this},json(data){return data}}
 const old=globalThis.fetch
 let forwarded
 try{
  globalThis.fetch=async(url,init)=>{forwarded=init.headers;return Response.json({cases:[]})}
  await proxy(req,res)
  assert.equal(res.code,503)
  assert.equal(forwarded.cookie,session)
  assert.equal(forwarded['x-kv-mode'],'live')
  req.method='POST';req.query.endpoint='worker';req.headers.cookie=legacy
  await proxy(req,res)
  assert.equal(res.code,403)
 }finally{globalThis.fetch=old}
})

test('separate pilot identities enforce consent, incident confirmation and versioned translated playback',async()=>{
 const id=crypto.randomUUID()
 const roles=['worker','supervisor','expert','farmer','other']
 const credentials=roles.map(()=>crypto.randomUUID().replaceAll('-','').repeat(2))
 const accounts=await Promise.all(roles.map(async(actor,i)=>({
  actor,org:'phase6',role:actor==='other'?'farmer':actor,available:true,zones:['*'],
  records:actor==='farmer'?[id]:[],
  digest:Buffer.from(await crypto.subtle.digest('SHA-256',Buffer.from(credentials[i]))).toString('hex')
 })))
 const pilot={...env,KV_STAFF:JSON.stringify(accounts)}
 async function signIn(actor){
  let cookie=''
  async function api(path,data,expected=200){
   const body=JSON.stringify(data)
   const res=await worker.fetch(new Request(origin+'/api/'+path,{method:data?'POST':'GET',body,
    headers:{cookie,origin,'x-field':'1','x-kv-mode':'staff','content-length':String(Buffer.byteLength(body||''))}}),pilot)
   const row=await res.json()
   assert.equal(res.status,expected,actor+' '+path+' '+(row.detail||''))
   if(path==='switch')cookie=res.headers.get('set-cookie').split(';')[0]
   return row
  }
  await api('switch',{credential:credentials[roles.indexOf(actor)]})
  const {workspace,role}=await api('list')
  return {list:()=>api('list'),post:(action,extra={},expected)=>api(role,{id,workspace,action,liveConsent:'review-v1',...extra},expected)}
 }
 const w=await signIn('worker')
 await w.post('text',{...text,liveConsent:null},403)
 const received=await w.post('sync',{...fixture(),id,mixed:true,lang:'en-IN'})
 assert.equal(received.source,source)
 const facts={crop:'Millet',symptoms:'curled'}
 await w.post('confirm',{facts},422)
 const c=await w.post('confirm',{facts,oneIncident:true})
 const s=await signIn('supervisor')
 await s.post('assign',{worker:'worker'})
 const e=await signIn('expert')
 await e.post('verify',{note:'Observation record reviewed'})
 await e.post('approve',{note:'Inspection tomorrow',cycle:c.cycle,version:0})
 const t=(await e.post('translate',{target:'hi-IN'})).translation
 const f=await signIn('farmer')
 const other=await signIn('other')
 assert.equal((await other.list()).cases.length,0)
 await f.post('voice',{localized:true},409)
 await e.post('approveTranslation',{translationId:t.id,reviewedText:'a'.repeat(121)},422)
 await e.post('approveTranslation',{translationId:t.id,reviewedText:t.text})
 const visible=(await f.list()).cases[0]
 assert.equal(visible.source,undefined)
 assert.equal(visible.localized.text,t.text)
 assert.equal((await f.post('voice',{localized:true})).cached,false)
 assert.equal((await f.post('voice',{localized:true})).cached,true)
})

const recorded=JSON.parse(readFileSync('evaluation/phase6-public.json','utf8'))
test('Document AI soil evidence requires review, keeps literal lines and invalidates an older route',async()=>{
 const {send,switchTo}=await session()
 try{
  ocrText=recorded.document.ocr
  await send('worker','text',text)
  await send('worker','confirm',{facts:{crop:'Millet',symptoms:'curled'}})
  prismResult={answers:{route:{choice:'routine',probabilities:{routine:.99,clarify:.01}}}}
  await switchTo('supervisor')
  await send('supervisor','review')
  await switchTo('worker')
  const image=readFileSync('docs/inspection.png','base64')
  const page=await send('worker','parsePage',{image})
  assert.equal(page.soil.ph.quote,'Soil pH: 6.4')
  assert.equal(page.soil.date.value,'2026-12-15')
  const doc={...page,crop:'cotton',symptoms:'yellow leaves',location:'west fence'}
  await send('worker','attach',{document:doc},422)
  const attached=await send('worker','attach',{document:{...doc,soilReviewed:true,soil:{ph:99}}})
  assert.equal(attached.documents[0].soil.ph.value,'6.4')
  assert.equal(attached.review,undefined)
  assert.equal(attached.facts.crop,'Millet')
  await switchTo('supervisor')
  const r=await send('supervisor','review')
  assert.ok(r.review.reasons.includes('Check document crop against report'))
  assert.equal(r.review.route,'clarify')
 }finally{ocrText=source;prismResult=null}
})
test('soil parser refuses impossible dates, ambiguous and out-of-range measurements',async()=>{
 const {soilEvidence}=await import('../domain.mjs')
 for(const ph of ['15','-1','6.4 ppm','6.4\nSoil pH: 7.2']){
  const sheet=soilEvidence('Soil sample\nSoil pH: '+ph+'\nSample date: 2026-02-30')
  assert.equal(sheet.ph,null)
  assert.equal(sheet.date,null)
 }
 assert.equal(soilEvidence('Crop: rice\nSoil pH: 7'),null)
})
test('real Prism score replay and malformed scores can only request human review',async()=>{
 for(const [scores,reason] of [[recorded.typed.prism.probabilities,'Close Prism'],[null,'unavailable'],[{routine:.02,clarify:.98},'disagree']]){
  const {send,switchTo}=await session()
  await send('worker','text',text)
  await send('worker','confirm',{facts:{crop:'Millet',symptoms:'curled'}})
  await switchTo('supervisor')
  prismResult={answers:{route:{choice:'routine',probabilities:scores}}}
  const r=await send('supervisor','review')
  assert.equal(r.review.providerRoute,'routine')
  assert.equal(r.review.route,'clarify')
  assert.equal(r.state,'confirmed')
  assert.ok(r.review.reasons.some(s=>s.includes(reason)))
  const before=requests.length
  await send('supervisor','review')
  assert.equal(requests.length,before)
 }
 prismResult=null
})
