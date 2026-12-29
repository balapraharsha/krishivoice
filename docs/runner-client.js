async function workflowRequest(op,data,id,slot=0){
 const url='/api/workflow?op='+op+(slot?'&slot='+slot:'')+(id?'&id='+encodeURIComponent(id):'')
 const response=await fetch(url,data?{method:'POST',headers:{'content-type':'application/json','x-field':'1'},body:JSON.stringify(data),signal:AbortSignal.timeout(58000)}:{cache:'no-store'})
 const result=await response.json()
 if(!response.ok){
  const retryAt=response.status===429&&Number.isFinite(result.retryAt)?result.retryAt:null
  const hint=retryAt?' Retry after '+new Date(retryAt).toLocaleString()+'.':''
  throw Object.assign(Error((result.detail||'Service unavailable')+hint),{status:response.status,retryAt})
 }
 return result
}
async function wav(file){
 if(!file||file.size>4000000)throw Error('Choose audio up to 4 MB.')
 const ctx=new OfflineAudioContext(1,480000,16000)
 const decoded=await ctx.decodeAudioData(await file.arrayBuffer())
 if(decoded.duration>30||decoded.duration<.1)throw Error('Choose 0.1–30 seconds.')
 const samples=decoded.getChannelData(0),buf=new ArrayBuffer(44+samples.length*2),v=new DataView(buf)
 for(const [offset,str] of [[0,'RIFF'],[8,'WAVEfmt '],[36,'data']])Array.from(str).forEach((c,i)=>v.setUint8(offset+i,c.charCodeAt(0)))
 for(const [i,n] of [[4,buf.byteLength-8],[16,16],[24,16000],[28,32000],[40,buf.byteLength-44]])v.setUint32(i,n,true)
 for(const [i,n] of [[20,1],[22,1],[32,2],[34,16]])v.setUint16(i,n,true)
 samples.forEach((x,i)=>v.setInt16(44+i*2,32767*Math.max(-1,Math.min(1,x)),true))
 let raw=''
 for(let i=0;i<buf.byteLength;i+=8192)raw+=String.fromCharCode(...new Uint8Array(buf.slice(i,i+8192)))
 return btoa(raw)
}
async function demo(lang){return (await fetch('/proof/'+lang+'.wav')).blob()}
