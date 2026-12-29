const at=id=>document.getElementById(id)
const route='backend/routes.mjs', app='docs/app.js',runner='vercel/api/workflow.mjs'
const worker='/api/worker',supervisor='/api/supervisor',expert='/api/expert',farmer='/api/farmer'
const node=(label,type,purpose,io,failure,source=route,endpoint=worker)=>({label,type,purpose,io,failure,source,endpoint})
const capture=node('Mic & PNG','Device','Collect consented evidence in the manual desk.','Audio or inspection image → validated input','Missing permission leaves upload available. Unsupported files are refused.','docs/capture.js')
const draft=node('IndexedDB','Storage','Keep unsent recordings on this device, scoped to the workspace.','Stopped recording → local draft','Clearing site storage loses unsent recordings.',app,'Local only')
const sw=node('Service worker','Device','Cache the desk shell and attempt supported background sync.','Workspace tag → pending draft check','If background sync is unavailable, reopen the desk.','docs/sw.js')
const sync=node('Sync queue','Device','Check consent expiry, connectivity and case ID before sending.','Draft → same-origin upload','Back off on transient errors. Reconcile a lost receipt before resending.','docs/delivery.js')
const gate=node('Worker access','Server','Cloudflare checks proxy trust, isolated sessions, role, rate and spend.','Role request → authorized operation','Deny a wrong role. Return 429 when the allowance is insufficient.',route,'/api/list · role endpoints')
const validate=node('Evidence check','Server','Keep literal quotes separate from findings. Flag uncertainty for review.','Source and fields → validated spans','Malformed extractions cannot become confirmed evidence.','domain.mjs')
const db=node('D1 cases','Storage','Persist case versions, audit events and sealed runner checkpoints.','Session and case → state and history','Reject a stale checkpoint revision. Reload before retrying.','backend/database.mjs','/api/list · internal checkpoint')
const ai=node('Sarvam APIs','External','Run speech and extraction online with credentials held by the Worker.','Authorized input → transcript and fields','No silent synthetic substitution. Keep the failed stage.','backend/providers.mjs')
const retry=node('Retry','Server','Reconcile a failed action against its saved stage.','Failed stage → eligible retry','Respect retry deadlines and attempt limits.',runner,'/api/workflow?op=retry')
const confirmed=node('Confirm','Human','The worker checks the fields against the original words.','Received → confirmed','Request clarification if the observation is incomplete.')
const review=node('Review','Human','Inspect the evidence and record the outcome.','Assigned → verified, rejected or inconclusive','The assessment does not establish disease.',route,expert)
const release=node('Approve','Human','Choose a server-rendered message before farmer access.','Reviewed → approved','Invalid values or arbitrary expert text are refused.',route,expert)
const audio=node('Audio cache','Storage','Store generated speech in D1 against the approved version.','Approved text → cached audio and readback','Invalidated or damaged audio cannot be reused.',route,farmer)
const maps=[
 ['System',[
 capture,node('Browser PWA','Device','Present role tasks, evidence and the guided interface.','Input → desk or journey request','The desk offers local drafts. The journey needs a connection.',app,'/workspace · /simulation'),draft,
 sw,sync,node('Vercel','Server','Serve static pages, proxy desk calls and coordinate 25 stages.','Same-origin request → Worker call','Missing configuration prevents a run.',runner,'/api/workflow'),
 ai,gate,validate,
 audio,db,node('Report','Server','Read back resolution and expose the session report.','Resolved case → JSON evidence','No completed report until the case resolves.',runner,'/api/workflow?op=report')
 ],['01','12','34','45','14','25','57','78','76','7a','a9','ab'],[0,1,3,6,7,8,9,10,11],7],
 ['Case lifecycle',[
 capture,ai,validate,retry,node('Clarify','Human','Ask for a missing fact. Keep the original report.','Confirmed → clarify → worker review','No invented answer.',route,supervisor),confirmed,
 review,node('Assign','Human','The supervisor owns inspection routing.','Confirmed → assigned','No direct jump to approval.',route,supervisor),
 node('Acknowledge','Human','The farmer reads or hears the current approved version.','Approved → acknowledged','Stale versions cannot be acknowledged.',route,farmer),
 release,node('Farmer desk','Server','Show only the released message in the case.','Approved version → in-app delivery','Unapproved content remains hidden.',route,farmer),
 node('Resolve','Human','Close the case after acknowledgement.','Acknowledged → resolved','Early resolution is denied.',route,supervisor)
 ],['01','12','03','25','54','47','76','69','9a','a8','8b','57'],[2,4,5],5],
 ['Offline sync',[capture,draft,node('Browser closed','Device','Only a completed local save can survive closure.','Saved draft → retained site data','A recording interrupted before stop is not guaranteed.',app,'Local only'),gate,sync,node('Reconnect','Device','Reopen the desk or let supported background sync wake the service worker.','Network available → consent check','Expired consent requires review.','docs/sw.js'),ai,validate,db],['01','12','25','54','43','36','67','78'],[],4],
 ['Sarvam flow',[],['01','12','03','14','25','36','47','58'],[0,1,2,3,4,5,6,7,8],4],
 ['Security boundaries',[
 node('Public demo','Device','Separate synthetic activities from consented input. Demo roles do not grant staff authority.','Fictional case → isolated session','No staff cookies accepted as demo roles.',app,'/simulation'),
 node('Same origin','Server','Vercel forwards requests to the configured Worker.','Browser request → authenticated proxy request','Reject untrusted origins and missing configuration.','vercel/api/[endpoint].mjs','/api/list'),
 node('Staff sign-in','Human','A provisioned identity fixes the account role. Public demo role switching is separate.','Access key → one-hour session','Expired identity requires sign-in.',route,'/api/switch'),
 node('Quota ledger','Storage','Reserve shared costs before inference. Check session and client limits.','Estimated usage → daily and cumulative reservations','Reject unaffordable work before provider execution.','backend/providers.mjs','Internal D1 reservation'),
 gate,node('Case scope','Server','Scope the record to its organization, worker or farmer allowlist.','Identity and case → permitted projection','Refuse out-of-scope actions.',route,'/api/list'),
 ai,validate,release
 ],['01','21','14','43','36','45','57','67','78'],[2,3,5],4]
]
const palette={Device:'#dfead9',Storage:'#e2ebf6',Server:'#165139',External:'#ffe1bd',Human:'#f3ecc9'}
const icons={Device:'M2 3H22V17H2Z M12 17V21M6 21H18',Server:'M2 3H22V10H2Z M2 14H22V21H2Z M6 6H8 M6 17H8',Human:'M7 7a5 5 0 1 0 10 0a5 5 0 1 0 -10 0M3 22Q3 14 12 14T21 22',Storage:'M3 6C3 1 21 1 21 6V18C21 23 3 23 3 18Z M3 6C3 11 21 11 21 6 M3 12C3 17 21 17 21 12',External:'M2 12H5L8 4L12 20L16 6L19 12H22'}
let active=0
function draw(index){
 active=index
 const [name,nodes,edges,both,start]=maps[index]
 const compact=innerWidth<=760
 const cols=compact?1:3,w=compact?300:612,h=112*Math.ceil(nodes.length/cols)
 const points=nodes.map((_,i)=>[compact?150:102+204*(i%3),56+112*Math.floor(i/cols)])
 const links=edges.map(pair=>[...pair].map(k=>parseInt(k,16)))
 const boxes=nodes.map((n,i)=>{
  const [x,y]=points[i],color=n.type==='Server'?'white':'#163d2c'
  return '<g role="button" tabindex="0" aria-label="'+n.type+' '+n.label+'" transform="translate('+x+' '+y+')" fill="'+color+'"><rect x="-88" y="-37" width="176" height="74" rx="14" fill="'+palette[n.type]+'"/><path transform="translate(-78 -26) scale(.78)" stroke="'+color+'" fill="none" stroke-width="2" d="'+icons[n.type]+'"/><text font-size="13" x="6" y="-11">'+n.type+' </text> <text font-size="17" y="17">'+n.label.replace('&','&amp;')+'</text></g>'
 })
 const paths=links.map(([a,b],i)=>{
  const [x,y]=points[a],[u,v]=points[b],sign=Math.sign(v-y),dx=Math.sign(u-x)
  let path=y===v?'M'+(x+89*dx)+' '+y+'H'+(u-93*dx):'M'+x+' '+(y+38*sign)+'L'+u+' '+(v-42*sign)
  if(!compact&&dx&&sign){
   const mid=y+56*sign
   path='M'+x+' '+(y+38*sign)+'V'+mid+'H'+u+'V'+(v-42*sign)
  }
  if(!compact&&dx&&sign&&index===1&&a===5&&b===7){
   path='M'+x+' '+(y+38)+'V'+(y+62)+'H'+(u+44)+'V'+(v-42)
  }
  if(compact&&Math.abs(a-b)>1){
   const side=i%2?1:-1
   path='M'+(x+89*side)+' '+y+'H'+(x+(102+i*2)*side)+'V'+v+'H'+(x+94*side)
  }
  return '<path '+(index===1&&[2,4,5].includes(i)?'stroke-dasharray="5 3" ':'')+'d="'+path+'" fill="none" stroke="#668070" stroke-width="2" marker-end="url(#arrow)" '+(both.includes(i)?'marker-start="url(#arrow)"':'')+'/>'
 })
 at('canvas').innerHTML='<svg xmlns="http://www.w3.org/2000/svg" role="group" aria-label="'+name+'" font-family="system-ui" text-anchor="middle" viewBox="0 0 '+w+' '+h+'"><defs><marker id="arrow" orient="auto-start-reverse" refX="4" refY="3" markerWidth="6" markerHeight="6"><path fill="#345d41" d="M0 0L5 3L0 6Z"/></marker></defs>'+paths.join('')+boxes.join('')+'</svg>'
 const groups=[...at('canvas').querySelectorAll('g')]
 function focus(i){

  const n=nodes[i],panel=at('node')
  panel.replaceChildren()
  const add=(tag,text)=>{const e=document.createElement(tag);e.textContent=text;panel.append(e);return e}
  add('small',name+' / '+n.type)
  add('h2',n.label)
  add('p',n.purpose)
  add('strong',n.io)
  const connected=new Set()
  at('canvas').querySelectorAll('svg > path').forEach((path,j)=>{
   const pair=links[j],on=pair.includes(i)
   if(on)connected.add(nodes[pair.find(k=>k!==i)].label)
   path.setAttribute('stroke',on?'#b34715':'#9eb5a2')
   path.setAttribute('stroke-width',on?3:1.5)
  })
  groups.forEach((g,j)=>{g.setAttribute('aria-pressed',j===i);g.querySelector('rect').setAttribute('stroke',j===i?'#b34715':'#8daa94');g.querySelector('rect').setAttribute('stroke-width',j===i?4:1)})
  add('p','Connected to '+[...connected].join(', '))
  add('small','Guardrail & recovery')
  add('p',n.failure)
  add('small',n.type==='Human'?'Simulated in public demos':n.type==='External'?'External · online only':'Implemented · public baseline')
  add('p',n.endpoint)
  if(index===1)add('p','Dashed paths indicate recovery or a clarification loop.')
  add('a',n.source).href='https://github.com/balapraharsha/krishivoice/blob/main/'+n.source
  if(n.id)add('a','Inspect service').href='/sarvam#'+n.id
 }
 groups.forEach((g,i)=>{
  // Scrolling a focused SVG node under a stationary pointer must not change selection.
  g.onmouseenter=()=>{if(!at('canvas').contains(document.activeElement))focus(i)}
  g.onfocus=()=>focus(i)
  g.onclick=()=>{focus(i);if(compact)at('node').scrollIntoView({block:'nearest'})}
  g.onkeydown=e=>{if(['Enter',' '].includes(e.key)){e.preventDefault();g.onclick()}}
 })
 Array.from(at('maps').children).forEach((b,i)=>b.setAttribute('aria-pressed',i===index))
 focus(start)
}
at('printMap').onclick=()=>window.print()
at('svgFile').onclick=()=>{
 const a=document.createElement('a')
 a.href=URL.createObjectURL(new Blob([new XMLSerializer().serializeToString(at('canvas').firstChild)],{type:'image/svg+xml'}))
 a.download='KrishiVoice-'+maps[active][0]+'.svg';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)
}
maps.forEach(([title],i)=>{
 const b=document.createElement('button');b.textContent=title;b.onclick=()=>draw(i);b.disabled=i===3;at('maps').append(b)
})
draw(0)
matchMedia('(max-width:760px)').onchange=()=>draw(active)
fetch('/api/integrations').then(r=>r.json()).then(items=>{
 const service=id=>{
  const s=items.find(x=>x.id===id)
  return {...node(s.name.split(' /')[0],'External',s.purpose,s.request+' → '+s.response,s.limitations,'backend/providers.mjs',s.endpoint+' · '+s.service),id}
 }
 const engine=node('Case engine','Server','Authorize each operation and bind it to the case version.','Role action → guarded provider request','Stop on an invalid version or missing allowance.')
 maps[3][1]=[capture,service('saaras'),validate,service('105b'),engine,service('mayura'),db,service('bulbul'),audio]
 maps[3][2]=['04','14','34','45','47','46','78','24']
 at('maps').children[3].disabled=false
}).catch(()=>at('maps').children[3].textContent='Service map unavailable')
