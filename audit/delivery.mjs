import {visitor,fixture,env,sql,assert} from './helper.mjs'
import fs from 'node:fs'
const rows=[]
function check(name,expected,actual){rows.push({area:'J',name,expected,actual,status:actual===expected?'PASS':'FAIL'})}
const send=await visitor(),id=crypto.randomUUID()
const act=(r,action,args={})=>send(r,{id,action,...args}),role=r=>send('switch',{role:r})
const read=()=>JSON.parse(sql.prepare('select body from kv_case where id=?').get(id).body)
await act('worker','sample',{lang:'hi-IN'})
await act('worker','confirm',{facts:{crop:'धान',symptoms:'पीले'}})
await role('supervisor');await act('supervisor','assign')
await role('expert');await act('expert','reject',{note:'Needs visit'})
await act('expert','approve',{cycle:1,version:0,note:'Please call'})
await role('farmer')
check('Stale open',409,(await act('farmer','opened',{version:0})).status)
check('Unversioned playback receipt',409,(await act('farmer','played')).status)
check('Missing recording consent',409,(await act('farmer','voiceAck',{version:1,confirmed:true,audio:fixture().audio})).status)
check('Unconfirmed recording',409,(await act('farmer','voiceAck',{version:1,consent:true,audio:fixture().audio})).status)
check('Too short and silent recording',422,(await act('farmer','voiceAck',{version:1,consent:true,confirmed:true,audio:fixture().audio})).status)
check('Invalid receipts preserve approval','approved',read().state)
let calls=0
globalThis.fetch=async()=>{
 calls++
 return calls===1?new Response('',{status:503}):Response.json({audios:calls===2?[]:calls===3?['not audio']: [fixture().audio]})
}
check('Unavailable synthesis',502,(await act('farmer','voice')).status)
check('Approved text survives failed synthesis','Please call',read().update)
check('Empty audio response',502,(await act('farmer','voice')).status)
check('Undecodable audio refused',502,(await act('farmer','voice')).status)
const retry=await (await act('farmer','voice')).json()
check('Fresh synthesis after corrupt provider audio',true,fixture().audio===retry.audio)
check('No automatic confirmation after corrupt audio','available-in-desk',read().delivery)
fs.writeFileSync('audit/delivery.json',JSON.stringify(rows,null,2))
console.log(rows.length,rows.filter(x=>x.status==='FAIL'))
