// Retrospective manual labels on two saved reference sentences. No network access.
import {readFileSync} from 'node:fs'
const labels={
 'te-IN':{crop:'మొక్కజొన్న',part:'ఆకులపై',symptoms:'ఆకులపై మచ్చలు ఉన్నాయి'},
 'hi-IN':{crop:'कपास',part:'पत्तों',symptoms:'पत्तों पर धब्बे हैं'}
}
const read=name=>JSON.parse(readFileSync(new URL(name,import.meta.url),'utf8'))
export function compareSaved(reports=read('unseen.json'),second=read('compare.json')){
 return Object.entries(labels).map(([lang,expected])=>{
  const rows=reports.filter(r=>r.lang===lang)
  const candidates=second.filter(r=>r.lang===lang)
  if(rows.length!==1||candidates.length!==1||candidates[0].status!==200||!candidates[0].fields)throw Error('Missing or ambiguous saved comparison')
  const {reference,transcript,evidence}=rows[0]
  const fields=Object.entries(expected).map(([field,label])=>{
   if(!reference.includes(label))throw Error('Reference changed')
   const a=evidence[field],b=candidates[0].fields[field]
   const grounded=value=>typeof value==='string'&&!!value.trim()&&transcript.includes(value)
   return {field,label,primary:a,independent:b,primaryExact:a===label,independentExact:b===label,
    bothGrounded:grounded(a)&&grounded(b),agree:grounded(a)&&a===b,
    review:!transcript.includes(label)?'check transcription':a!==b?'models differ':a!==label?'check shared mismatch':null}
  })
  return {lang,reference,transcript,fields}
 })
}

