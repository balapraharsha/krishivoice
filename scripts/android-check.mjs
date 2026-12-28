import {chromium} from 'playwright-core'
import {execFileSync} from 'node:child_process'
import {writeFileSync} from 'node:fs'
import {setTimeout as wait} from 'node:timers/promises'
import assert from 'node:assert/strict'

const adb=(...args)=>execFileSync('adb',args,{encoding:'utf8'})
function screen(name){
 writeFileSync('android-'+name+'.png',execFileSync('adb',['exec-out','screencap','-p'],{maxBuffer:8000000}))
}
try{
 for(let i=0;i<12;i++){
  await wait(2800)
  const tabs=await fetch('http://127.0.0.1:9222/json/list').then(r=>r.json()).catch(()=>[])
  if(tabs.some(t=>t.url.startsWith('https://krishivoice-vercel.vercel.app/')))break
  if(i%6===0)adb('shell','am','start','-a','android.intent.action.VIEW','-d','https://krishivoice-vercel.vercel.app/desk.html?rehearse','com.android.chrome')
  const xml=adb('shell','uiautomator dump /data/local/tmp/view.xml >/dev/null && cat /data/local/tmp/view.xml || echo waiting')
  if(!xml.includes('<node')){
   console.log('Waiting for Android UI',xml.slice(0,80))
   continue
  }
  const nodes=xml.match(/<node [^>]+>/g)||[]
  console.log(nodes.map(x=>x.match(/text="([^"]{1,50})"/)?.[1]).filter(Boolean).slice(-12))
  const target=nodes.find(n=>/text="(No thanks|Skip|Use without an account|Not interested|I agree|Don’t allow|Only this time|Continue without an account|Not now|Accept &amp; continue|Got it|Continue|Just once)"/i.test(n))
  const coords=target?.match(/bounds="\[(\d+),(\d+)\]\[(\d+),(\d+)\]"/)?.slice(1).map(Number)
  if(coords)adb('shell','input','tap',String((coords[0]+coords[2])>>1),String((coords[1]+coords[3])>>1))
 }
 screen('chrome')
 const endpoint=await (await fetch('http://127.0.0.1:9222/json/version')).json()
 const browser=await chromium.connectOverCDP(endpoint.webSocketDebuggerUrl||'ws://127.0.0.1:9222/devtools/browser')
 const page=browser.contexts()[0].pages().find(p=>p.url().startsWith('https://krishivoice-vercel.vercel.app/'))
 assert(page,'Chrome did not load KrishiVoice')
 const errors=[]
 page.on('pageerror',e=>errors.push(e.name))
 await page.waitForSelector('#interface select',{timeout:18000})
 await page.evaluate(()=>Promise.race([navigator.serviceWorker.ready.then(()=>true),new Promise((_,reject)=>setTimeout(()=>reject(Error('no active worker')),16000))]))
 const cd=await page.context().newCDPSession(page)
 console.log('Chrome',browser.version(),await cd.send('Page.getInstallabilityErrors').catch(()=>null))
 for(const lang of ['te','hi','en']){
  await page.selectOption('#interface select',lang)
  await wait(400)
  await page.screenshot({path:'android-'+lang+'.png'})
  assert.equal(await page.evaluate(()=>document.documentElement.lang),lang)
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth),0)
 }
 adb('shell','svc','wifi','disable')
 adb('shell','svc','data','disable')
 await wait(2500)
 await page.reload({waitUntil:'domcontentloaded'})
 await page.waitForSelector('#sample')
 await page.click('#sample')
 await page.waitForSelector('[data-action=confirm]')
 await page.screenshot({path:'android-offline.png'})
 console.log('Android offline synthetic case, online flag',await page.evaluate(()=>navigator.onLine))
 assert.deepEqual(errors,[])
 await browser.close()
}finally{screen('final')}
