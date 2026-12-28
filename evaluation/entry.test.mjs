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
