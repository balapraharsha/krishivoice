> **Deployment update** · The [owned Worker release](evaluation/OWNED_WORKER.md) verified the live workspace, three Workflow Lab cases and durable checkpoints on D1. See [current setup](DEPLOYMENT.md). References below to the blocked Sites release and embedded build are historical.

# Architecture

The [Workflow Lab](WORKFLOW_RUNNER.md) uses a Vercel coordinator and the original Worker APIs. Each private run uses a dedicated Worker session and one D1 case. The coordinator authenticates the session and restores durable checkpoints from D1.

## Current data model

The browser queues an observation in IndexedDB. The Worker checks session ownership, role, version and spend limits. D1 links the original source to confirmed fields and subsequent review events. A separate revisioned orchestration checkpoint restores a run after reload. The browser stores access state, so losing that browser session can prevent recovery. A reservation may survive an upstream failure to avoid double spending.

The [migrations](migrations) are authoritative. The optional pilot roster binds an organization and actor to a credential digest. A farmer additionally needs a case grant. Operator procedures and rollback are in the [pilot guide](evaluation/closure/SECURITY_AND_SAFETY_REPORT.md). D1 migrations do not automatically switch on that roster.

[Five interactive diagrams](https://krishivoice-vercel.vercel.app/architecture) · [Trust boundaries](SECURITY.md) · [Current walkthrough](hackathon/README.md)

## Historical Live Sandbox candidate

The deployed Vercel proxy relays X-KV-Mode live to the existing Worker. It requires a live capability and workspace hash from GET /api/list. An older upstream returns no such marker and the proxy fails closed. Publish the matching Worker to enable input. The test adapter uses SQLite. Production D1 publication remains open.

Browser-only Demo Mode uses sandbox.js. Live mode uses an independent HttpOnly session cookie, a live-prefixed database scope, session-bound IndexedDB and explicit sync. The server verifies workspace, origin, consent version and active role before processing. Uploaded audio is normalized to mono PCM. Typed observations enter extraction directly. Source quotes, corrections, approved message versions, localized text, audio keys and acknowledgement are separate. Only the reviewed version can be requested for translated playback.

See [current implementation and evidence](docs-archive/LIVE_SANDBOX.md). Older release sections below describe the legacy desk.

## Runtime boundaries

| Entry point | Execution | Storage |
| --- | --- | --- |
| [Worker origin](https://krishivoice-field.balapraharshabsamrsr.chatgpt.site/) | Sites hosts the [Worker](worker.mjs) and its embedded browser assets | Cloudflare D1 |
| [Primary Vercel sandbox](https://krishivoice-vercel.vercel.app/) | Static client and same-origin API proxy to the primary sandbox | Same D1 service, separate browser session |
| [GitHub Pages](https://balapraharsha.github.io/krishivoice/) | [Synthetic rehearsal](docs/sandbox.js) without a server API | Browser local storage |
| Local development | [FastAPI](field.py) serves the same web client and a reference API | SQLite |

The [Vercel proxy](vercel/api/%5Bendpoint%5D.mjs) is deployed separately with the contents of docs/ served at the root. This repository contains the primary Worker and web client. [build.mjs](build.mjs) writes the embedded Worker to `dist/server/index.js`. The host supplies the `DB` binding and `SARVAM_API_KEY` secret. On first use the Worker initializes session, case, lock, voice and cost tables. Local setup requires no Cloudflare account.

## Recording lifecycle

1. After an online visit the [service worker](docs/sw.js) can serve cached assets. Recording requires a secure browser context and microphone permission.
2. On stop the [client](docs/app.js) decodes the recording into 16 kHz mono PCM WAV and saves the draft with a UUID in IndexedDB. A recording in progress has not yet been saved.
3. Manual sync posts the draft. The hosted API checks the session, role, input format and quota. It stores the successful transcript and source recording before requesting extraction. The client removes the draft after a successful response.
4. A retry can reuse the transcript. The pair of session and UUID identifies a case. A time-limited lock serializes sync and voice requests for that case. Revision checks prevent stale writes. A network failure before persistence can still cause another provider request.
5. Corrections are logged alongside the original quotes. The supervisor can request clarification or assign the demo agronomist. A decision and a separate approved message precede farmer playback. Reopening removes the current update and returns the case to supervisor review.

The [security notes](SECURITY.md) explain demo identity and retention. A draft is local to its origin and browser profile. Reusing a UUID in a different session does not recover the old case.

## Geographic experiment

[clusters.py](clusters.py) accepts farm identifiers, canonical crop and symptom labels, observation timestamps, coordinates, accuracy and review tier. Each eligible observation anchors a backward-looking neighborhood. Defaults are 72 hours, 2 km Haversine distance, at least three distinct farms and at most 100 m reported position error.

The algorithm keeps the latest qualifying observation per farm, separates reported and verified tiers and returns membership with a reason. Neighborhoods may overlap. The deployed desk uses a separate [client-side grid](docs-archive/GEOSPATIAL_INTELLIGENCE.md) with optional worker-entered coordinates and a symmetric time window. These candidates have no demonstrated predictive or biological validity.

## Day 2 data path

The Worker embeds the [registry](docs/locales.js) and [domain checks](domain.mjs) at build time. Each report stores its original source, an audio reference for recordings, optional literal spans with half-open UTF-16 offsets, normalized terms and field edits in the existing D1 JSON body. Legacy rows without these additions remain readable. No destructive migration was needed.

The schema adds variety, stage, part, precision, area, unit, origin and uncertain wording. Controlled aliases are project-authored and incomplete. Numeric and unit checks are conservative. Multiple reported areas trigger review. Exact quoting cannot prove correct attribution. Clarification speech is transcribed online and returned for editing. The final text is appended on confirmation. The second recording is not archived.

Mayura creates a separate draft or reference, never a state transition. Prism suggests routine review or clarification from the transcript and facts. Both are optional. All roles remain within one sandbox session. The local Python reference uses the older schema. The build command is node build.mjs and the Worker requires DB and SARVAM_API_KEY.

## Day 3 routing and data

The [homepage](docs/index.html), [desk](docs/desk.html) and [lab](docs/lab.html) are separate documents. The desk caches the shell. Reopen the desk URL when offline. The lab streams static WAVs on demand. In the Worker mirror these recordings redirect to Vercel. The local Python entry point opens the desk directly.

| Route | Input | Result |
|---|---|---|
| GET /api/list | New or existing HttpOnly session | Role, available cases, service allowance flag |
| POST /api/switch | `{"role":"supervisor"}` | Changes this sandbox's role |
| POST /api/worker | `{"action":"sample","lang":"hi-IN","id":"<uuid>"}` | Synthetic case with state received |
| POST /api/supervisor | `{"action":"brief","id":"<uuid>"}` | Confirmed case with pending plan |
| POST /api/expert | `{"action":"uncertain","id":"<uuid>","note":"Needs inspection"}` | Inconclusive decision after assignment |
| POST /api/farmer | `{"action":"acknowledge","id":"<uuid>"}` | Acknowledged case projection |

Use same-origin JSON POST with X-Field set to 1. The [proxy](vercel/api/%5Bendpoint%5D.mjs) forwards only supported routes. Role mismatch returns 403, absent case 404, stale revision 409, validation 422 and quota 429. Plan execution requires an accepted plan on a confirmed case. The server checks model ID references. No generated action is executed without an explicit request. The direct assignment path remains available.

A confirmation or reopening sets a 24-hour follow-up target. A role change is not identity verification. Due dates and owner labels are illustrative. Session expiry can precede the deadline. D1 stores case JSON and revisions, plus voice cache and cost reservations. IndexedDB holds unsent drafts. Each attachment stores reviewed fields and the original page text. History belongs to the mutable session record and is not a tamper-proof audit log.

## Extended inspection paths

All new commands use the existing POST /api/{role} boundary, session, origin check, write ceiling and revision check. The [Worker](worker.mjs) holds provider credentials. The [case tools](docs/ops.js) never receive the subscription key.

| Command | Authority | Behavior |
|---|---|---|
| dictate | Worker | Validate 16 kHz WAV, hash bytes, reuse matching clip or call POST /v2/dictate. Preserve original finished text and available transcript. Save an editable draft |
| inspection | Worker | Save or confirm by digest. Reviewed entries become immutable through this command. Non-worker reviewers receive only reviewed inspections |
| parsePage / resumePage | Worker | Pin the public page digest. Submit Parse once per case and poll the stored job. Cache text from page one. Resume checks never accept client-specified job IDs |
| attach | Worker | Confirm corrected fields and original page text. Duplicate digest refused |
| guided | Worker | Consent, explicit confirmation, optional location permission and UUID. Manual draft only |
| prepareContent / approveContent | Supervisor / expert | Fixed source scripts and target language. Export only after expert review |
| recommend / reviewRecommendation | Supervisor | Synthetic record, exact ID and enumerated tasks. Acceptance records an outcome without assignment |

The scoped /api/intake tool endpoint and the operator-run integrations are described in [Agent workflows](docs-archive/AGENT_WORKFLOWS.md). A draft flag requests human attention inside the sandbox. Each Dictate clip and new Parse job consumes a provider-call slot. The ₹4.60 lifetime reservation ceiling and eight-call session cap are unchanged. Cases are demonstration records, not authenticated staff identities.


## Deployment procedure

1. Run `node build.mjs` and `node --check dist/server/index.js` with Node 24. The bundle embeds the desk and domain code. Provision a separate D1 database for staging, bind it as `DB` and inject `SARVAM_API_KEY` through the host secret store. Deploy the module entry point with the host's Worker runtime. First access initializes the tables. Keep the database binding stable across releases.
2. For the Vercel frontend, stage **only** the contents of `docs/` under `public/`, `vercel/api/` under `api/` and `vercel/vercel.json` at the deployment root. Configure the proxy's fixed upstream for your own Worker before deploying. Review recording redirects in `worker.mjs` for a fork. Never publish the checkout root as a static directory.
3. Use an authenticated Vercel project with no framework preset. Check the selected project and deploy the staged directory with `vercel deploy`. Test a synthetic case in preview before `vercel deploy --prod`. Verify the same session after reload and a separate visitor's empty list. Preview and production have separate cookies. Production deployment requires authorized hosting accounts, not just a local build.

## API examples

[Worker implementation](worker.mjs) · [Executable request examples](worker.test.mjs) · [Access limits](SECURITY.md)

A browser on the desk origin can create a synthetic case with the following sequence. The browser supplies Origin and the HttpOnly cookie. Keep the same ID on a retry. The response shown is a projection of the full record.

```js
const session = await fetch('/api/list').then(r => r.json())
if (session.role !== 'worker') throw new Error('Select Worker first')
const id = crypto.randomUUID()
const result = await fetch('/api/worker', {
  method: 'POST',
  headers: {'Content-Type': 'application/json', 'X-Field': '1'},
  body: JSON.stringify({id, action: 'sample', lang: 'hi-IN'})
})
const record = await result.json()
if (!result.ok) throw new Error(record.detail)
console.log(record.id === id, record.state, record.sample) // true, received, true
```

`GET /api/list` returns `{role, features, online, cases}` on the Worker. `online` indicates configured allowance, not a network probe. For live sync, use `action: 'sync'` and add `audio` as base64 WAV. A successful retry may reuse a stored transcript. Do not retry 403 or 422 blindly. Refresh after a conflict and check quota before retrying a 429.

`POST /api/intake` uses an isolated grant via `X-KV-Grant` or bearer authorization on Vercel. The proxy forwards a bearer token without a session cookie. Missing authorization returns 401, expired grants 403. The request below uses invented data.

```json
{"action":"submit_confirmed","lang":"hi-IN","crop":"cotton","part":"leaves","symptoms":"spots","time":"today","consent":true,"confirmed":true}
```

The receipt contains `reference` (UUID), `state`, `farmerConfirmed` and `helpRequested`. The server records draft and confirmation atomically under one grant. Same evidence replays the receipt. Changed evidence returns 409. The case remains received until a worker checks it. See [other tool actions and access](docs-archive/AGENT_WORKFLOWS.md).

## System architecture

```mermaid
flowchart TD
    Browser[Desk PWA] --> Drafts[(IndexedDB)]
    Browser --> Proxy[Vercel API proxy]
    Proxy --> Worker[Sites Worker]
    Worker --> DB[(D1 cases and voice cache)]
    Worker --> Provider[Sarvam APIs]
    Browser -. local reference .-> Local[FastAPI]
    Local --> SQL[(SQLite)]
    Local --> Provider
```

## Sarvam product interaction

```mermaid
flowchart TD
    Desk[Hosted desk] --> Saaras --> Model[105B extraction]
    Model --> Check[Worker review]
    Check --> Prism[Prism routing]
    Check --> Mayura[Mayura translation]
    Check --> Bulbul[Bulbul summary]
    Desk --> Dictate --> Check
    Desk --> Parse[Document AI] --> Check
    Voice[Samvaad simulator] --> Check
    Script[Evaluation script] --> Gemma[Token Factory comparison]
    Operator[Operator] --> Studio[Content Studio dubbing]
    Operator --> Cowork[Cowork operations report]
    Studio --> Review[Human review]
    Cowork --> Review
```

## Offline synchronization

```mermaid
sequenceDiagram
    participant B as Browser
    participant L as IndexedDB
    participant W as Worker
    participant D as D1
    B->>L: Save stopped WAV and UUID
    B->>W: Manual sync with session and UUID
    W->>D: Check case and acquire lock
    alt Completed case
        W-->>B: Existing case
    else Transcription succeeded
        W->>D: Save transcript before extraction
        W-->>B: Case or retryable failure
    end
    B->>L: Remove only after success
```

## Case lifecycle

```mermaid
stateDiagram-v2
    [*] --> received
    received --> confirmed
    confirmed --> clarify
    clarify --> confirmed
    confirmed --> assigned
    assigned --> verified
    assigned --> rejected
    assigned --> inconclusive
    verified --> approved
    rejected --> approved
    inconclusive --> approved
    approved --> acknowledged
    acknowledged --> resolved
    acknowledged --> confirmed : reopen
    resolved --> confirmed : reopen
```

## Document evidence

```mermaid
flowchart LR
    Page[Sample PNG] --> Hash{Digest matches}
    Hash -->|Yes| Parse[Submit Parse job]
    Hash -->|No| Stop[Reject]
    Parse --> Poll[Resume stored job]
    Poll --> OCR[Page one text]
    OCR --> Edit[Human correction]
    Edit --> Save[Attach once per digest]
```

## Geographic intelligence

```mermaid
flowchart TD
    A[Scenario or confirmed observations] --> B[Check accuracy and evidence state]
    B --> C[Match crop and symptom per anchor]
    C --> D[Filter Haversine distance and time]
    D --> E[Count distinct farm codes]
    E -->|Three or more| F[Suggest inspection]
    F --> G[Supervisor decides]
```

## Voice Agent tool execution

```mermaid
sequenceDiagram
    participant F as Simulated farmer
    participant A as Samvaad
    participant P as Vercel proxy
    participant W as Worker
    F->>A: Consent and four observations
    A->>F: Read back facts
    F->>A: Explicit confirmation
    A->>P: report_observation with grant
    P->>W: Validate shape and forward grant
    W->>W: Check scope and persist two audit events in D1
    W-->>P: UUID and farmerConfirmed
    P-->>A: Receipt for worker review
```

The [voice-to-case diagram](README.md#how-a-case-moves) shows the ordinary worker path. The [Samvaad trace](evaluation/samvaad-v4.md) covers the separate simulator route.


## Day 4 access modes

The public deployment retains the [isolated judge model](docs-archive/SECURITY_VALIDATION.md). The separate Worker setting `KV_MODE=organization` requires an independently provisioned `KV_ACCOUNTS` server secret and a separate origin and database. An empty roster denies login. Never configure a real roster on the public demo. The SQLite reference does not implement organization mode.

Each roster entry has `actor`, `org`, `role`, `digest` and optionally `records` for farmer case UUIDs. Provision a unique cryptographically random 32-byte access key per test identity, encoded as 64 lowercase hex characters. Store only SHA-256 over the UTF-8 key string in the digest field as lowercase hex. Use a private access channel. Shared or human-chosen passwords are unsuitable. Verify each identity and role outside the application. This limited evaluation mechanism is not SSO.

In this mode POST /api/switch accepts a credential instead of a requested role. The server rotates a one-hour HttpOnly session, looks up the roster on each request and derives the case namespace. Anonymous GET /api/list returns 401. A worker submits reports, a supervisor coordinates them and an expert records a finding and approves an update. A farmer is restricted to the listed records and approved projection. An administrator can read an aggregate count. POST /api/admin only accepts logout. All roles can submit a logout action with a UUID to their own role endpoint. Public intake grants, reset, synthetic seeding and judge role changes are disabled for organization mode. The 10-case and provider allowance design remains a demonstration constraint.

## Dispatch and receipts · sprint revision

The Vercel proxy forwards scoped traffic to the Sites Worker with D1. The deployed Worker is the authority. The five-field Python server and local rehearsal remain narrower reference paths. Shared pure functions live in [policy.js](docs/policy.js). Do not grant authority from browser-provided actor or territory fields.

- Staff configuration is server-managed. A provisioned worker sees their own unassigned cases and current assignments in covered zones. A supervisor chooses an eligible worker, with least other active assignments first and identity as the tie-breaker. Changing ownership immediately changes Worker visibility. Expert and supervisor review remains organization-wide. Judge sessions use two synthetic assignment identities and a switchable role.
- Supervisor list loads evaluate overdue open cases from server time. The policy appends one event per deadline cycle with an alternative eligible worker when available. Compare-and-swap prevents a stale snapshot from overwriting another write. This is refresh-triggered, without push or a scheduler. Confirmation and reopening set a fresh due time.
- The visit planner groups assigned cases by owner. It excludes unavailable or out-of-zone workers and locations missing coordinates or exceeding 100 m uncertainty. Sort by priority (+4 overdue, +2 severe, +1 help), UTC due hour, nearest next point, exact due time, then case ID. The first point has no origin distance. Distances are Haversine straight lines. No road, navigation or duration estimate. Approval recomputes the proposed order, rejects mismatches and saves the snapshot on the first stop. It never triggers dispatch. A later change may invalidate the suggestion. This is not an atomic multi-case reservation.
- The map permits exploratory filters. A saved lead review instead uses the displayed fixed 2 km and ±72 h policy across eligible session records with curated aliases and three distinct farm IDs. The supervisor records inspect, reject or inconclusive with reason on the anchor. Decisions concern inspection leads only. They do not verify member observations or predict outbreaks.
- Confirmation appends per-field original, model alias, parser, prior and confirmed value, actor and time. Expert case decisions distinguish individually checked fields. The alias is not an immutable model build. Translation drafts and approved-version references retain their originals. Only the separately approved original is delivered.
- A recipient can see a redacted reference, state and deadline before approval and after reopening. In-app availability, mark-as-read, reported playback end, acknowledgement and resolution are separate. A short optional recording is previewed locally. Submission requires explicit confirmation. The server checks format and basic signal, stores a digest, time, duration and version, and discards the recording. Neither playback nor a voice receipt proves comprehension.

## Runner checkpoint upgrade

The hosted runner still uses the encrypted session checkpoint plus the existing D1 case. The original Worker source now creates kv_checkpoint keyed by session with revision, sealed payload and expiry. POST /api/checkpoint uses the same origin and session checks plus conditional insert or revision-matched update. Vercel authenticates the encrypted snapshot and checks session, expiry and revision before restoring it. A lost response can recover from the next list call. The case mutation and checkpoint remain separate commits. Reset, logout and expiration cleanup include checkpoints. The new storage path is gated by runnerVersion 1 and remains locally tested only. See [release audit](WORKFLOW_RUNNER.md#release-freeze).

## Interactive maps and guided checkpoints

[Architecture](https://krishivoice-vercel.vercel.app/architecture) renders four SVG views from [atlas.js](docs/atlas.js). Select a node or use Tab and Enter to inspect dependencies. Orange paths touch the selected node. Arrows show flow, paired arrowheads show exchange and dashed lifecycle paths show recovery. Download the current SVG or print the overview. The Sarvam view reads the [public catalog](vercel/catalog.json) through the documentation endpoint. No Worker or external inference runs when browsing it.

The simulator uses the same Vercel coordinator, session binding and D1 checkpoint as Workflow Lab. Seven teaching chapters group 25 events. Stages 1–4 start intake, and stages 5–10 share the existing sync operation. Reading delays are browser timers between operations. Pause stops scheduling. A submitted request may finish and checkpoint. Review and replay use saved frames and cannot create a provider call. Refresh restores the current checkpoint and cumulative events, without reconstructing every transient screen. Inspect the originals before confirming staged quote corrections.

Summed event milliseconds measure recorded stage intervals. Wall-clock time includes network activity and pauses between requests. Neither figure is a bill or a provider-only latency. The approved original, reference translation and cached farmer audio have separate roles.

[December review branch scope and evidence](evaluation/closure/ARCHITECTURE_EXPLORER_REPORT.md)
