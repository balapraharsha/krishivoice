function nearby(a,b){
 const r=Math.PI/180
 return 12742*Math.asin(Math.sqrt(Math.sin((a.lat-b.lat)*r/2)**2+Math.cos(a.lat*r)*Math.cos(b.lat*r)*Math.sin((a.lon-b.lon)*r/2)**2))
}
function eligible(points,q){
 return points.filter(p=>p.accuracy<=100&&p.accuracy>0&&Number.isFinite(p.lat)&&Number.isFinite(p.lon)&&p.farm&&p.crop&&p.symptoms&&p.observed>=q.from&&p.observed<=q.to&&
 ['crop','symptoms','farm','status'].every(k=>!q[k]||p[k].toLowerCase().includes(q[k].toLowerCase())))
}
function neighborhood(points,p,km,hours){
 return points.filter(t=>t.crop.toLowerCase()===p.crop.toLowerCase()&&t.symptoms.toLowerCase()===p.symptoms.toLowerCase()&&Math.abs(t.observed-p.observed)<=hours*3600&&nearby(t,p)<=km)
}
function territory(){
 const now=Math.floor(Date.now()/1000)
 const demo=['A','B','C','A','D'].map((farm,i)=>({farm,id:'Scenario '+(i+1),lat:16.31+[0,.006,-.004,.001,.009][i],lon:80.43+i*.003,observed:now-i*7200,synced:now,accuracy:40,status:i===1?'verified':'reported',crop:i===4?'Cotton':'Rice',symptoms:'Yellow leaves'}))
 const points=rows.filter(c=>c.geo&&c.facts).map(c=>({...c.geo,id:c.id,crop:c.facts.crop,symptoms:c.facts.symptoms,status:({verify:'verified',reject:'rejected',uncertain:'inconclusive'})[c.finding]||'reported'}))
 const form=$('filters'),q=Object.fromEntries(new FormData(form))
 const raw=q.source==='demo'?demo:points
 q.from=Date.parse(q.from)/1000||0;q.to=Date.parse(q.to)/1000+86399||Infinity
 const list=eligible(raw,q),km=Number(q.radius),hours=Number(q.hours)
 const min=k=>Math.min(...list.map(t=>t[k])),max=k=>Math.max(...list.map(t=>t[k]))
 const x= (min('lon')+max('lon'))/2,y=(min('lat')+max('lat'))/2
 const cos=Math.cos(y*Math.PI/180),span=Math.max(.02,(max('lon')-min('lon'))*cos,(max('lat')-min('lat'))*1.7)
 const stamp=s=>new Date(s*1000).toISOString().slice(0,16).replace('T',' ')
 $('map').innerHTML='<p>'+list.length+' of '+raw.length+' located reports · ≤100 m uncertainty · UTC · North ↑</p>'+
 (list.length?'<div class="plot">'+list.map((p,i)=>'<a href="#marker'+i+'" style="left:'+(50+(p.lon-x)*cos*84/span)+'%;top:'+(50-(p.lat-y)*140/span)+'%">'+(i+1)+'</a>').join('')+'</div><small>Coordinate grid · '+(111*span/.84).toFixed(1)+' km across · synthetic locations</small>':'No comparable reports.')+
 list.map((p,i)=>{
 const group=neighborhood(list.filter(t=>t.status!=='rejected'),p,km,hours)
 const count=new Set(group.map(t=>t.farm)).size
 return '<p id="marker'+i+'"><b>'+(i+1)+' / '+esc(p.crop+' · '+p.symptoms+' · '+p.status)+'</b><br>'+esc(p.farm)+' · '+p.lat+', '+p.lon+' ±'+p.accuracy+' m · Observed '+stamp(p.observed)+' · Synced '+stamp(p.synced)+'<br>'+
 (p.status==='rejected'?'Excluded after review':count+' independent farms within '+km+' km and ±'+hours+' h · '+(count>=3?'Candidate cluster · inspect nearby farms':'Monitor for other reports'))+' · '+(q.source==='demo'?p.id:'<a href="#'+p.id+'">View case</a>')+'</p>'
 }).join('')
}
function download(data,name){
 const a=document.createElement('a')
 a.href=URL.createObjectURL(new Blob([data],{type:'text/plain;charset=utf-8'}));a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)
}
function caseTools(c){
 const p=c.plan,s=c.state
 const btn=(k,t)=>'<button data-action="'+k+'">'+t+'</button> '
 return (c.due?'<p>'+esc(c.owner||'Unassigned')+' · '+(s==='resolved'?'Closed':Date.now()>c.due*1000?'Overdue':'Due')+' · '+new Date(c.due*1000).toLocaleString()+'</p>':'')+
 (role==='supervisor'&&s==='confirmed'?'<details '+(p?'open':'')+'><summary>Plan inspection · 105B</summary>Proposed owner · Demo agronomist. '+(!p?btn('brief','Request focus'):esc(p.focus==='context'?'Check missing context before visiting':'Inspect reported symptoms')+' · '+p.status+' '+(p.status==='pending'?btn('acceptPlan','Accept plan')+btn('dismissPlan','Dismiss plan'):p.status==='accepted'?btn('executePlan','Execute assignment'):''))+'</details>':'')+
 (role==='supervisor'&&s==='assigned'?btn('reassign','Switch agronomist'):'')+
 (c.documents||[]).map(d=>'<details><summary>Inspection · page 1 · '+esc(d.crop)+'</summary>'+esc(d.symptoms+' · '+d.location)+'<pre>'+esc(d.text)+'</pre></details>').join('')+
 (role==='worker'&&['received','clarify','confirmed'].includes(s)?`<details><summary>Inspection document</summary><p>Attach reviewed evidence only if it belongs to this case. The saved synthetic example describes cotton.</p><button data-tool="fixture">Load saved OCR</button><label>Or import operator JSON<input type="file" accept=".json" class="import"></label><div class="review"></div></details>
 <details><summary>Locate observation</summary><form class="geo grid">`+['farm','lat','lon','accuracy','observed'].map((k,i)=>'<label>'+['Synthetic farm ID','Latitude','Longitude','Accuracy (m)','Observed locally'][i]+'<input required name="'+k+'" type="'+(i===4?'datetime-local':i?'number':'text')+'" step="any"></label>').join('')+'<button type="button" data-tool="locate">Save location</button></form></details>':'')+
 '<p><button class="secondary" data-tool="json">JSON</button> <button class="secondary" data-tool="csv">CSV</button> <button class="secondary" data-tool="print">Print summary</button></p>'
}
function review(box,d,fixture){
 if(typeof d.text!=='string'||d.text.length>3000||d.page!==1||!(/^[a-f0-9]{64}$/).test(d.sha256))throw Error('Invalid page')
 box._page=d
 box.querySelector('.review').innerHTML=(fixture?'<img width="100%" src="inspection.png" alt="Synthetic cotton inspection form">':'')+'Page 1 · Import from operator · Verify all missing values<pre>'+esc(d.text)+'</pre>'+['Crop','Symptoms','Location'].map(k=>{
 const v=d.text.split('\n').find(line=>line.startsWith(k+':'))?.slice(k.length+1).trim()
 return '<label>'+k+(v?'':' · unknown')+'<input data-doc="'+k.toLowerCase()+'" maxlength="120" value="'+esc(v)+'"></label>'
 }).join('')+'<button data-tool="attach">Confirm and attach</button>'
}
async function operate(b){
 const box=b.closest('article'),id=box.id,c=rows.find(t=>t.id===id),tool=b.dataset.tool
 if(tool==='fixture')return review(box,await (await fetch('./inspection.json')).json(),true)
 if(tool==='print'){
  box.classList.add('printing');window.print();box.classList.remove('printing');return
 }
 if(tool==='json')return download(JSON.stringify(c,null,2),id+'.json')
 if(tool==='csv'){
  const data={id,state:c.state,...(c.facts||c.evidence)}
  const quote=v=>'"'+String(v??'').replace(/^([\s]*[=+@-])/,"'$1").replaceAll('"','""')+'"'
  return download('\uFEFF'+Object.keys(data).join(',')+'\r\n'+Object.values(data).map(quote).join(','),id+'.csv')
 }
 if(tool==='locate'){
  const f=b.closest('form')
  if(!f.reportValidity())return
  if(box.querySelector('input[name=crop]')&&!confirm('Saving location refreshes the draft and discards unsaved field edits. Continue?'))return
  const v=Object.fromEntries(new FormData(f))
  await api({action:tool,id,farm:v.farm,lat:+v.lat,lon:+v.lon,accuracy:+v.accuracy,observed:Date.parse(v.observed)/1000})
 }else{
  if(box.querySelector('input[name=crop]')&&!confirm('Attaching evidence refreshes the draft and discards unsaved field edits. Continue?'))return
  const d=Object.fromEntries([...box.querySelectorAll('[data-doc]')].map(i=>[i.dataset.doc,i.value]))
  await api({id,action:'attach',document:{...d,sha256:box._page.sha256,text:box._page.text}})
 }
 await refresh();say('Saved')
}
