// Shared pure projections. Only the Worker can authorize or store a decision.
globalThis.KVPolicy=(()=>{
 const zone=g=>!Number.isFinite(g?.lat)?'Unknown':g.lat>=20?'North':'South'
 const accurate=g=>Number.isFinite(g?.lat)&&Number.isFinite(g.lon)&&g.accuracy>0&&g.accuracy<=100
 const matches=(w,c)=>w.available&&(w.zones.includes('*')||w.zones.includes(zone(c.geo)))
 function choices(team,rows,c){
  return team.filter(w=>matches(w,c)).map(w=>({...w,load:rows.filter(t=>t.id!==c.id&&t.owner===w.id&&t.state==='assigned').length}))
   .sort((a,b)=>a.load-b.load||a.id.localeCompare(b.id))
 }
 function km(a,b){
  const r=Math.PI/180
  return 12742*Math.asin(Math.min(1,Math.sqrt(Math.sin((a.lat-b.lat)*r/2)**2+Math.cos(a.lat*r)*Math.cos(b.lat*r)*Math.sin((a.lon-b.lon)*r/2)**2)))
 }
 const priority=(c,now)=>(now>=c.due?4:0)+(/high|severe|urgent|गंभीर|తీవ్ర/i.test(c.facts?.severity||'')?2:0)+(c.helpRequested?1:0)
 function itinerary(team,rows,now){
  return team.map(w=>{
   const owned=rows.filter(c=>c.owner===w.id&&c.state==='assigned')
   const pending=owned.filter(c=>matches(w,c)&&accurate(c.geo)),stops=[]
   let last
   while(pending.length){
    const distance=c=>last?km(last,c.geo):0
    pending.sort((a,b)=>priority(b,now)-priority(a,now)||Math.floor(a.due/3600)-Math.floor(b.due/3600)||distance(a)-distance(b)||a.due-b.due||a.id.localeCompare(b.id))
    const c=pending.shift()
    stops.push({id:c.id,priority:priority(c,now),due:c.due,km:last?Number(distance(c).toFixed(2)):null})
    last=c.geo
   }
   return {worker:w.id,stops,excluded:owned.filter(c=>!stops.some(s=>s.id===c.id)).map(c=>c.id)}
  })
 }
 function deadline(c,now){
  return c.due&&c.state!=='resolved'&&now>=c.due&&!c.escalations?.some(e=>e.due===c.due&&e.cycle===(c.cycle||0))
 }
 function canonical(v){
  const s=String(v||'').normalize('NFC').trim().toLowerCase()
  for(const [id,re] of Object.entries({rice:/^(rice|paddy|dhan|vari|nel|bhatta|nellu|bhaat|dangar|jhona|dhana|धान|వరి|நெல்|ಭತ್ತ|നെല്ല്|भात|ধান|ધાન|ਝੋਨਾ|ଧାନ)$/u,
   cotton:/^(cotton|कपास|పత్తి)$/u,maize:/^(corn|maize|makka|मक्का|మొక్కజొన్న)$/u,
   yellow:/^(yellow leaves|yellowing|leaves turning yellow|पीले पत्ते|పసుపు ఆకులు)$/u,
   spots:/^(leaf spots|spots|पत्तों पर दाग|మచ్చలు)$/u})){
   if(re.test(s))return id
  }
  return s
 }
 function forwarded(c){
  const origin=String(c.facts?.origin||'').normalize('NFKC').replace(/[\u200B-\u200F\uFEFF]/gu,'')
  return /\b(?:forward(?:ed)?|second[- ]?hand|relayed|hearsay)\b|फॉरवर्ड|ఫార్వర్డ్|முன்னனுப்ப|ಫಾರ್ವರ್ಡ್|ഫോർവേഡ്|फॉरवर्ड|ফরোয়ার্ড|ફોરવર્ડ|ਫਾਰਵਰਡ|ଫରୱାର୍ଡ/iu.test(origin)
 }
 function cohort(rows,anchor){
  const ok=c=>!forwarded(c)&&accurate(c.geo)&&c.geo.farm&&c.facts?.crop&&c.facts.symptoms&&c.finding!=='reject'&&c.state!=='clarify'
  if(!ok(anchor))return []
  return rows.filter(c=>ok(c)&&['crop','symptoms'].every(k=>canonical(c.facts[k])===canonical(anchor.facts[k]))&&
   Math.abs(c.geo.observed-anchor.geo.observed)<=259200&&km(c.geo,anchor.geo)<=2).sort((a,b)=>a.id.localeCompare(b.id))
 }
 function validDraft(d){
  if(!d||!Object.hasOwn(KV,d.lang)||typeof d.id!=='string'||!/^[a-f0-9-]{36}$/.test(d.id)||d.action!=='sync'||typeof d.audio!=='string'||d.audio.length>1280100)return false
  let raw
  try{raw=atob(d.audio)}catch{return false}
  const word=i=>raw.charCodeAt(i)+256*raw.charCodeAt(i+1)
  const size=i=>word(i)+65536*word(i+2)
  return raw.length>=3244&&raw.length<=960044&&raw.length%2===0&&raw.startsWith('RIFF')&&size(4)===raw.length-8&&raw.slice(8,16)==='WAVEfmt '&&size(16)===16&&word(20)===1&&word(22)===1&&size(24)===16000&&size(28)===32000&&word(32)===2&&word(34)===16&&raw.slice(36,40)==='data'&&size(40)===raw.length-44&&btoa(raw)===d.audio
 }
 return {forwarded,validDraft,choices,itinerary,deadline,canonical,cohort,zone,priority}
})()
