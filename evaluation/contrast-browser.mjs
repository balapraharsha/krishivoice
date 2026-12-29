// Public read-only contrast check. Dependencies are installed outside the repository.
import {createRequire} from 'node:module'
import {resolve} from 'node:path'
import assert from 'node:assert/strict'
const req=createRequire(resolve(process.env.KV_BROWSER_DIR,'package.json'))
const {chromium}=req('playwright-core')
const sharp=req('sharp')
const s={url:'https://krishivoice-vercel.vercel.app'},b=await chromium.launch({channel:'msedge'})
try{
 for(const width of [390,768,1440]){
 const p=await b.newPage({viewport:{width,height:940}})
 const h=await (await p.request.get(s.url+'/api/health')).json()
 assert.equal(h.database,'ok')
 console.log(h.version,h.remainingMilli)
 await p.goto(s.url+'/simulation')
 await p.waitForSelector('#play:enabled')
 assert.equal(await p.getByRole('group',{name:'Stakeholder',exact:true}).count(),1)
 const el=p.locator('#intro')
 if(process.env.KV_SHOTS)await el.screenshot({path:resolve(process.env.KV_SHOTS,'liveintro'+width+'.png')})
 assert.ok(await el.evaluate(n=>[...n.children].every(child=>getComputedStyle(child).color==='rgb(255, 255, 255)')))
 await el.evaluate(n=>{for(const child of n.children)child.style.visibility='hidden'})
 const {data,info}=await sharp(await el.screenshot()).removeAlpha().raw().toBuffer({resolveWithObject:true})
 let max=0
 for(let y=20;y<info.height-10;y++)for(let x=12;x<info.width-12;x++){
 const i=(y*info.width+x)*3
 let lum=0
 for(let j=0;j<3;j++){const v=data[i+j]/255;lum+=[.2126,.7152,.0722][j]*(v<=.04045?v/12.92:((v+.055)/1.055)**2.4)}
 max=Math.max(max,lum)
 }
 const ratio=1.05/(max+.05)
 console.log(width,ratio)
 assert.ok(ratio>=4.5)
 await p.close()
 }
}finally{await b.close()}
