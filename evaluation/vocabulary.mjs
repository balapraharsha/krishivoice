// Deterministic normalization only. Literal input fields are already supplied.
import {readFileSync} from 'node:fs'
import {analyse,keys} from '../domain.mjs'
const fixtures=JSON.parse(readFileSync(new URL('./day4-checks.json',import.meta.url)))
const blank=Object.fromEntries(keys.map(k=>[k,null]))
let correct=0,total=0,grounded=0
for(const row of fixtures){
 const {source,crop,part,symptoms,lang}=row
 const {refs}=analyse(source,{...blank,crop,part,symptoms},lang)
 for(const [key,expected] of [['crop',row.cropClass||crop],['symptoms',row.symptomClass||symptoms]]){
  total++
  if(refs[key]?.normalized===expected)correct++
  else console.log('Mismatch',lang,key,refs[key]?.normalized,expected)
 }
 for(const k of ['crop','part','symptoms']){
  const ref=refs[k]
  if(ref && source.slice(ref.start,ref.end)===row[k])grounded++
 }
}
console.log({correct,total,grounded,quotes:fixtures.length*3})
