// Restricted to the labelled rice benchmark. Do not seed unknown reports.
export function keyterms(locale) {
  return [...new Set([locale.crop, locale.part, locale.color])].filter(
    (term) => typeof term === 'string' && term.length > 0 && term.length <= 64,
  )
}

export function probabilities(values) {
  const { clarify, routine } = values || {}
  if (
    ![clarify, routine].every((n) => Number.isFinite(n) && n >= 0 && n <= 1) ||
    Math.abs(clarify + routine - 1) > 0.001
  )
    return null
  return { clarify, routine }
}

export function providerClient({
  env,
  budget,
  sid,
  hosted,
  stmt,
  day,
  hard,
  daily,
  limited,
  live,
  runner,
  now,
  receipts,
  check,
}) {
  return async (endpoint, payload, cost) => {
    check(env.SARVAM_API_KEY, 'Speech service is not configured', 503)
    await budget(sid + ':calls', 1, 8)
    if (hosted) {
      check(Number.isSafeInteger(cost) && cost > 0, 'Invalid reservation', 503)
      // One conditional SQLite write across all sessions and isolates.
      const reserved = await stmt(
        `UPDATE kv_spend SET day=?,
    today=(CASE WHEN day=? THEN today ELSE 0 END)+?, total=total+?
    WHERE id=1 AND day<=? AND total+?<=?
    AND (CASE WHEN day=? THEN today ELSE 0 END)+?<=? RETURNING total`,
        day,
        day,
        cost,
        cost,
        day,
        cost,
        hard,
        day,
        cost,
        daily,
      ).first()
      if (!reserved) {
        const row = await stmt('SELECT total FROM kv_spend WHERE id=1').first()
        if (row.total + cost > hard || cost > daily) limited('Shared reservation ceiling')
        limited('Daily allowance exhausted', 86400 - (now % 86400))
      }
    } else await budget('free-v1', cost, 4600)
    const headers = { 'api-subscription-key': env.SARVAM_API_KEY }
    const form = payload instanceof FormData
    if (!form) headers['content-type'] = 'application/json'
    let res, transport
    const started = Date.now()
    try {
      res = await fetch('https://api.sarvam.ai/' + endpoint, {
        method: 'POST',
        headers,
        body: form ? payload : JSON.stringify(payload),
        redirect: 'manual',
        signal: AbortSignal.timeout(30000),
      })
    } catch (error) {
      transport = ['TimeoutError', 'TypeError', 'AbortError'].includes(error.name)
        ? error.name
        : 'Network failure'
    }
    if (live || runner) {
      /** @type {import('./contracts').ProviderReceipt} */
      const receipt = {
        endpoint,
        ...(transport ? { transport } : {}),
        status: res?.status || 0,
        elapsedMs: Date.now() - started,
        reservedMilli: cost,
        at: now,
      }
      receipts.push(receipt)
      if (res?.status === 429)
        throw Response.json(
          { detail: 'Provider rate limited', limit: 'Sarvam', receipts },
          {
            status: 429,
            headers: {
              'cache-control': 'no-store',
              ...(res.headers.get('retry-after')
                ? { 'retry-after': res.headers.get('retry-after') }
                : {}),
            },
          },
        )
      if (!res?.ok)
        return Promise.reject(
          Response.json(
            { detail: endpoint + ' failed. Check the input or retry later.', receipts },
            { status: res?.status === 429 ? 429 : 502, headers: { 'cache-control': 'no-store' } },
          ),
        )
    }
    if (res?.status === 429) limited('Sarvam', res.headers.get('retry-after'))
    check(res?.ok, endpoint + ' unavailable. Draft retained or read the text.', 502)
    const parsed = await res
      .json()
      .catch(() => check(false, 'Provider response unreadable. Retry.', 502))
    if (
      runner &&
      Number.isSafeInteger(parsed?.usage?.prompt_tokens) &&
      Number.isSafeInteger(parsed.usage.completion_tokens)
    ) {
      receipts.at(-1).tokens = {
        input: parsed.usage.prompt_tokens,
        output: parsed.usage.completion_tokens,
      }
    }
    return parsed
  }
}
