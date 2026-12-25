import {readFileSync,writeFileSync,mkdirSync,existsSync,copyFileSync} from 'node:fs'
const types={'index.html':'text/html; charset=utf-8','app.js':'application/javascript','sandbox.js':'application/javascript','sw.js':'application/javascript','icon.svg':'image/svg+xml','manifest.webmanifest':'application/manifest+json'}
const assets={}
for(const [file,type] of Object.entries(types))assets[file==='index.html'?'/':'/'+file]=[type,readFileSync('docs/'+file,'utf8').replace(/^\uFEFF/,'')]
mkdirSync('dist/server',{recursive:true})
writeFileSync('dist/server/index.js',readFileSync('worker.mjs','utf8').replace('/*STATIC*/{}',()=>JSON.stringify(assets)))
if(existsSync('.openai/hosting.json')){
 mkdirSync('dist/.openai',{recursive:true})
 copyFileSync('.openai/hosting.json','dist/.openai/hosting.json')
}
