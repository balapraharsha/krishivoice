// Offline SQL preparation only. The executor needs D1 write permission.
import { readFileSync, writeFileSync } from 'node:fs'
import { pathToFileURL } from 'node:url'
import assert from 'node:assert/strict'
import { randomBytes, createHash } from 'node:crypto'
export function pilotStatement({ action, org, actor, operator, role, digest, id }) {
  for (const v of [org, actor, operator])
    assert.ok(typeof v === 'string' && /^[a-z0-9_-]{1,60}$/.test(v))
  const who = "org='" + org + "' AND actor='" + actor + "'"
  if (action === 'disable')
    return (
      "UPDATE kv_pilot SET active=0,operator='" + operator + "' WHERE " + who + ' AND active=1;'
    )
  if (action === 'provision' || action === 'rotate') {
    assert.ok(typeof digest === 'string' && /^[a-f0-9]{64}$/.test(digest))
    if (action === 'rotate')
      return (
        "UPDATE kv_pilot SET digest='" +
        digest +
        "',operator='" +
        operator +
        "' WHERE " +
        who +
        ' AND active=1;'
      )
    assert.ok(['worker', 'farmer', 'supervisor', 'expert'].includes(role))
    return (
      "INSERT INTO kv_pilot(org,actor,operator,role,digest) VALUES('" +
      [org, actor, operator, role, digest].join("','") +
      "');"
    )
  }
  assert.ok(typeof id === 'string' && /^[a-f0-9]{8}(-[a-f0-9]{4}){3}-[a-f0-9]{12}$/.test(id))
  if (action === 'revoke')
    return (
      "UPDATE kv_recipient SET enabled=0,operator='" +
      operator +
      "' WHERE " +
      who +
      " AND id='" +
      id +
      "' AND enabled=1;"
    )
  assert.equal(action, 'grant')
  return (
    "INSERT INTO kv_recipient(org,actor,id,operator,enabled) VALUES('" +
    [org, actor, id, operator].join("','") +
    "',1) ON CONFLICT(org,actor,id) DO UPDATE SET enabled=1,operator=excluded.operator;"
  )
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    const [input, out] = process.argv.slice(2),
      cmd = JSON.parse(readFileSync(input, 'utf8'))
    const credential = randomBytes(32).toString('hex')
    cmd.digest = createHash('sha256').update(credential).digest('hex')
    const sql = pilotStatement(cmd),
      options = { flag: 'wx', mode: 0o600 }
    if (['provision', 'rotate'].includes(cmd.action))
      writeFileSync(out + '.private', credential, options)
    writeFileSync(out + '.sql', sql, options)
  } catch {
    console.error('Invalid change or output already exists. No D1 command executed.')
    process.exitCode = 1
  }
}
