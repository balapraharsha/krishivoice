const repo='https://github.com/balapraharsha/krishivoice/blob/main/'
const menu=document.querySelector('#picker'),panel=document.querySelector('#product'),flow=document.querySelector('#pathway')
function add(parent,tag,text){
 const el=document.createElement(tag)
 if(tag==='pre')el.tabIndex=0
 el.textContent=text??''
 parent.append(el)
 return el
}
function link(parent,title,url){add(parent,'a',title).href=url}
function fields(parent,items){
 const list=add(parent,'dl')
 for(const [title,value] of Object.entries(items)){add(list,'dt',title);add(list,'dd',value)}
}
function view(item){
 const {name,id,role,model,category,endpoint,service,source}=item
 for(const button of menu.querySelectorAll('button'))button.setAttribute('aria-pressed',button.value===id)
 flow.replaceChildren()
 for(const stage of ['Capture','Understand','Validate','Coordinate','Communicate']){
  if(flow.childElementCount)add(flow,'b','→')
  const active=item.flow.includes(stage)
  const pill=add(flow,'span',stage)
  if(active){pill.className='on';pill.setAttribute('aria-label',stage+' · involved')}
 }
 panel.replaceChildren()
 const top=add(panel,'section')
 add(top,'small',category+' / '+role+' / '+model)
 add(top,'h2',name)
 add(top,'p',item.purpose)
 add(top,'div','Involved in '+item.flow+' · '+(endpoint?'Stage or desk action ':'External workflow ')+item.stages.join(', '))
 add(top,'small','Archive · '+item.verification)
 const record=add(panel,'article')
 add(record,'h3','Saved evidence')
 const pair=add(record,'div');pair.className='pair'
 for(const [title,data] of [['Input excerpt',item.input],['Output excerpt',item.output]]){
  const col=add(pair,'div')
  add(col,'small',title)
  add(col,'pre',typeof data==='string'?data:JSON.stringify(data,null,2))
 }
 for(const [label,file] of ({saaras:[['Hindi fixture','hi-IN']], 'content-studio':[['Original','instruction-source'],['Dubbed','instruction-dub']]})[id]||[]){
  add(record,'p',label)
  const a=add(record,'audio');a.controls=true;a.preload='none';a.src='/proof/'+file+'.wav';a.setAttribute('aria-label',label)
 }
 if(id==='bulbul')link(record,'Listen to separate archived cases','/showcase')
 if(id==='dictate')link(record,'Inspect archived Hindi note',repo+item.evidence)
 if(item.receipt){
  const r=item.receipt
  add(record,'p','Sarvam HTTP '+r.status+' · '+r.elapsedMs+' ms · ₹'+(r.reservedMilli/1000).toFixed(3)+' reserved')
  const detail=add(record,'details');add(detail,'summary','Provider receipt');add(detail,'pre',JSON.stringify(r,null,2))
 }
 add(record,'p',item.limitations)
 const api=add(panel,'article')
 add(api,'small','API inspector / read only')
 add(api,'h3',endpoint?'POST '+endpoint:'Operator workflow')
 add(api,'p',item.implementation+' · '+item.purpose)
 fields(api,{'Sarvam':service,'Access':item.access,'Input schema':item.request,'Output schema':item.response,'Implementation':source})
 if(endpoint){
  add(api,'small','Illustrative application envelope · values omitted')
  add(api,'pre',JSON.stringify({action:item.action,id:'<case UUID>',...({sync:{lang:'hi-IN',audio:'<base64 WAV>'},translate:{target:'en-IN'},parsePage:{image:'<base64 PNG>'},dictate:{audio:'<base64 WAV>'}}[item.action]||{})},null,2))
  add(api,'small','Response excerpt · saved evidence')
  const pre=add(api,'pre',JSON.stringify(item.output,null,2))
  pre.setAttribute('aria-label','Saved response excerpt')
  add(api,'p','Application responses · 200 success, 403 role denied, 422 invalid input, 429 allowance or rate limit, 502 provider failure. Inspect the case before retrying. Provider status is separate.')
 }else add(api,'p','No browser execution endpoint. Check the linked operator record for available results and errors.')
 link(api,'GET product JSON','/api/integrations/'+id)
 link(api,'Implementation',repo+source.split(' · ')[0])
 link(api,'Evidence',repo+item.evidence)
 link(api,'Sarvam docs','https://docs.sarvam.ai/'+item.docs)
}
fetch('/api/integrations').then(r=>r.json()).then(items=>{
 const search=document.querySelector('#search'),category=document.querySelector('#category')
 for(const type of new Set(items.map(x=>x.category)))category.add(new Option(type,type))
 function filter(){
 const q=search.value.trim().toLowerCase()
 const matches=items.filter(x=>(!category.value||category.value===x.category)&&[x.id,x.name,x.model,x.purpose,x.flow,x.role,x.service].join(' ').toLowerCase().includes(q))
 menu.replaceChildren()
 document.querySelector('#matchCount').textContent=matches.length+' of '+items.length+' paths'
 if(!matches.length){
  menu.textContent='No matches. Clear filters or search for a task such as speech.'
  panel.replaceChildren();flow.replaceChildren();return
 }
 let group
 for(const item of matches){
  if(group!==item.category)add(menu,'small',group=item.category)
  const b=add(menu,'button',item.name)
  b.value=item.id
  b.onclick=()=>{history.replaceState(null,'','#'+item.id);view(item);if(matchMedia('(max-width:760px)').matches)panel.focus()}
 }
 view(matches.find(x=>x.id===location.hash.slice(1))||matches[0])
 }
 search.oninput=category.onchange=filter
 document.querySelector('#clearFilters').onclick=()=>{category.value='';search.value='';filter();search.focus()}
 filter()
}).catch(()=>menu.textContent='Directory unavailable. Reload to try again.')
