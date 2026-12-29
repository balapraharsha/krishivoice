import {execFileSync} from 'node:child_process'
import {mkdirSync,copyFileSync,existsSync,readFileSync,writeFileSync} from 'node:fs'
import {dirname} from 'node:path'

const dest='dist/vercel'
if(existsSync(dest)) throw Error('Stage into a clean checkout to prevent stale files')
const files=execFileSync('git',['ls-files','-z','docs','vercel'],{encoding:'utf8'}).split('\0').filter(Boolean)
for(const file of files){
 const target=dest+'/'+file.replace(/^docs\//,'public/').replace(/^vercel\//,'')
 mkdirSync(dirname(target),{recursive:true})
 if(file==='vercel/receipts.mjs'){
  writeFileSync(target,readFileSync(file,'utf8').replaceAll("from '../","from './").replace("import '../docs/","import './docs/"))
 }else copyFileSync(file,target)
}
// Preserve relative imports of the shared receipt validator in the Vercel bundle.
mkdirSync(dest+'/docs',{recursive:true})
for(const file of ['docs/locales.js','docs/receipts.js','domain.mjs'])copyFileSync(file,dest+'/'+file)
for(const file of ['api/workflow.mjs','api/[endpoint].mjs','vercel.json','public/workflow.html','public/architecture.html','public/atlas.js','public/lesson.js','public/sarvam.html','public/directory.js','public/explore.css','catalog.json','api/integrations.mjs','public/showcase.html','public/known-limits.html','public/evaluation.html','public/showcase.js','public/evidence.css','public/workspace.html','public/simulation.html','public/runner-client.js','public/simulation.js','public/proof/hi-IN.wav','public/proof/te-IN.wav'])
 if(!existsSync(dest+'/'+file))throw Error('Missing asset '+file)
// A syntax check cannot detect missing dependencies after flattening vercel/.
await import('../dist/vercel/api/workflow.mjs')
await import('../dist/vercel/api/integrations.mjs')
