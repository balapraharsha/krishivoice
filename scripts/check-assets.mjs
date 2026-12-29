import {createHash} from 'node:crypto'
import {readFileSync} from 'node:fs'
const hash=data=>createHash('sha256').update(Buffer.from(data).toString('utf8').replaceAll('\r\n','\n')).digest('hex')
export async function checkAssets(site,root='dist/vercel/public',request=fetch,wait=ms=>new Promise(resolve=>setTimeout(resolve,ms))){
 const files=['ui.js','app.js','delivery.js','sw.js','runner-client.js','workflow.js','simulation.js']
 return verify(site,new Map(files.map(file=>[file,hash(readFileSync(root+'/'+file))])),request,wait)
}
export async function checkPages(site,root='dist/vercel/public',request=fetch,wait=ms=>new Promise(resolve=>setTimeout(resolve,ms))){
 const paths=['architecture','showcase','known-limits','evaluation','showcase.js','evidence.css']
 return verify(site,new Map(paths.map(path=>[path,hash(readFileSync(root+'/'+path+(path.includes('.')?'':'.html')))])),request,wait)
}
async function verify(site,expected,request,wait){
 const files=[...expected.keys()]
 let pending=files
 for(let attempt=0;attempt<4;attempt++){
  if(attempt)await wait(5000*(2**(attempt-1)))
  pending=(await Promise.all(pending.map(async file=>{
   try{
    const r=await request(site+'/'+file,{redirect:'error',cache:'no-store',signal:AbortSignal.timeout(12000)})
    if(r.ok&&hash(new Uint8Array(await r.arrayBuffer()))===expected.get(file))return null
   }catch{}
   return file
  }))).filter(Boolean)
  if(!pending.length)return
 }
 throw Error('Missing or stale public release assets: '+pending.join(', '))
}
