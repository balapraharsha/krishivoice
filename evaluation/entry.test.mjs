import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
test('KV-03 first hero action launches the no-credit workflow locally',()=>{
 const page=readFileSync('docs/index.html','utf8')
 const hero=page.split('<section class="hero">')[1].split('</section>')[0]
 assert.equal(hero.match(/href="([^"]+)"/)[1],'./workflow-runner?demo=1')
 assert.ok(!hero.includes('?staff='))
})
test('KV-13 privacy links use explicit AA foreground and background',()=>{
 const html=readFileSync('docs/desk.html','utf8')
 const lum=hex=>hex.match(/../g).map(x=>parseInt(x,16)/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4).reduce((n,v,i)=>n+v*[.2126,.7152,.0722][i],0)
 const fg=html.match(/#privacy a\{color:#(\w{6})/)[1]
 const bg=html.match(/#privacy\{background:#(\w{6})/)?.[1]||'ffffff'
 assert.ok((lum(fg)+.05)/(lum(bg)+.05)>=4.5)
})

import {runInNewContext} from 'node:vm'
test('KV-14 use the localized button text as the accessible name',()=>{
 assert.doesNotMatch(readFileSync('docs/desk.html','utf8'),/id="promptAudio"[^>]*aria-label=/)
})
test('KV-15 present report values ahead of raw JSON and name stages accurately',()=>{
 const page=readFileSync('docs/workflow.html','utf8')
 assert.match(page,/<table id="caseTable"[\s\S]*<details><summary>Technical JSON/)
 const coordinator=readFileSync('vercel/api/workflow.mjs','utf8')
 for(const title of ['Case uniqueness and priority','Transcript received'])assert.ok(coordinator.includes(title))
})
test('KV-25 rehearsal retains the finding through resolution and clears it on reopen',()=>{
 let items='[]'
 const sandbox=runInNewContext(readFileSync('docs/messages.js','utf8')+';'+readFileSync('docs/sandbox.js','utf8')+';sandbox',{
  location:{hostname:'localhost'},KV:{'en-IN':{source:'Rice leaves yellow',crop:'Rice',part:'leaves'}},
  localStorage:{getItem:()=>items,setItem:(k,v)=>items=v}
 })
 const act=(action,role)=>sandbox({action,id:'1',lang:'en-IN',facts:{crop:'Rice',symptoms:'yellow'},...(action==='approve'?{template:'received'}:{note:'Reviewed'})},role)
 act('sample','worker');act('confirm','worker');act('assign','supervisor');act('verify','expert')
 act('approve','expert');act('acknowledge','farmer')
 assert.equal(act('resolve','supervisor').finding,'verify')
 assert.equal(act('reopen','farmer').finding,undefined)
})

test('KV-19 activation removes only old KrishiVoice shell caches',async()=>{
 const src=readFileSync('docs/sw.js','utf8')
 const active=src.match(/const shell='([^']+)'/)[1]
 const deleted=[]
 const self={addEventListener(){},clients:{claim(){}}}
 runInNewContext(src,{self,importScripts(){},caches:{
  keys:async()=>['krishivoice-v28',active,'foreign-v28'],delete:async name=>deleted.push(name)
 }})
 await self.onactivate({waitUntil:p=>p})
 assert.deepEqual(deleted,['krishivoice-v28'])
})

test('KV-12 one demo path and descriptive public evidence labels',()=>{
 const page=readFileSync('docs/index.html','utf8')
 assert.match(page,/More ways to explore/)
 assert.doesNotMatch(page,/Watch the demo/)
 for(const file of ['evaluation.html','showcase.html'])assert.doesNotMatch(readFileSync('docs/'+file,'utf8'),/Phase [89]/)
 assert.match(readFileSync('docs/showcase.js','utf8'),/Odia/)
})