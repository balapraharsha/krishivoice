import test from 'node:test'
import { readFileSync, readdirSync } from 'node:fs'
import { randomBytes, createHash } from 'node:crypto'
import { sql, worker, env, origin, assert } from '../audit/helper.mjs'
import { pilotStatement } from '../scripts/pilot.mjs'
test('KV-20 staff roles share one case while farmer grant, tenant and revocation are enforced', async (t) => {
  for (const f of readdirSync('migrations')
    .filter((x) => x.endsWith('.sql'))
    .sort())
    sql.exec(readFileSync('migrations/' + f, 'utf8'))
  const cfg = {
    ...env,
    KV_STAFF: 'd1-v1',
    KV_DEPLOYED: '1',
    KV_PROXY_SECRET: 'fixture',
    KV_HARD_MILLI: '5000',
    KV_DAILY_MILLI: '5000',
  }
  const change = (action, actor, data = {}, org = 'east') =>
    sql.exec(pilotStatement({ action, org, actor, operator: 'qa', ...data }))
  const login = async (role, org = 'east') => {
    const credential = randomBytes(32).toString('hex'),
      digest = createHash('sha256').update(credential).digest('hex')
    change('provision', role, { role, digest }, org)
    let cookie = '',
      workspace
    async function call(path, data, status = 200) {
      const body = data && JSON.stringify({ ...data, workspace, liveConsent: 'review-v1' })
      const r = await worker.fetch(
        new Request(origin + '/api/' + path, {
          method: body ? 'POST' : 'GET',
          body,
          headers: {
            origin,
            cookie,
            'x-kv-ip': '192.0.2.6',
            'x-kv-mode': 'staff',
            'x-kv-proxy': 'fixture',
            'x-field': '1',
            'content-length': String(Buffer.byteLength(body || '')),
          },
        }),
        cfg,
      )
      const out = await r.json()
      assert.equal(r.status, status, path + ' ' + out.detail)
      if (path === 'switch' && r.ok) cookie = r.headers.get('set-cookie').split(';')[0]
      return out
    }
    assert.equal((await call('switch', { credential })).role, role)
    workspace = (await call('list')).workspace
    return (body, status) => call(body ? role : 'list', body, status)
  }
  assert.throws(() => change('provision', 'bad', { role: 'admin', digest: '0'.repeat(64) }))
  assert.throws(() => change('disable', "x' OR 1"))
  const [w, s, e, f, other] = await Promise.all([
    login('worker'),
    login('supervisor'),
    login('expert'),
    login('farmer'),
    login('farmer', 'west'),
  ])
  const id = crypto.randomUUID(),
    facts = { crop: 'Rice', symptoms: 'curled leaves' }
  t.mock.method(globalThis, 'fetch', async () =>
    Response.json({
      choices: [
        {
          message: {
            content: JSON.stringify({ ...facts, time: null, location: null, severity: null }),
          },
        },
      ],
    }),
  )
  await w({ id, lang: 'en-IN', action: 'text', text: 'Rice curled leaves' })
  await w({ id, action: 'confirm', facts })
  await s({ id, action: 'assign', worker: 'worker' })
  await e({ id, action: 'verify', note: 'Record reviewed', sign: 'record-reviewed' })
  await e({ id, action: 'approve', cycle: 1, version: 0, template: 'received' })
  assert.equal((await f()).cases.length, 0)
  assert.throws(() => change('grant', 'farmer', { id }, 'west'))
  change('grant', 'farmer', { id })
  assert.equal((await f()).cases[0].update, 'Report received.')
  assert.equal((await other()).cases.length, 0)
  await f({ id, action: 'acknowledge', version: 1 })
  assert.equal((await s({ id, action: 'resolve' })).state, 'resolved')
  change('revoke', 'farmer', { id })
  assert.equal((await f()).cases.length, 0)
  change('disable', 'farmer')
  await f(undefined, 401)
  assert.equal(sql.prepare('SELECT count(*) n FROM kv_pilot_log').get().n, 8)
})
