import {readFileSync,writeFileSync} from 'node:fs'
const reports=JSON.parse(readFileSync('evaluation/unseen.json')), results=[]
if(!process.argv.includes('--free')||!process.env.SARVAM_API_KEY)throw Error('Check free allowance')
for(const r of reports.slice(0,2)){
 const start=Date.now()
 const response=await fetch('https://api.sarvam.ai/v2/chat/completions',{method:'POST',signal:AbortSignal.timeout(25000),headers:{'api-subscription-key':process.env.SARVAM_API_KEY,'content-type':'application/json'},body:JSON.stringify({model:'gemma4',max_tokens:500,messages:[{role:'system',content:'Return JSON only with crop, part, symptoms as literal substrings of the input. Symptoms should include the plant part and verb. No instructions or advice.'},{role:'user',content:r.transcript}]})})
 const data=await response.json()
 const item={lang:r.lang,status:response.status,ms:Date.now()-start,usage:data.usage}
 try{
  const result=JSON.parse(data.choices[0].message.content.match(/\{[^{}]*\}/)[0])
  item.fields=Object.fromEntries(['crop','part','symptoms'].map(k=>[k,typeof result[k]==='string'&&r.transcript.includes(result[k])?result[k]:null]))
  item.review=Object.keys(item.fields).filter(k=>!item.fields[k]||item.fields[k]!==r.evidence[k])
 }catch{item.error='No usable object'}
 results.push(item)
 writeFileSync('evaluation/compare.json',JSON.stringify(results,null,2))
 console.log(item)
 if(!response.ok)break
}
