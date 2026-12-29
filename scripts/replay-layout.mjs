import {stack} from '../scripts/local-stack.mjs'
import {createRequire} from 'node:module'
import {resolve} from 'node:path'
import fs from 'node:fs'
import assert from 'node:assert/strict'
const req=createRequire(resolve(process.env.KV_BROWSER_DIR,'package.json'))
const b=await req('playwright-core').chromium.launch(process.platform==='win32'?{channel:'msedge'}:{})
const server=await stack(process.cwd())
if(!process.env.KV_ISOLATED_REPLAY)throw Error('Use scripts/replay-audit.py')
try{
const lines=fs.readFileSync('audit/d4.log','utf8').trimEnd().split(/\r?\n/)
for(const [i,line] of lines.entries()){
const [name,w,...rest]=line.split(' ')
if(rest.length!==5){lines[i]='';continue}
const p=await b.newPage({viewport:{width:+w,height:880}})
await p.goto(server.url+'/'+(name==='home'?'':name))
await p.evaluate(()=>document.fonts.ready)
lines[i]=[name,w,await p.evaluate(()=>document.documentElement.scrollWidth),'local','na','na','na'].join(' ')
await p.close()
}
fs.writeFileSync('audit/d4.log',lines.join('\n'))
for(const {lang} of JSON.parse(fs.readFileSync('evaluation/public-languages.json')).runs){
const p=await b.newPage({viewport:{width:390,height:880}})
p.setDefaultTimeout(8000)
await p.goto(server.url+'/simulation')
await p.selectOption('#lang',lang)
await p.selectOption('#presentation','quick')
await p.click('#play')
await p.waitForSelector('#exportRun:visible')
const [dl]=await Promise.all([p.waitForEvent('download'),p.click('#exportRun')])
const r=JSON.parse(fs.readFileSync(await dl.path()))
console.log(lang,r.lang,r.caseState,r.events.length,await p.evaluate(()=>document.documentElement.scrollWidth))
await p.close()
}
}finally{await b.close();server.srv.closeAllConnections();server.srv.close()}
