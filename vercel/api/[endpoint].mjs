const upstream = 'https://krishivoice-field.balapraharshabsamrsr.chatgpt.site'
const allowed = new Set(['list', 'switch', 'worker', 'supervisor', 'expert', 'farmer'])

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'private, no-store')
  const endpoint = req.query.endpoint
  const fail = (status, detail) => res.status(status).json({detail})
  if (!allowed.has(endpoint)) return fail(404, 'Unknown endpoint')
  const write = endpoint !== 'list'
  if (req.method !== (write ? 'POST' : 'GET')) return fail(405, 'Unsupported method')
  const headers = {}
  const session = req.headers.cookie?.match(/(?:^|; *)__Host-kv=[a-f0-9-]{36}(?=;|$)/)?.[0].trim().replace(/^; */, '')
  if (session) headers.cookie = session
  let body
  if (write) {
    if (req.headers.origin !== 'https://' + req.headers.host || req.headers['x-field'] !== '1')
      return fail(403, 'Reload the demo and try again')
    if (!req.headers['content-type']?.startsWith('application/json')) return fail(415, 'Expected JSON')
    body = JSON.stringify(req.body)
    if (!body || Buffer.byteLength(body) > 1300000) return fail(413, 'Check recording length')
    Object.assign(headers, {'content-type':'application/json', 'x-field':'1', origin:upstream})
  }
  try {
    const result = await fetch(upstream + '/api/' + endpoint, {
      method:req.method, headers, body, redirect:'error', signal:AbortSignal.timeout(55000)
    })
    if (!result.headers.get('content-type')?.includes('application/json'))
      return fail(502, 'Service unavailable. Keep the draft and retry.')
    const cookie = result.headers.getSetCookie().find(value=>value.startsWith('__Host-kv='))
    if (cookie) res.setHeader('Set-Cookie', cookie)
    return res.status(result.status).json(await result.json())
  } catch {
    return fail(502, 'Connection interrupted. Keep the draft and retry.')
  }
}
