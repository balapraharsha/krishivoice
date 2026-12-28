import test from 'node:test'
import assert from 'node:assert/strict'
import {score} from '../scripts/speech-score.mjs'
const row={id:'S01',lang:'hi-IN',consent:true,reference:'धान ५ बीघा पीला',transcript:'धान 5 पीला',
 expected:{crop:'धान',symptoms:'पीला'},actual:{crop:'धान',symptoms:'पीला'}}
test('KV-23 score missing words and quantities separately without publishing transcripts',()=>{
 const s=score([row,{...row,id:'S02',transcript:'धान 6 बीघा पीला',actual:{crop:'धान',symptoms:null}}])
 assert.equal(s.wer,2/8)
 assert.equal(s.numericExact,1)
 assert.equal(s.symptomExact,1)
 assert.equal(s.cropExact,2)
 assert.equal(JSON.stringify(s).includes('धान'),false)
})
test('KV-23 refuse missing consent, duplicate clips and empty reference',()=>{
 for(const bad of [{consent:false},{reference:''},{id:'name'}])assert.throws(()=>score([{...row,...bad}]))
 assert.throws(()=>score([row,row]))
})
test('KV-23 failed transcriptions remain in the denominator',()=>{
 const s=score([{...row,transcript:'',actual:{}}])
 assert.equal(s.wer,1)
 assert.equal(s.cropExact,0)
 assert.equal(s.numericExact,0)
})
