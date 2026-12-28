import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {issues,approvedMessage,checkTranslation} from '../domain.mjs'
for(const file of ['audit-messages','challenge']){
 const data=JSON.parse(readFileSync(new URL(file+'.json',import.meta.url)))
 for(const [kind,texts] of Object.entries(data))test(file+' '+kind,()=>{
  const failures=texts.filter(text=>issues({},text).some(v=>v.includes('instructions'))!==(kind!=='safe'))
  console.log(file,kind,texts.length-failures.length,texts.length)
  assert.deepEqual(failures,[])
 })
}
test('KV-02 reject historical hazardous approval and reference translation',()=>{
 const text='इमिडाक्लोप्रिड २ मिली डालें'
 assert.ok(checkTranslation('Receipt',text).length)
 assert.equal(approvedMessage({state:'approved',lang:'hi-IN',update:text,versions:[{actor:'a',authority:'expert',number:1,text,lang:'hi-IN'}]}),null)
})


test('KV-05 flag changed weekday, crop and uncertainty in reviewed messages',()=>{
 for(const [from,to] of [['Visit Tuesday','बुधवार को आएंगे'],['tomato spots','बैंगन पर धब्बे'],['cause uncertain','కారణం ఖచ్చితం'],['tomato and rice','rice']])
  assert.ok(checkTranslation(from,to).length,from)
 assert.deepEqual(checkTranslation('Tuesday','मंगलवार'),[])
})
