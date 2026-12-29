// These are presentation boundaries. Bundled sync returns multiple observations atomically.
const chapters=['Capture','Speech','Extract','Confirm','Inspect','Deliver','Resolve']
const lessons={
 1:[0,'Create a private case','Choose a scenario and check consent before the coordinator opens a session. A unique request key protects against duplicate starts.','Mode, language and observation → isolated intake','Only fictional examples here.'],
 5:[1,'Listen, transcribe and extract','One sync request covers stages 5–10. In live mode Saaras returns speech as text, then 105B proposes source quotes. Synthetic mode uses fixture fields.','Recording or sample → transcript, fields, missing facts','Compare the original words before confirming.','saaras'],
 11:[3,'Check the quoted fields','A plausible inference is not evidence. Compare each field with the transcript and correct it using exact source words. The Worker reads the saved case back.','Confirmed quotes → case ID, priority and deadline','Simulated field worker confirmation.','105b'],
 14:[4,'Route the inspection','The supervisor assigns this confirmed report to the configured inspection queue. The case stays open.','Confirmed case → assigned reviewer','Simulated supervisor assignment.'],
 15:[4,'Review the observation','Read the source, uncertainties and assignment. The expert records an observation review without making a diagnosis.','Assigned case → review and draft receipt','Simulated expert. No physical inspection.'],
 17:[5,'Approve the proposed wording','The server builds a bounded message. Missing or uncertain evidence can produce a generic receipt.','Reviewed record → versioned message','Simulated expert approval before delivery.'],
 18:[5,'Compare the translation','Mayura produces a reference for review. Look for changed meaning or added details. The approved original remains separate.','Approved text → translation and warnings','Translation stays unreleased.','mayura'],
 19:[5,'Generate the farmer recording','Bulbul reads only the approved original in the case language. Listen for omissions before acknowledging.','Approved wording → audio and digest','Farmer playback in this private demo only.','bulbul'],
 20:[5,'Verify stored audio','The coordinator compares the cached recording digest and checks farmer access to the approved version.','Saved reply → accessible farmer view','No outbound notification.'],
 22:[6,'Acknowledge the update','An acknowledgement records receipt of this version. It cannot prove a field outcome.','Approved message → acknowledgement','Simulated farmer action.'],
 23:[6,'Close the case','The supervisor can resolve the report after acknowledgement.','Acknowledged case → resolution event','Simulated supervisor action.'],
 24:[6,'Read back the result','Reload the persisted case, version and history to verify closure before exporting.','Resolved case → session report','Backend verification.']
}
const providerSteps={5:['Saaras v4','speech-to-text'],7:['sarvam-105b','v2/chat/completions'],18:['Mayura v1','translate'],19:['Bulbul v3','text-to-speech']}
const chapterNumber=n=>[4,6,8,13,16,21,25].findIndex(end=>n<=end)
function inspectFrame(i){
 if(busy||i<0)return
 pause();cursor=i;render()
}
function stageInspector(parent,event,data){
 const detail=append(parent,'details',''),n=event.number
 append(detail,'summary',(n?String(n).padStart(2,'0')+' · ':'')+event.name)
 const receipt=data.providerReceipts?.find(r=>r.endpoint===(providerSteps[n]?.[1]||event.name))
 const executed=event.type==='Live external API'||event.type==='Archived'
 const facts={
  classification:event.status==='Skipped'?'Skipped':event.type,status:event.status,
  stageMs:event.ms,provider:executed?receipt:undefined,
  configuredModel:executed&&receipt?providerSteps[n]?.[0]:undefined,
  workerCalls:event.calls?.map(({action,http,ms})=>({action,http,ms})),
  before:event.before,after:event.after,caseId:data.caseId,
  result:event.output
 }
 if(n===5||n===6)Object.assign(facts,{language:data.lang,inputSeconds:data.inputSeconds,transcript:data.source})
 if(n===7||n===8)Object.assign(facts,{source:data.source,quotedFields:data.evidence,spans:data.refs,reviewSignals:data.riskSignals})
 if(n===7&&executed)facts.requestExcerpt={model:'sarvam-105b',user:data.source}
 if(n===7&&executed)facts.responseScope='Validated fields after source checks. Raw model text is not retained here.'
 if(n===9||n===10)facts.flags=data.flags
 if(n===18)Object.assign(facts,{original:data.update,translation:data.translation,warnings:data.translationWarnings})
 if(n===19||n===20)Object.assign(facts,{approvedText:data.update,target:data.outputLanguage,digest:data.audioHash})
 const technical=append(detail,'pre',JSON.stringify(facts,null,2))
 technical.dataset.original=''
 technical.tabIndex=0
}
function lesson(){
 const d=frames[cursor]?.data,archiveMode=historyMode(),n=d?.step||1
 const finished=d?.state==='Completed',back=cursor<frames.length-1
 const [chapter,title,why,result,gateText,service]=lessons[n]||lessons[1]
 const skipped=value('mode')==='synthetic'&&[18,19].includes(n)
 const role=n===17||n===18?'Expert':roles[roleOf(n)]
 const current=archiveMode?Math.max(0,cursor):finished?6:chapter
 const bar=el('chapters')
 bar.replaceChildren()
 const labels=archiveMode?['Speech','Extract','Translate','Speak']:chapters
 for(const [i,name] of labels.entries()){
  const j=frames.findIndex((f,k)=>archiveMode?k===i:f.data.events.some(e=>e.end!=null&&chapterNumber(e.number)===i))
  const b=append(bar,'button','0'+(i+1)+'  '+name)
  b.dataset.frame=j;b.disabled=j<0||busy
  if(current===i)b.setAttribute('aria-current','step')
  b.onclick=()=>{inspectFrame(j);const target=[...el('feed').querySelectorAll('details')].reverse().find(x=>archiveMode||chapterNumber(parseInt(x.firstChild.textContent))===i);if(target){target.open=true;target.scrollIntoView({block:'nearest'})}}
 }
 text('chapter',archiveMode?'Historical evidence':finished?'Case report':(back?'Review · ':'Next · ')+role+' / '+(config.stages?.[n-1]||'Intake'))
 text('operation',archiveMode?'Inspect saved receipts':finished?'Case resolved':d&&['Failed','Cancelled'].includes(d.state)?d.state:title)
 text('why',archiveMode?'Four historical provider receipts. Nothing will be submitted.':finished?'The supervisor closed the acknowledged case. Inspect any completed stage below.':skipped?'This synthetic run skips the provider operation. No credit will be used.':why)
 text('actual',[value('lang'),n===17?d.previewMessage:n>=18?d.update||d.caseState:n===14||n===15?[d.caseState,d.owner,d.evidence?.crop,d.evidence?.symptoms].filter(Boolean).join(' · '):d?.source||el('source').textContent].filter(Boolean).join(' · '))
 text('expected',finished?'Resolved case and downloadable evidence':archiveMode?'Recorded input and output':skipped?'Skipped · no provider response':result)
 text('reviewGate',archiveMode?'Read only':finished?'Simulated decisions':gateText)
 el('serviceLink').href=service&&!finished&&!archiveMode?'/sarvam#'+service:'/architecture'
 text('serviceLink',service&&!finished&&!archiveMode?'Inspect '+providerSteps[n===11?7:n][0]+' →':'Explore architecture →')
 const edit=!archiveMode&&!back&&n===11&&['Running','Awaiting input'].includes(d?.state)
 show('amend',edit)
 if(edit){
  el('cropQuote').value=d.correction?.crop||d.evidence?.crop||''
  el('signQuote').value=d.correction?.symptoms||d.evidence?.symptoms||''
  text('quoteStatus',d.correction?'Correction staged for confirmation.':'Missing fields · '+['crop','symptoms','part','time','location'].filter(k=>!d.evidence?.[k]).join(', '))
 }
 const box=el('inspector')
 box.replaceChildren()
 if(d){
  const last=d.events.filter(e=>e.end!=null).at(-1)
  append(box,'strong',last?.name+' · '+(last?.status||d.state))
  append(box,'p',last?.output||d.caseState)
  if(last?.number===10)append(box,'p','Speech and extraction share one sync. Expand 05 and 07 below to inspect each service.')
  if(d?.step===11&&d.evidence){
   const quotes=append(box,'div','')
   append(quotes,'strong','Source evidence')
   for(const [name,v] of Object.entries(d.evidence)){
    if(v)append(quotes,'p',name+' · “'+v+'”'+(d.refs?.[name]?' ['+d.refs[name].start+'–'+d.refs[name].end+']':'')).dataset.original=''
   }
  }
  if(d.previewMessage)append(box,'p','Proposed · '+d.previewMessage)
  if(d.caseId)append(box,'small',d.caseState+' · '+d.storage)
 }
 show('recap',finished)
 show('exportRun',finished)
 if(finished){
  const end=el('recap');end.replaceChildren()
  append(end,'h3',archiveMode?'Archived evidence':'Execution summary')
  for(const [k,v] of Object.entries({'Original':d.source,'Extracted':[d.evidence?.crop,d.evidence?.symptoms].filter(Boolean).join(' · '),'Confirmed correction':d.correction&&Object.values(d.correction).join(' · '),'Evidence check':d.events[8]?.output,'History':d.history?.map(x=>x.action).join(' → '),'Farmer reply':d.update,'Simulated decisions':d.events.filter(x=>x.type==='Simulated human action').map(x=>x.name).join(', '),'Provider receipts':d.providerReceipts.map(x=>x.endpoint+' '+x.status).join(' · ')||'None'})){
   if(v){append(end,'strong',k);append(end,'p',v).dataset.original=''}
  }
  if(!archiveMode)append(end,'p','Recorded stage work · '+d.events.reduce((sum,e)=>sum+(e.ms||0),0)+' ms. Total elapsed including reading and network · '+(d.duration/1000).toFixed(1)+' s. Stage time excludes checkpoint overhead.')
 }
}
function bindLessons(){
 for(const [id,target] of [['preview','clipLength'],['speech','soundLength']]){
  const a=el(id)
  a.onloadedmetadata=()=>text(target,Number.isFinite(a.duration)?a.duration.toFixed(2)+' s · '+value('lang'):'')
  a.onemptied=()=>text(target,'')
  a.onended=()=>text(target,a.duration.toFixed(2)+' s · Playback completed')
 }
 el('applyQuote').onclick=()=>perform(async()=>{
  const crop=value('cropQuote').trim(),symptoms=value('signQuote').trim()
  if(![crop,symptoms].every(x=>x&&run.source.includes(x))){text('quoteStatus','Use exact words from the original report.');return}
  save(await api('input',{crop,symptoms}))
  text('error','')
 })
 el('exportRun').onclick=()=>{
  const d=frames[cursor]?.data
  if(d?.state!=='Completed')return
  const a=document.createElement('a')
  a.href=URL.createObjectURL(new Blob([JSON.stringify({classification:historyMode()?'Historical evidence':d.mode,recordedStageMs:historyMode()?undefined:d.events.reduce((sum,e)=>sum+(e.ms||0),0),...d},null,2)],{type:'application/json'}))
  a.download='KrishiVoice-'+d.id+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)
 }
}
