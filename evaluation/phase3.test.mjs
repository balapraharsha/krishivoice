import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import '../docs/delivery.js'
const {grant,parse,tag,deliver}=globalThis.KVDelivery
const ws='a'.repeat(24)
function scenario(overrides={}){
 const now=10000
 let saved={id:'case1',action:'sync',audio:'clip',delivery:grant(now)}
 const receipt={id:'case1',audioRef:'case1',source:'rice',evidence:{crop:'rice'}}
 const sent=[]
 const opts={mode:'live',workspace:ws,now,valid:()=>true,
  get:async()=>structuredClone(saved),remove:async()=>saved=null,put:async d=>saved=structuredClone(d),
  request:async(path,init)=>{
   sent.push(path)
   return path==='/api/list'?Response.json({workspace:ws,live:true,role:'worker',online:true,cases:[],...overrides}):Response.json(receipt)
  }}
 return {sent,receipt,read:()=>saved,run:extra=>deliver({...opts,draft:structuredClone(saved),...extra})}
}
test('sync tags reject foreign databases and malformed workspace IDs',()=>{
 assert.equal(parse(tag('live',ws)).workspace,ws)
 for(const value of [tag('rehearsal',ws),tag('staff','../'+ws),'other'])assert.equal(parse(value),null)
})
test('a matching audio receipt clears exactly one draft',async()=>{
 const s=scenario()
 assert.equal(await s.run(),'delivered')
 assert.equal(s.read(),null)
 assert.deepEqual(s.sent,['/api/list','/api/worker'])
})
for(const [label,options] of Object.entries({expired:{now:4000000},damaged:{valid:()=>false},partial:{draft:{partial:true,delivery:grant(10000)}},unconsented:{draft:{}}})){
 test('no upload for '+label,async()=>{
  const s=scenario()
  await s.run(options)
  assert.deepEqual(s.sent,[])
  assert.ok(s.read())
 })
}
for(const fields of [{workspace:'b'.repeat(24)},{role:'farmer'},{live:false},{online:false}]){
 test('stop before POST when '+Object.keys(fields)[0]+' changes',async()=>{
  const s=scenario(fields)
  assert.equal(await s.run(),'paused')
  assert.deepEqual(s.sent,['/api/list'])
 })
}
test('a prior matching case recovers the receipt without another upload',async()=>{
 const s=scenario({cases:[scenario().receipt]})
 s.read().delivery.state='sending'
 assert.equal(await s.run(),'delivered')
 assert.deepEqual(s.sent,['/api/list'])
})
test('uncertain outcome never silently replays a possibly charged upload',async()=>{
 const s=scenario()
 s.read().delivery.state='sending'
 assert.equal(await s.run(),'paused')
 assert.deepEqual(s.sent,['/api/list'])
})
test('honor Retry-After and stop retries after the permitted window',async()=>{
 const s=scenario()
 const request=async()=>new Response(null,{status:429,headers:{'retry-after':'30'}})
 assert.equal(await s.run({request}),'queued')
 assert.equal(s.read().delivery.next,40000)
 assert.equal(await s.run({now:39999}),'queued')
 assert.equal(s.sent.length,0)
 assert.equal(await s.run({now:4000000}),'paused')
})
test('no retry for shared ceiling and no retry timestamp',async()=>{
 const s=scenario()
 assert.equal(await s.run({request:async()=>new Response(null,{status:429})}),'paused')
})
test('missing acknowledgement retains the draft even after HTTP 200',async()=>{
 const s=scenario()
 assert.equal(await s.run({request:async path=>Response.json(path==='/api/list'?{live:true,workspace:ws,role:'worker',online:true,cases:[]}:{...s.receipt,id:'wrong'})}),'paused')
 assert.equal(s.read().id,'case1')
})
test('manifest contains actual Android launcher sizes and offline launch route',()=>{
 const m=JSON.parse(readFileSync('docs/manifest.webmanifest','utf8'))
 assert.equal(m.display,'standalone')
 assert.ok(readFileSync('docs/sw.js','utf8').includes(m.start_url))
 for(const n of [192,512]){
  const icon=m.icons.find(x=>x.sizes===n+'x'+n)
  const raw=readFileSync('docs/'+icon.src)
  assert.equal(raw.readUInt32BE(16),n)
  assert.equal(raw.readUInt32BE(20),n)
 }
})
test('all 25 stage labels have Hindi and Telugu translations',()=>{
 const labels=readFileSync('vercel/api/workflow.mjs','utf8').match(/const stages=\[(.*?)\]/)[1].split(',').map(x=>x.slice(1,-1))
 const catalog=readFileSync('docs/ui.js','utf8').split(/\r?\n/)
 assert.equal(labels.length,25)
 for(const label of labels){
  const row=catalog.find(x=>x.startsWith(label+'|'))
  assert.match(row.split('|')[1],/[\u0900-\u097f]/)
  assert.match(row.split('|')[2],/[\u0c00-\u0c7f]/)
 }
})

test('offline preflight respects HTTP dates and refuses malformed deadlines',async()=>{
 const s=scenario()
 const denied=value=>async()=>new Response(null,{status:429,headers:{'retry-after':value}})
 assert.equal(await s.run({request:denied(new Date(80000).toUTCString())}),'queued')
 assert.equal(s.read().delivery.next,80000)
 assert.equal(await s.run({now:79999}),'queued')
 assert.deepEqual(s.sent,[])
 assert.equal(await s.run({now:80000,request:denied('1.5')}),'paused')
})
