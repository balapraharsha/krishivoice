import test from 'node:test'
import assert from 'node:assert/strict'
import {DatabaseSync} from 'node:sqlite'
import worker from '../worker.mjs'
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
const env={DB,SARVAM_API_KEY:process.env.SARVAM_API_KEY}
const origin='https://demo.invalid'
async function visitor(){
 const session=await worker.fetch(new Request(origin+'/api/list'),env)
 const cookie=session.headers.get('set-cookie').split(';')[0]
 return (role,cmd)=>{const body=JSON.stringify(cmd);return worker.fetch(new Request(origin+'/api/'+role,{method:'POST',headers:{cookie,origin,'x-field':'1','content-length':String(Buffer.byteLength(body))},body}),env)}
}

import fs from 'node:fs'
assert(env.SARVAM_API_KEY&&process.argv.includes('--free'))
const ledger='.closure-reserve',file='evaluation/closure-live.json',api=fetch
const evidence=fs.existsSync(file)?JSON.parse(fs.readFileSync(file)):[]
const save=()=>fs.writeFileSync(file,JSON.stringify(evidence,null,2)+'\n')
let row
globalThis.fetch=async(url,opts)=>{
 const body=JSON.parse(opts.body)
 const cost=url==='https://api.sarvam.ai/v2/systemone'?30:url==='https://api.sarvam.ai/translate'?Math.ceil(body.input.length*2.5):Infinity
 const spent=fs.existsSync(ledger)?Number(fs.readFileSync(ledger,'utf8')):0
 assert(spent+cost<=2000)
 fs.writeFileSync(ledger,String(spent+cost))
 const start=Date.now(),entry={model:body.model,reservedMilli:cost}
 row.calls.push(entry);save()
 const res=await api(url,opts)
 const data=await res.clone().json().catch(()=>({}))
 Object.assign(entry,{status:res.status,ms:Date.now()-start,inputTokens:data.usage?.prompt_tokens})
 save();return res
}
const updates=['నివేదిక అందింది','रिपोर्ट मिली','அறிக்கை கிடைத்தது','ವರದಿ ಬಂದಿದೆ','റിപ്പോർട്ട് ലഭിച്ചു','अहवाल मिळाला','রিপোর্ট পেয়েছি','અહેવાલ મળ્યો','ਰਿਪੋਰਟ ਮਿਲੀ','ରିପୋର୍ଟ ମିଳିଲା']
for(const [i,lang] of Object.keys(KV).entries()){
 if(evidence.some(r=>r.lang===lang))continue
 row={lang,calls:[]};evidence.push(row)
 const send=await visitor(),id=crypto.randomUUID()
 async function act(role,action,args={}){
  const r=await send(role,{id,action,...args})
  if(!r.ok)throw Error(action+' '+r.status)
  return r.json()
 }
 try{
 const facts={crop:KV[lang].crop,part:KV[lang].part,symptoms:['yellow leaves','perhaps spots?','healthy but wilting','yellow'][i]||'yellow',time:i===3?'':'today',location:'A'}
 await act('worker','guided',{lang,report:facts,confirmed:true,consent:true,locationConsent:true})
 await act('worker','confirm',{facts})
 await send('switch',{role:'supervisor'})
 if(i<4){row.facts=facts;row.review=(await act('supervisor','review')).review}
 await act('supervisor','assign')
 await send('switch',{role:'expert'})
 await act('expert','uncertain',{note:'Inspection pending'})
 row.draft=(await act('expert','translate',{note:'Report received'})).translation
 await act('expert','approve',{cycle:1,version:0,note:updates[i]})
 row.reference=(await act('expert','translate',{target:'en-IN'})).translation
 await act('expert','approveTranslation',{translationId:row.reference.id,reviewedText:'Report received'})
 await send('switch',{role:'farmer'})
 const list=await act('farmer','opened',{version:1})
 row.delivered=list.localized?.text==='Report received'&&list.update===updates[i]
 }catch(e){row.failure=e.message.slice(0,55)}
 save();console.log(lang,row.failure||row.delivered,row.calls.map(x=>x.status))
 if(row.calls.some(c=>!c.status||[401,403,429].includes(c.status)))break
}
