## Public verification

GET /api/health returns version, database, providerConfigured and remainingMilli. Remaining allowance is in thousandths of a rupee. Configuration is not a billing statement. GET /api/integrations returns the catalog and GET /api/integrations/prism returns one example without calling a model.

# API

The public origin is `https://krishivoice-vercel.vercel.app`. Vercel proxies desk operations to the Worker. The integration directory is served directly by Vercel.

## Integration directory

- `GET /api/integrations` returns an array of eleven public records. `GET /api/integrations/prism` returns one record by exact ID. The Vercel rewrite maps the latter to `/api/integrations?product=prism`.
- HTTP 200 returns JSON. Unknown IDs return 404. Unsupported methods return 405. No login, cookies, provider credentials, inference or D1 read is needed. Responses can be cached for 120 seconds.
- Each record provides id, name, category, model, purpose, stages, implementation, verification, evidence and limitations. Additional fields describe roles, operation flow, endpoint, action, service, access, source, request, response, input and output. Only documented receipts appear. Operator paths use null method and endpoint.
- Examples are archived excerpts or labeled illustrative envelopes. HTTP 200 from the directory means the documentation loaded. The separate receipt status describes a previous provider request.

For a guided run awaiting confirmation, the existing workflow input operation accepts crop and symptom quotes up to 80 characters from the current source. It stages corrections for confirmation without changing original evidence. Invalid quotes return 422 and late changes return 409. No new case mutation endpoint was added.

## Session and headers

`GET /api/list` starts a session and sets an `HttpOnly; Secure; SameSite=Strict` cookie that lasts 24 hours. Every `POST` needs that cookie, a same-origin `Origin`, `Content-Type: application/json` and `X-Field: 1`.

| `X-KV-Mode` | Session | Provider calls |
|---|---|---|
| not sent | Synthetic judge workspace | Allowed within the shared allowance |
| `live` | Live Sandbox. Each action also needs `workspace` (from `/api/list`) and `liveConsent: "review-v1"` | Allowed |
| `staff` | Private pilot, one-hour login | Allowed |

## Routes

| Method and route | Body | Returns |
|---|---|---|
| `GET /api/health` | | `version`, `database`, `providerConfigured`, `remainingMilli` |
| `GET /api/list` | | `role`, `cases`, `online`, `remainingMilli`; `workspace` in live and staff modes |
| `POST /api/switch` | `{"role": "supervisor"}`, or `{"credential": "<64 hex characters>"}` in staff mode | `{}` or `{"role"}` |
| `POST /api/{role}` | `{"id": "<uuid>", "action": "...", ...}` | The updated case |
| `POST /api/intake` | Voice-agent tool call with a temporary bearer grant | `reference`, `state` |

`remainingMilli` is in thousandths of a rupee.

## Case actions

| Role | Action | Case must be | Case becomes | Extra fields |
|---|---|---|---|---|
| worker | `sample` | new | received | `lang` |
| worker | `sync` | new | received | `lang`, `audio` (base64 mono 16 kHz PCM WAV, 0.1–30 s) |
| worker | `text` | new; live, runner or staff | received | `lang`, `text` (3–600 characters) |
| worker | `confirm` | received, clarify | confirmed | `facts.crop`, `facts.symptoms` |
| supervisor | `clarify` | confirmed | clarify | `note` |
| supervisor | `assign` | confirmed | assigned | `worker`; optional outside staff mode |
| expert | `verify`, `reject`, `uncertain` | assigned | verified, rejected, inconclusive | `note` |
| expert | `approve` | reviewed | approved | `note`, `cycle`, `version` |
| farmer | `voice` | approved or later | unchanged | |
| farmer | `acknowledge` | approved | acknowledged | `version` |
| supervisor | `resolve` | acknowledged | resolved | |
| farmer | `reopen` | acknowledged, resolved | confirmed | |

Optional tools: `translate`, `review`, `brief`, `answer`, `dictate`, `inspection`, `parsePage`, `resumePage`, `attach`, `locate`, `reassign`.

## Workflow Lab

`/api/workflow?op=OP&id=UUID`. Start with `op=config`. `GET` for `config`, `status`, `events`, `report`; `POST` for `run`, `step`, `input`, `retry`, `cancel`, `audio`, `reset`. The operation contract is in [WORKFLOW_RUNNER.md](WORKFLOW_RUNNER.md#architecture-and-api).

## Errors

Errors return `{"detail": "..."}`. A Worker `429` can also carry `limit`, and `Retry-After` when a retry time is known.

| Status | Meaning |
|---|---|
| 401 | Staff sign-in required |
| 403 | Missing session, wrong role or wrong origin |
| 404 | Unknown case or endpoint |
| 409 | The case changed or the step is out of order. Refresh |
| 410 | Workflow session expired |
| 413, 415, 422 | Too large, not JSON, or invalid |
| 429 | Shared allowance, session, IP or Sarvam limit |
| 502, 503 | Sarvam, Worker or database unavailable |

## Example

```sh
BASE=https://krishivoice-vercel.vercel.app
curl -s "$BASE/api/health"

curl -s -c jar "$BASE/api/list"
curl -s -b jar -H "Origin: $BASE" -H 'Content-Type: application/json' -H 'X-Field: 1' \
  -d '{"id":"11111111-1111-4111-8111-111111111111","action":"sample","lang":"hi-IN"}' \
  "$BASE/api/worker"
```

This creates an invented case and makes no Sarvam call.

## Workflow admission

A live run checks the available shared allowance against the WAV duration, extraction reservation, translation and original-language speech before intake. A 429 with insufficient allowance offers a no-credit run. Each provider call still needs an atomic reservation. Other sessions can spend the balance after admission. The authenticated coordinator uses a separate 1,200-request IP bucket per minute. The ordinary proxy retains 180.
