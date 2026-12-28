import {readFileSync,writeFileSync,mkdirSync,existsSync,copyFileSync} from 'node:fs'
const types={'capture.js':'application/javascript','policy.js':'application/javascript','workspace.css':'text/css; charset=utf-8','desk.html':'text/html; charset=utf-8','ops.js':'application/javascript','inspection.json':'application/json','locales.js':'application/javascript','results.js':'application/javascript','index.html':'text/html; charset=utf-8','app.js':'application/javascript','sandbox.js':'application/javascript','sw.js':'application/javascript','icon.svg':'image/svg+xml','manifest.webmanifest':'application/manifest+json'}
for(const name of ['lab.html','proof.js','brand.css','terraces.svg','wordmark-light.svg'])
 types[name]=({'html':'text/html; charset=utf-8',js:'application/javascript',css:'text/css',svg:'image/svg+xml'})[name.split('.').pop()]
types['theme.css']='text/css'
const assets={}
for(const name of ['latin.woff2', 'devanagari.woff2', 'bengali.woff2', 'gurmukhi.woff2', 'gujarati.woff2', 'oriya.woff2', 'tamil.woff2', 'telugu.woff2', 'kannada.woff2', 'malayalam.woff2', 'field.webp']){
 assets['/'+name]=[name.endsWith('.webp')?'image/webp':'font/woff2',readFileSync('docs/'+name,'base64'),true]
}
for(const name of ['inspection.png','cover.png','desk.png','mobile.png','geography.png','document.png','queue.png','timeline.png']){
 if(existsSync('docs/'+name))assets['/'+name]=['image/png',readFileSync('docs/'+name,'base64'),true]
}
for(const [file,type] of Object.entries(types))assets[file==='index.html'?'/':'/'+file]=[type,readFileSync('docs/'+file,'utf8').replace(/^\uFEFF/,'')]
mkdirSync('dist/server',{recursive:true})
writeFileSync('dist/server/index.js',(readFileSync('docs/policy.js','utf8')+'\n'+readFileSync('docs/locales.js','utf8')+'\n'+readFileSync('domain.mjs','utf8').replace(/^import .*$/m,'')+'\n'+readFileSync('worker.mjs','utf8').replace(/^import .*$/gm,'')).replace('/*STATIC*/{}',()=>JSON.stringify(assets)))
if(existsSync('.openai/hosting.json')){
 mkdirSync('dist/.openai',{recursive:true})
 copyFileSync('.openai/hosting.json','dist/.openai/hosting.json')
}
