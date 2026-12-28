const upstream=process.env.KV_WORKER_URL
const allowed = new Set(['health','intake','admin','list', 'switch', 'worker', 'supervisor', 'expert', 'farmer'])

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'private, no-store')
  const endpoint = req.query.endpoint
  const fail = (status, detail) => res.status(status).json({detail})
  if (!allowed.has(endpoint)) return fail(404, 'Unknown endpoint')
  const write = !['list','health'].includes(endpoint)
  if (req.method !== (write ? 'POST' : 'GET')) return fail(405, 'Unsupported method')
  if(!upstream?.startsWith('https://')||!process.env.KV_PROXY_SECRET)return fail(503,'Worker connection unavailable')
  const headers = {'x-kv-proxy':process.env.KV_PROXY_SECRET,'x-kv-ip':req.headers['x-vercel-forwarded-for']||req.headers['x-forwarded-for']||''}
  const live=endpoint!=='intake'&&req.headers['x-kv-mode']==='live'
  const staff=endpoint!=='intake'&&req.headers['x-kv-mode']==='staff'
  if(staff)headers['x-kv-mode']='staff'
  const name=staff?'__Host-kvs':live?'__Host-kvl':'__Host-kv'
  if(live)headers['x-kv-mode']='live'
  const session = req.headers.cookie?.match(new RegExp('(?:^|; *)'+name+'=[a-f0-9-]{36}(?=;|$)'))?.[0].trim().replace(/^; */, '')
  if(live&&write&&!session)return fail(403,'Open a live workspace first')
  if (session && endpoint!=='intake') headers.cookie = session
  let body
  if (write) {
    if (endpoint==='intake') {
      const auth=req.headers['x-kv-grant']||req.headers.authorization||''
      const token=typeof auth==='string'&&auth.trim().match(/^(?:Bearer\s+)?([a-f0-9-]{36})$/i)?.[1]
      if (!token) return fail(401,auth?'Invalid tool authorization format':'Missing tool authorization')
      headers.authorization='Bearer '+token
    } else if (req.headers.origin !== 'https://' + req.headers.host || req.headers['x-field'] !== '1')
      return fail(403, 'Reload the demo and try again')
    if (!req.headers['content-type']?.startsWith('application/json')) return fail(415, 'Expected JSON')
    // Accept the six dynamic Hindi arguments as well as the full editor payload.
    // Never invent consent, confirmation, or a farmer observation.
    const input=req.body
    if(endpoint==='intake' && input && typeof input==='object' && !Array.isArray(input)){
      const fields=['crop','part','symptoms','time','consent','confirmed']
      const submission=fields.every(k=>Object.hasOwn(input,k)) &&
        Object.keys(input).every(k=>fields.includes(k)||k==='action'||k==='lang') &&
        (!Object.hasOwn(input,'action')||input.action==='submit_confirmed') &&
        (!Object.hasOwn(input,'lang')||input.lang==='hi-IN')
      const boolean=v=>v==='true'||v==='True'?true:v
      if(submission){
        body=JSON.stringify({...input,action:'submit_confirmed',lang:'hi-IN',
          consent:boolean(input.consent),confirmed:boolean(input.confirmed)})
      }else if(input.action==='draft' && input.consent==='true'){
        body=JSON.stringify({...input,consent:true})
      }else body=JSON.stringify(input)
    }else body = JSON.stringify(input)
    if (!body || Buffer.byteLength(body) > 1300000) return fail(413, 'Check recording length')
    Object.assign(headers, {'content-type':'application/json', 'x-field':'1', origin:upstream})
  }
  try {
    const result = await fetch(upstream + '/api/' + endpoint, {
      method:req.method, headers, body, redirect:'error', signal:AbortSignal.timeout(55000)
    })
    if (!result.headers.get('content-type')?.includes('application/json'))
      return fail(502, 'Service unavailable. Keep the draft and retry.')
    if(result.headers.has('retry-after'))res.setHeader('Retry-After',result.headers.get('retry-after'))
    const cookie = result.headers.getSetCookie().find(value=>value.startsWith(name+'='))
    if (cookie) res.setHeader('Set-Cookie', cookie)
    const data=await result.json()
    if(result.ok&&live&&endpoint==='list'&&(!data.live||!data.workspace))return fail(503,'Live workspace unavailable')
    if(endpoint==='intake' && !result.ok){
      // Only categorical diagnostics. Never log grants, request bodies or identifiers.
      const reasons=['Unsupported tool','Explicit consent and readback confirmation required',
        'Four separate observations required','Consent and language required',
        'Clarify crop, symptoms or location consent','Draft already exists']
      console.warn('intake rejected',result.status,reasons.includes(data.detail)?data.detail:'other')
    }
    return res.status(result.status).json(data)
  } catch {
    return fail(502, 'Connection interrupted. Keep the draft and retry.')
  }
}
