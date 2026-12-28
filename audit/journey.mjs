import {worker,env,sql,origin,assert} from './helper.mjs'
import {createRequire} from 'node:module'
import {readFileSync,mkdtempSync} from 'node:fs'
import {resolve} from 'node:path'
import {tmpdir} from 'node:os'
import {keys} from '../domain.mjs'
process.chdir(new URL('../',import.meta.url).pathname.slice(1))
const {chromium}=createRequire(resolve('../kv-browser-test/package.json'))('playwright-core')
const profile=mkdtempSync(resolve(tmpdir(),'kv-audit-'))
const live=process.argv.includes('--live-mode')
const calls=[]
const facts={...Object.fromEntries(keys.map(k=>[k,null])),crop:'धान',part:'पत्तियाँ',symptoms:'पत्तियाँ पीली हैं'}
globalThis.fetch=async url=>{
 const service=url.split('/').at(-1)
 calls.push(service)
 if(service==='speech-to-text')return Response.json({transcript:'धान की पत्तियाँ पीली हैं'})
 if(service==='completions')return Response.json({choices:[{message:{content:JSON.stringify(facts)}}]})
 assert.equal(service,'text-to-speech')
 return Response.json({audios:[readFileSync('docs/proof/hi-IN-farmer.wav','base64')]})
}
let ctx,p,lost=true
async function launch(){
 ctx=await chromium.launchPersistentContext(profile,{channel:'msedge',serviceWorkers:'block',permissions:['microphone'],args:['--use-fake-device-for-media-stream','--use-fake-ui-for-media-stream','--use-file-for-fake-audio-capture='+resolve('docs/proof/hi-IN.wav')]})
 p=ctx.pages()[0]
 p.setDefaultTimeout(9000)
 p.on('dialog',d=>d.accept())
 await ctx.route('**/*',async r=>{
 const req=r.request(),url=req.url()
 if(!url.startsWith(origin+'/'))return r.abort()
 const f=new URL(url).pathname.slice(1)
 if(!f.startsWith('api/'))return r.fulfill({path:'docs/'+f})
 const body=req.postData()||undefined,headers=await req.allHeaders()
 if(body)headers['content-length']=String(Buffer.byteLength(body))
 const res=await worker.fetch(new Request(url,{method:req.method(),headers,body}),env)
 if(body&&JSON.parse(body).action==='sync'&&lost&&res.ok){lost=false;console.log('dropping committed receipt');return r.abort()}
 await r.fulfill({status:res.status,headers:Object.fromEntries(res.headers),body:await res.text()})
 })
 await p.goto(origin+'/desk.html'+(live?'?live':''))
 if(live)await p.check('#allowLive')
 await p.locator('#provider').filter({hasText:'Sarvam'}).waitFor()
}
async function click(s){await p.locator(s).first().click();await p.waitForFunction(()=>document.body.getAttribute('aria-busy')!=='true')}
const role=r=>click('[data-role='+r+']'),act=a=>click('[data-action='+a+']'),note=t=>p.fill('textarea[aria-label="Review notes or update"]',t)
try{
 await launch()
 await ctx.setOffline(true);await p.selectOption('#lang','hi-IN');await click('#record')
 await p.getByText(/Stop & save/).waitFor();await p.waitForTimeout(2100);await click('#record')
 await p.locator('[data-sync]').waitFor()
 const id=await p.locator('[data-sync]').getAttribute('data-sync')
 await ctx.close();await launch()
 assert.equal(await p.locator('[data-sync]').getAttribute('data-sync'),id)
 await click('[data-sync]');assert(!lost)
 await click('[data-sync]')
 assert.equal(await p.locator('[data-sync]').count(),0)
 assert.equal(sql.prepare('SELECT count(*) n FROM kv_case').get().n,1)
 console.log('restored recording and retried once, one persisted case',calls)
 await act('confirm');await role('supervisor');await note('When?');await act('clarify')
 await role('worker');await p.fill('#cases .grid input[name=time]','today');await p.fill('[data-answer]','today');await act('confirm')
 await role('supervisor');await act('assign');await role('expert')
 await note('Observed discoloration');await act('verify');await note(KV['hi-IN'].update);await act('approve')
 await role('farmer');await act('opened');await act('voice')
 await p.locator('audio').first().evaluate(a=>{a.muted=true;return a.play()})
 await p.getByText(/Playback completed/).first().waitFor({timeout:20000})
 await act('acknowledge');await role('supervisor');await act('resolve')
 await p.reload();if(live)await p.check('#allowLive');await p.getByRole('heading',{name:/resolved/}).waitFor()
 await role('farmer');await act('reopen');await role('worker')
 const download=p.waitForEvent('download')
 await click('[data-tool=json]')
 const result=JSON.parse(readFileSync(await (await download).path()))
 assert.equal(result.id,id);assert.equal(result.state,'confirmed')
 assert.deepEqual(calls,['speech-to-text','completions','text-to-speech'])
 console.log('export after reopen',result.history.map(h=>h.action).join(','),calls)
 assert.equal(result.history.at(-1).action,'reopen')
}finally{await ctx.close()}
