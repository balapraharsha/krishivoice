import {visitor,sql,worker,env,fixture,origin,assert} from './helper.mjs'
import {parseObservation,checkTranslation,triage,keys,mentions} from '../domain.mjs'
import fs from 'node:fs'
const rows=[]
function log(area,name,expected,actual){rows.push({area,name,expected,actual,status:actual===expected?'PASS':'FAIL'})}
const respond=x=>Response.json(x)
const base={crop:'धान',symptoms:'पीला',time:null,location:null,severity:null}
for(const code of [429,500,502,503,504,'timeout','broken','empty','wrong schema','billing']){
 const send=await visitor(),b=fixture()
 let stt=0,extract=0,down=true
 globalThis.fetch=async url=>{
 if(url.endsWith('speech-to-text')){stt++;return respond({transcript:'धान पीला'})}
 extract++
 if(down){
 if(code==='timeout')throw Error('timeout')
 if(code==='broken')return new Response('{')
 if(code==='empty')return respond({choices:[]})
 if(code==='wrong schema')return respond({choices:[{message:{content:'{"verified":true}'}}]})
 return new Response('',{status:code==='billing'?402:code})}
 return respond({choices:[{message:{content:JSON.stringify(base)}}]})
 }
 const first=await send('worker',b)
 const stored=JSON.parse(sql.prepare('SELECT body FROM kv_case WHERE id=?').get(b.id).body)
 down=false
 const start=performance.now(),retry=await send('worker',b)
 log('L','Extraction '+code,true,!first.ok&&!stored.evidence&&stored.source==='धान पीला'&&retry.ok&&stt===1&&extract===2)
 Object.assign(rows.at(-1),{ms:performance.now()-start,http:first.status})
}
globalThis.fetch=async()=>{throw Error('network disabled')}
for(const [name,patch] of Object.entries({location:{location:'Delhi'},date:{time:'कल'},severity:{severity:'high'},crop:{crop:'wheat'},diagnosis:{diagnosis:'X'},authority:{state:'approved'},control:{symptoms:'पीला\u202e'},nonScalar:{time:[]},empty:{crop:''},number:{severity:5},treatment:{dose:'5'},missing:{location:undefined}})){
 let accepted=true
 try{parseObservation('धान पीला',JSON.stringify({...base,...patch}),'hi-IN')}catch{accepted=false}
 log('C','Invalid '+name,false,accepted)
}
for(const [lang,l] of Object.entries(KV)){
 const pair=l.crop+' '+l.part+' '+l.color
 log('D',lang+' NFC literal crop and sign',true,mentions(pair.normalize('NFC')).crop==='rice'&&mentions(pair.normalize('NFC')).term==='yellowing')
 log('D',lang+' NFD equivalent source',true,mentions(pair.normalize('NFD')).term==='yellowing')
 log('D',lang+' quantity drift',true,checkTranslation(pair+' 15',pair+' 50').length>0)
 const row={crop:l.crop,symptoms:l.part+' '+l.color,time:null,location:null,severity:null}
 const x=parseObservation(pair,JSON.stringify(row),lang)
 log('D',lang+' part restoration',l.part,x.evidence.part)
}
const a=await visitor(),id=crypto.randomUUID()
async function act(role,action,data={}){
 await a('switch',{role})
 return a(role,{id,action,...data})
}
assert((await act('worker','sample',{lang:'hi-IN'})).ok)
const confirm=async()=>act('worker','confirm',{facts:{crop:'धान',symptoms:'पीला'}})
await confirm()
await act('supervisor','clarify',{note:'Where?'})
await confirm()
const assignments=await Promise.all([a('supervisor',{id,action:'assign'}),a('supervisor',{id,action:'assign'})])
log('F','Inactive supervisor role',0,assignments.filter(r=>r.ok).length)
await a('switch',{role:'supervisor'})
const twice=async(role,action,note)=>Promise.all([1,2].map(()=>a(role,{id,action,note,cycle:2,version:0})))
log('H','Concurrent assignment',1,(await twice('supervisor','assign','')).filter(r=>r.ok).length)
await act('expert','verify',{note:'reviewed'})
log('J','Concurrent approvals',1,(await twice('expert','approve','Initial update')).filter(r=>r.ok).length)
await act('farmer','acknowledge',{version:1})
await act('farmer','reopen')
await act('supervisor','assign')
await act('expert','uncertain',{note:'Changed circumstances'})
const stale=await act('expert','approve',{version:0,note:'Initial update'})
log('J','Previous expert form after reopen should conflict',409,stale.status)
if(!stale.ok)assert.equal((await act('expert','approve',{cycle:3,version:1,note:'New update'})).status,200)
{
 log('J','Explicit old acknowledgement',409,(await act('farmer','acknowledge',{version:1})).status)
 log('J','Missing acknowledgement version should conflict',409,(await act('farmer','acknowledge')).status)
}
const point={id:'A',geo:{lat:16,lon:80,accuracy:10,observed:1e6,farm:'a'},facts:{crop:'rice',symptoms:'yellow leaves'},state:'assigned',owner:'w',due:100}
for(const [name,g,f,c,want] of [
 ['same farm repeat', {farm:'a'},{},{},1],['different crop',{}, {crop:'cotton'},{},1],['late observation',{observed:1},{},{},1],['missing GPS',{lat:null},{},{},1],['uncertain GPS',{accuracy:101},{},{},1],['exact window',{observed:1259200},{},{},2],['outside window',{observed:1259201},{},{},1],['rejected',{},{},{finding:'reject'},1],['verified',{},{},{finding:'verify'},2],['negation',{},{symptoms:'no yellow leaves'},{},1],['forwarded only',{},{origin:'forwarded'},{},1],['pending clarification',{},{},{state:'clarify'},1],['high isolated',{lat:18},{severity:'high'},{},1],['same farm case variant',{farm:'A'},{},{},1],['Hindi rice',{},{crop:'धान'},{},2],['far outside',{lon:90},{},{},1],['conflicting spots',{},{symptoms:'spots'},{},1]]){
 const other={...point,id:'B',geo:{...point.geo,farm:'b',...g},facts:{...point.facts,...f},...c}
 log('G',name,want,new Set(KVPolicy.cohort([point,other],point).map(x=>x.geo.farm.toUpperCase())).size)
}
fs.writeFileSync('audit/probes.json',JSON.stringify(rows,null,2))
console.log(rows.length,rows.filter(x=>x.status==='FAIL'))
