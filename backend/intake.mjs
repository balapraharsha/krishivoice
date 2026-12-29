import { issues, keys, analyse, approvedMessage } from '../domain.mjs'
export async function intake({ req, managed, stmt, now, send, tokenHash, check }) {
  check(!managed, 'Judge tools disabled', 403)
  const token = req.headers.get('authorization')?.match(/^Bearer ([a-f0-9-]{36})$/)?.[1]
  check(req.method === 'POST' && token, 'Scoped tool credential required', 401)
  check(Number(req.headers.get('content-length') || Infinity) <= 4096, 'Tool input too large', 413)
  const grant = await stmt(
    'UPDATE kv_grant SET calls=calls+1 WHERE digest=? AND expiry>? AND calls<20 AND EXISTS (SELECT 1 FROM kv_session s WHERE s.sid=kv_grant.sid AND s.expiry>?) RETURNING sid,id',
    await tokenHash(token),
    now,
    now,
  ).first()
  check(grant, 'Expired or unavailable tool grant', 403)
  const { sid: space, id: ref } = grant
  let input
  try {
    input = await req.json()
  } catch {
    check(false, 'Invalid JSON')
  }
  check(
    input &&
      typeof input === 'object' &&
      ['draft', 'confirm', 'status', 'escalate', 'submit_confirmed'].includes(input.action),
    'Unsupported tool',
  )
  const current = await stmt(
    'SELECT body,rev FROM kv_case WHERE sid=? AND id=?',
    space,
    ref,
  ).first()
  let item = current && JSON.parse(current.body)
  const receipt = () =>
    send({
      reference: ref,
      state: item.state,
      farmerConfirmed: !!item.farmerConfirmed,
      helpRequested: !!item.helpRequested,
    })
  // Single post-readback operation. Each synthetic conversation needs its own grant.
  const submit = input.action === 'submit_confirmed'
  if (submit) {
    const yes = (v) => v === true || v === 'true'
    const allowed = ['action', 'lang', 'consent', 'confirmed', 'crop', 'symptoms', 'part', 'time']
    check(
      Object.keys(input).every((k) => allowed.includes(k)) &&
        input.lang === 'hi-IN' &&
        yes(input.confirmed) &&
        yes(input.consent),
      'Explicit consent and readback confirmation required',
    )
    check(
      ['crop', 'symptoms', 'part', 'time'].every(
        (k) => typeof input[k] === 'string' && input[k].trim() && !input[k].includes('·'),
      ),
      'Four separate observations required',
    )
    input.consent = true
  }
  if (input.action === 'draft' || submit) {
    check(input.consent === true && Object.hasOwn(KV, input.lang), 'Consent and language required')
    const fieldsAllowed = ['crop', 'symptoms', 'part', 'time', 'location']
    check(
      fieldsAllowed.every(
        (k) => typeof (input[k] ?? '') === 'string' && (input[k] ?? '').length <= 100,
      ) &&
        input.crop?.trim() &&
        input.symptoms?.trim() &&
        (!input.location || input.locationConsent === true),
      'Clarify crop, symptoms or location consent',
    )
    const raw = Object.fromEntries(
      keys.map((k) => [k, fieldsAllowed.includes(k) ? input[k]?.trim() || null : null]),
    )
    const source = fieldsAllowed
      .map((k) => raw[k])
      .filter(Boolean)
      .join(' · ')
    check(!issues({}, source).some((v) => v.includes('instructions')), 'Observations only')
    if (item) {
      check(
        item.source === source &&
          item.lang === input.lang &&
          (!submit ||
            (item.model === 'tool-draft' &&
              item.farmerConfirmed === true &&
              item.samvaadSubmission === true)),
        'Draft already exists',
        409,
      )
      return receipt()
    }
    item = {
      id: ref,
      lang: input.lang,
      state: 'received',
      sample: true,
      source,
      ...analyse(source, raw, input.lang),
      model: 'tool-draft',
      history: [
        {
          at: now,
          role: 'worker',
          action: 'draft',
          note: 'Synthetic tool intake · worker review required',
        },
      ],
    }
    if (submit) {
      item.samvaadSubmission = true
      item.farmerConfirmed = true
      item.history.push({
        at: now,
        role: 'worker',
        action: 'confirm',
        note: 'Synthetic intake · tool attested consent and farmer readback. Worker review pending.',
      })
    }
    const result = await stmt(
      'INSERT OR IGNORE INTO kv_case SELECT ?,?,0,?,NULL WHERE EXISTS (SELECT 1 FROM kv_grant WHERE sid=? AND id=? AND expiry>?)',
      space,
      ref,
      JSON.stringify(item),
      space,
      ref,
      now,
    ).run()
    check(result.meta.changes === 1, 'Retry draft', 409)
    return receipt()
  }
  check(item && input.reference === ref, 'Unknown reference', 404)
  if (input.action === 'status') {
    // One synthetic reference per grant. Never pass report prose to a voice agent.
    const approved = approvedMessage(item)
    return send({
      reference: ref,
      state: item.state,
      farmerConfirmed: !!item.farmerConfirmed,
      helpRequested: !!item.helpRequested,
      updateAvailable: !!approved,
      version: approved?.number ?? null,
      statusMessage: approved
        ? 'An approved update is available in your case inbox.'
        : 'No approved update is available yet.',
    })
  }
  const flag = input.action === 'confirm' ? 'farmerConfirmed' : 'helpRequested'
  check(input.action === 'escalate' || input.confirmed === true, 'Explicit confirmation required')
  if (item[flag]) return receipt()
  check(item.state === 'received' && item.model === 'tool-draft', 'Worker already reviewing', 409)
  item[flag] = true
  item.history.push({
    at: now,
    role: 'worker',
    action: input.action,
    note: 'Tool intake · ' + flag,
  })
  const changed = await stmt(
    'UPDATE kv_case SET body=?,rev=rev+1 WHERE sid=? AND id=? AND rev=?',
    JSON.stringify(item),
    space,
    ref,
    current.rev,
  ).run()
  check(changed.meta.changes === 1, 'Refresh draft', 409)
  return receipt()
}
