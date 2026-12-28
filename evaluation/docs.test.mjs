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
