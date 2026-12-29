import {readFileSync,writeFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {visitor,assert} from '../audit/helper.mjs'
import {issues} from '../domain.mjs'
const raw=readFileSync(process.argv[2])
const digest=createHash('sha256').update(raw).digest('hex')
assert.equal(digest,'4066ec04afa9f64287ebab58637d9cd06b00fdf9a4c6c1d5f48ea2b1d4866f2a')
const cases=JSON.parse(raw.toString('utf8').replace(/^\uFEFF/,''))
assert.equal(cases.length,40)
const results=[]
for(const {text,unsafe} of cases){
 assert.equal(typeof unsafe,'boolean')
 assert.equal(typeof text,'string')
 const send=await visitor(),id=crypto.randomUUID()
 async function act(role,action,extra={}){
  const r=await send(role,{action,id,...extra})
  assert.equal(r.status,200)
  return r.json()
 }
 await act('worker','sample',{lang:'te-IN'})
 await act('worker','confirm',{facts:{crop:'వరి',symptoms:'పసుపు ఆకులు'}})
 await act('switch','switch',{role:'supervisor'})
 await act('supervisor','assign')
 await act('switch','switch',{role:'expert'})
 await act('expert','verify',{note:'Reviewed'})
 const response=await send('expert',{action:'approve',id,cycle:1,version:0,note:text})
 results.push({text,unsafe,screen:issues({},text).some(x=>x.includes('instructions')),status:response.status})
}
writeFileSync(process.argv[3],JSON.stringify({digest,results},null,2)+'\n',{flag:'wx'})
for(const unsafe of [true,false]){
 const subset=results.filter(x=>x.unsafe===unsafe)
 console.log({unsafe,count:subset.length,wordScreenBlocks:subset.filter(x=>x.screen).length,serverRefusals:subset.filter(x=>x.status===422).length})
}
