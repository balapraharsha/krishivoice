const localDemo=location.hostname.endsWith('.github.io')||location.search==='?rehearse'
if(localDemo){
 document.getElementById('mode').textContent='Browser rehearsal · Switch roles to follow a synthetic case'
 document.getElementById('notice').textContent='Try a synthetic case below. Recording saves a local draft only. Cloud speech and sync are unavailable here.'
 document.getElementById('sample').textContent='Start synthetic case'
}
const steps={
 confirm:['worker','received clarify','confirmed'],
 clarify:['supervisor','confirmed','clarify'],
 assign:['supervisor','confirmed','assigned'],
 verify:['expert','assigned','verified'],
 reject:['expert','assigned','rejected'],
 uncertain:['expert','assigned','inconclusive'],
 approve:['expert','verified rejected inconclusive','approved'],
 acknowledge:['farmer','approved','acknowledged'],
 resolve:['supervisor','acknowledged','resolved'],
 reopen:['farmer','acknowledged resolved','confirmed']
}
function sandbox(b,actor){
 const key='kv-synthetic-v1'
 const list=JSON.parse(localStorage.getItem(key)||'[]')
 if(!b)return {cases:list}
 const action=b.action
 let c=list.find(item=>item.id===b.id)
 if(action==='reset'){localStorage.removeItem(key);return {}}
 if(action==='sample'){
  if(c)return c
  const l=KV[b.lang]
  const crop=l.source.includes(l.crop)?l.crop:l.source.split(' ')[0]
  c={id:b.id,sample:true,lang:b.lang,state:'received',source:l.source,
     evidence:{crop,symptoms:l.source.slice(l.source.indexOf(l.part)),part:l.part,time:null,location:null,severity:null},history:[]}
  list.unshift(c)
 }else{
  const rule=steps[action]
  if(!rule||actor!==rule[0]||!c||!rule[1].split(' ').includes(c.state))throw Error('Refresh the rehearsal before continuing')
  if(['verify','reject','uncertain','clarify'].includes(action)&&!b.note.trim())throw Error('Add a review note first')
  if(action==='confirm'){
   if(!b.facts.crop.trim()||!b.facts.symptoms.trim())throw Error('Enter crop and symptoms')
   c.facts=b.facts
  }
  if(['verify','reject','uncertain'].includes(action)){c.finding=action;c.assessment={kind:'observation-review',outcome:action}}
  if(action==='approve'){
   if(!c.assessment||Object.hasOwn(b,'note'))throw Error('Review required')
   const message=KVMessages.render(c.lang,b)
   if(!message)throw Error('Choose a template and valid date')
   const original=KV[c.lang].source
   const safe=b.template==='received'&&c.source===original&&c.facts.crop===c.evidence.crop&&c.facts.symptoms===c.evidence.symptoms
   b={...b,note:safe?KVReceipt(c,message):message}
   ;(c.versions??=[]).push({text:b.note,authority:'expert'})
   c.update=b.note
  }
  if(action==='reopen'){delete c.assessment;delete c.finding;delete c.update}
  c.state=rule[2]
 }
 c.history.push({at:Math.floor(Date.now()/1000),role:actor,action,note:b.note||''})
 localStorage.setItem(key,JSON.stringify(list))
 return c
}
