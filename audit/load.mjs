import {worker,env,origin,sql,assert} from './helper.mjs'
import fs from 'node:fs'
globalThis.fetch=()=>{throw Error('offline')}
const results=[]
async function session(){
 const r=await worker.fetch(new Request(origin+'/api/list'),env)
 return r.headers.get('set-cookie').split(';')[0]
}
await session()
for(const n of [100,1000,10000])for(const users of [1,10,25,50,100]){
 const cookies=await Promise.all(Array.from({length:users},session))
 const put=sql.prepare('INSERT INTO kv_case(sid,id,rev,body) VALUES(?,?,0,?)')
 sql.exec('BEGIN')
 for(let i=0;i<n;i++){
 const id=String(i),sid=cookies[i%users].split('=')[1]
 put.run(sid,id,JSON.stringify({id,state:'received',lang:'hi-IN',source:'धान',facts:{crop:'धान'},history:[{action:'sample'}]}))
 }
 sql.exec('COMMIT')
 const db=sql.prepare('SELECT body FROM kv_case WHERE sid=?')
 let t=performance.now()
 for(const c of cookies)db.all(c.split('=')[1])
 const dbMs=(performance.now()-t)/users
 let errors=0,dup=0,lost=0,peak=0
 const times=[],cpu=process.cpuUsage(),start=performance.now()
 for(let pass=0;pass<3;pass++)await Promise.all(cookies.map(async(cookie,j)=>{
 const now=performance.now()
 const r=await worker.fetch(new Request(origin+'/api/list',{headers:{cookie}}),env)
 const body=await r.json()
 if(!r.ok)errors++
 const ids=body.cases.map(c=>c.id)
 dup+=ids.length-new Set(ids).size
 lost+=Math.abs(ids.length-Math.ceil((n-j)/users))
 times.push(performance.now()-now)
 peak=Math.max(peak,process.memoryUsage().rss)
 }))
 const ms=performance.now()-start,used=process.cpuUsage(cpu)
 times.sort((a,b)=>a-b)
 const p=q=>+times[Math.ceil(times.length*q)-1].toFixed(2)
 results.push({n,users,p50:p(.5),p95:p(.95),p99:p(.99),rps:Math.round(times.length*1000/ms),errors,dup,lost,cpuPct:Math.round((used.user+used.system)/(10*ms)),rssMB:Math.round(peak/1048576),dbMs:+dbMs.toFixed(3)})
 sql.exec('DELETE FROM kv_case')
}
fs.writeFileSync('audit/load.json',JSON.stringify(results,null,2))
