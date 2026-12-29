import test from 'node:test'
import assert from 'node:assert/strict'
import {observationReceipt} from '../vercel/receipts.mjs'
// Authored synthetic, not the external audit.
const cases=[
 ['en','Barley','stems are bent'],['en','Lentil','pods are pale'],['en','Peas','shoots are short'],
 ['hi','चना','पत्ते सूखे हैं'],['hi','सरसों','फूल गिर रहे हैं'],['hi','मिर्च','पत्ते मुड़े हैं'],
 ['te','మిరప','ఆకులు వాడాయి'],['te','వేరుశనగ','ఆకులు ఎండాయి'],['te','జొన్న','కాండం వంగింది'],
 ['ta','கரும்பு','இலைகள் வாடின'],['ta','வாழை','இலைகள் காய்ந்தன'],
 ['bn','আলু','পাতা শুকিয়ে গেছে'],['bn','পাট','পাতা ঝরছে'],
 ['mr','सोयाबीन','पाने सुकली'],['mr','ऊस','पाने वाळली'],
 ['hi','चना','२ पत्ते सूखे',true],['en','Peas','short?',true],['en','Bean','leaves '.repeat(16).trim(),true],
 ['te','మిరప','ఆకులు వాడాయి',true,{doubt:true}],['en','Bean','spray pesticide',true]
]
for(const [language,crop,symptoms,generic,riskSignals] of cases)test('KV-05 '+crop+' '+symptoms,()=>{
 const result=observationReceipt({lang:language+'-IN',facts:{crop,symptoms},source:crop+' '+symptoms,riskSignals},'fallback')
 if(generic)assert.equal(result,'fallback')
 else assert.ok(result.includes(crop)&&result.includes(symptoms)&&result.length<=120)
})
