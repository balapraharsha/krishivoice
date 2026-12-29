import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync,existsSync} from 'node:fs'
test('KV-10 reviewer documentation links and evidence are available',()=>{
 for(const file of ['README.md','LIMITATIONS.md','API.md']){
  const text=readFileSync(file,'utf8')
  assert.doesNotMatch(text,/<!-- OWNER/)
  for(const [,link] of text.matchAll(/(?:\]\(|src(?:set)?=")([^)"#\s]+)/g)){
   if(!link.includes('://'))assert.ok(existsSync(link),link)
  }
 }
})

import {readdirSync} from 'node:fs'
import {dirname,resolve} from 'node:path'
test('KV-11/26 archive preserves local links without crowding the project root',()=>{
 assert.ok(readdirSync('.').filter(f=>f.endsWith('.md')).length<=13)
 const files=['.','docs-archive','docs-archive/redirects','hackathon','hackathon/build-journal','hackathon/gallery','evaluation','audit','docs','evidence/showcase'].flatMap(dir=>readdirSync(dir).filter(f=>f.endsWith('.md')).map(f=>dir+'/'+f))
 const missing=[]
 for(const file of files){
  for(const [,href] of readFileSync(file,'utf8').matchAll(/(?:\]\(|src(?:set)?=")([^)"#\s]+)/g)){
   if(/^(?:[a-z]+:|\/\/)/i.test(href))continue
   if(!existsSync(resolve(dirname(file),decodeURIComponent(href.split('?')[0]))))missing.push(file+' -> '+href)
  }
 }
 assert.deepEqual(missing,[])
})
test('KV-12 current pages avoid historical totals and stale access claims',()=>{
 for(const file of ['docs/lab.html','docs/index.html','WORKFLOW_RUNNER.md'])
  assert.doesNotMatch(readFileSync(file,'utf8'),/145 automated|needs the unpublished Worker upgrade/)
})

test('KV-10 entry identifies the competition, baseline and blind evidence',()=>{
 const text=readFileSync('README.md','utf8')
 assert.match(text,/Sarvam AI Year-End Hackathon 2026/)
 assert.match(text,/248 Node/)
 assert.match(text,/blind-approval-results.json/)
 assert.doesNotMatch(text,/commit attributions|Phase [0-9]/)
})