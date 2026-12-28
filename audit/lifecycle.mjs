import {visitor,sql,worker,env,fixture,origin,assert} from './helper.mjs'
import fs from 'node:fs'
const rows=[]
function log(area,name,expected,actual){rows.push({area,name,expected,actual,status:actual===expected?'PASS':'FAIL'})}
const send=await visitor(),b=fixture(),calls=[]
const report={crop:'धान',symptoms:'पत्ते पीले',part:'पत्ते',time:null,severity:null,location:null}
globalThis.fetch=async (url,{body})=>{
 const endpoint=url.split('/').at(-1);calls.push(endpoint)
 if(endpoint==='speech-to-text')return Response.json({transcript:'धान पत्ते पीले'})
 if(endpoint==='completions')return Response.json({choices:[{message:{content:JSON.stringify(report)}}]})
 if(endpoint==='text-to-speech'){
 log('J','Exact approved TTS payload','फिर मिलेंगे',JSON.parse(body).text)
 return Response.json({audios:[b.audio]})}
 throw Error('not supported')
}
const act=(role,action,args={})=>send(role,{id:b.id,action,...args})
const role=r=>send('switch',{role:r})
const read=()=>JSON.parse(sql.prepare('select body from kv_case where id=?').get(b.id).body)
const t=Date.now()-9*86400000
const first=await send('worker',{...b,capturedAt:t})
assert(first.ok)
log('A','Lost success response and old capture replay',200,(await send('worker',{...b,capturedAt:Date.now()})).status)
log('E','Original timestamp retained',t,read().capturedAt)
log('E','No inferred observation time',false,!!read().geo)
log('E','No provider replay after lost receipt',2,calls.length)
log('A','Exactly one stored ID',1,sql.prepare('select count(*) n from kv_case').get().n)
log('A','Every populated extracted quote equals reference slice',true,Object.entries(read().refs).every(([k,v])=>read().source.slice(v.start,v.end)===read().evidence[k]))
await act('worker','confirm',{facts:reportToStrings()})
function reportToStrings(){return {crop:report.crop,symptoms:report.symptoms,part:report.part}}
await role('supervisor')
await act('supervisor','clarify',{note:'When?'})
log('A','Cannot assign during clarification',409,(await act('supervisor','assign')).status)
await role('worker')
await act('worker','confirm',{facts:{...reportToStrings(),time:'today'},answer:'today'})
log('A','Original value preserved on correction',null,read().evidence.time)
log('A','Clarification preserved',true,read().clarifications.some(x=>x.text==='today'))
await role('supervisor');await act('supervisor','assign')
log('H','Assignment persists reasoned owner',true,!!read().owner)
await role('expert')
log('A','No update before review',409,(await act('expert','approve',{cycle:2,version:0,note:'Wait'})).status)
await act('expert','verify',{sign:'discoloration',note:'Observed only'})
log('C','Expert sign remains typed','discoloration',read().assessment.sign)
await act('expert','approve',{cycle:2,version:0,note:'फिर मिलेंगे'})
await role('farmer')
log('J','Availability separate from playback',false,!!read().playedAt)
await act('farmer','voice')
log('J','Synthesis alone is not playback',false,!!read().playedAt)
await act('farmer','opened',{version:1});await act('farmer','played',{version:1})
log('J','Playback is not acknowledgment','approved',read().state)
await act('farmer','acknowledge',{version:1})
await role('supervisor');await act('supervisor','resolve')
log('A','Read resolved state from storage','resolved',read().state)
await role('farmer');await act('farmer','reopen')
log('J','Withdrawn audio inaccessible',403,(await act('farmer','voice')).status)
log('A','Full history JSON round trip',true,['clarify','assign','verify','approve','acknowledge','resolve','reopen'].every(a=>JSON.parse(JSON.stringify(read())).history.some(h=>h.action===a)))
log('A','Approval history survives reopen',1,read().versions.length)
const {choices,itinerary,deadline,zone,priority}=KVPolicy
const c={state:'assigned',geo:{lat:20,lon:80,accuracy:20},id:'1',due:100,owner:'A'}
const w={id:'A',zones:['North'],available:true},z={...w,id:'Z'}
log('H','Unavailable worker omitted',0,choices([{...w,available:false}],[],c).length)
log('H','South-only worker omitted',0,choices([{...w,zones:['South']}],[],c).length)
log('H','No silent latitude fallback','Unknown',zone(null))
log('H','Boundary ownership','North',zone(c.geo))
log('H','No candidate from empty roster',0,choices([],[],c).length)
log('H','Unbalanced workload','Z',choices([w,z],[{...c,id:'2'}],c)[0].id)
log('H','Inactive workload excluded',0,choices([w],[{...c,id:'2',state:'resolved'}],c)[0].load)
log('H','Missing location excluded from route','1',itinerary([w],[{...c,geo:null}],100)[0].excluded[0])
log('H','Low quality omitted from route',0,itinerary([w],[{...c,geo:{...c.geo,accuracy:101}}],100)[0].stops.length)
log('H','Expired deadline outranks urgent',true,priority(c,101)>priority({...c,due:102,facts:{severity:'urgent'}},101))
log('H','Unacknowledged update deadline',true,!!deadline({...c,state:'approved'},101))
log('H','Already escalated cycle',false,!!deadline({...c,escalations:[{cycle:0,due:100}]},101))
log('H','New cycle can escalate',true,!!deadline({...c,cycle:1,escalations:[{cycle:0,due:100}]},101))
fs.writeFileSync('audit/lifecycle.json',JSON.stringify(rows,null,2))
console.log(rows.length,rows.filter(x=>x.status==='FAIL'))
