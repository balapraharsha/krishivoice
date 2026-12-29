const picker=document.querySelector('#language')
const panel=document.querySelector('#case')
async function loadArchive(){
 const response=await fetch('/proof/case-audio.json')
 if(!response.ok)throw Error()
 const {runs}=await response.json()
 const names=new Intl.DisplayNames(['en'],{type:'language'})
 for(const run of runs)picker.add(new Option(run.lang==='od-IN'?'Odia':names.of(run.lang.split('-')[0]),run.lang))
 function show(){
  const run=runs[picker.selectedIndex]
  const rows=document.createElement('dl')
  for(const [label,value] of Object.entries({'Run started':run.at,'Execution':run.id,'Transcript':run.source,'Approved in simulation':run.update,'Translation review':run.translationWarnings?.join(', ')||'No flags recorded','Provider status':run.providerReceipts.map(r=>r.endpoint+' · '+r.status).join(' / ')})){
   const term=document.createElement('dt'),detail=document.createElement('dd')
   term.textContent=label
   detail.textContent=value
   if(label==='Transcript'||label==='Approved in simulation')detail.lang=run.lang
   rows.append(term,detail)
  }
  panel.replaceChildren(rows)
 }
 picker.value='te-IN'
 picker.onchange=show
 show()
 picker.disabled=false
}
loadArchive().catch(()=>{panel.textContent='Archive unavailable. Open the original receipts or retry later.'})
