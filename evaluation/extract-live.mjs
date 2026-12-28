// One pass only. Never invoked by CI. Requires separately authorized credits.
import fs from 'node:fs'
import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
import {keys,prompt} from '../domain.mjs'
const file=name=>new URL(name,import.meta.url)
assert.equal(execFileSync('git',['hash-object','evaluation/closure-input.json']).toString().trim(),'9b28f01a2d5179f5f08cc9a106a9fd5958cabca7')
const rows=JSON.parse(fs.readFileSync(file('closure-input.json'))),out=file('extract-live.json')
const key=process.env.SARVAM_API_KEY
assert(key&&process.argv.includes('--authorized-free-4'))
const results=fs.existsSync(out)?JSON.parse(fs.readFileSync(out)):[]
function save(){
 fs.writeFileSync(file('.closure-reserve-extract'),JSON.stringify(results,null,2)+'\n')
 fs.renameSync(file('.closure-reserve-extract'),out)
}
for(const {id,text} of rows){
 if(results.some(r=>r.id===id))continue
 const body=JSON.stringify({model:'sarvam-105b',max_tokens:1000,response_format:{
  type:'json_schema',json_schema:{name:'field_observation',strict:true,schema:{
   type:'object',additionalProperties:false,required:keys,
   properties:Object.fromEntries(keys.map(k=>[k,{type:['string','null']}] ))
  }}
 },messages:[{role:'system',content:prompt},{role:'user',content:text}]})
 assert(Buffer.byteLength(body)<3000&&results.length<38)
 const entry={id,reservedMilliINR:100,status:null}
 results.push(entry);save()
 const start=Date.now()
 try{
  const res=await fetch('https://api.sarvam.ai/v2/chat/completions',{method:'POST',redirect:'error',headers:{'api-subscription-key':key,'content-type':'application/json'},body,signal:AbortSignal.timeout(45000)})
  entry.status=res.status
  if(res.ok){
   const r=await res.json(),choice=r.choices?.[0]
   Object.assign(entry,{model:r.model,finish:choice?.finish_reason,input:r.usage?.prompt_tokens,output:r.usage?.completion_tokens,content:choice?.message?.content})
  }
 }catch(e){entry.error=e.name}
 entry.ms=Date.now()-start
 save();console.log(id,entry.status,entry.ms,entry.input,entry.output)
 if([401,402,403,429].includes(entry.status)||entry.input>5000||entry.output>1000||results.slice(-2).every(x=>!x.status))break
}
