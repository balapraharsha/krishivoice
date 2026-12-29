# Architecture

The [Workflow Lab](WORKFLOW_RUNNER.md) uses a Vercel coordinator and the original Worker APIs. Each private run uses a dedicated Worker session and one D1 case. The coordinator authenticates the session and restores durable checkpoints from D1.

## Current data model

The browser queues an observation in IndexedDB. The Worker checks session ownership, role, version and spend limits. D1 links the original source to confirmed fields and subsequent review events. A separate revisioned orchestration checkpoint restores a run after reload. The browser stores access state, so losing that browser session can prevent recovery. A reservation may survive an upstream failure to avoid double spending.

The [migrations](migrations) are authoritative. The optional pilot roster binds an organization and actor to a credential digest. A farmer additionally needs a case grant. Operator procedures and rollback are in the [pilot guide](evaluation/closure/SECURITY_AND_SAFETY_REPORT.md). D1 migrations do not automatically switch on that roster.

[Five interactive diagrams](https://krishivoice-vercel.vercel.app/architecture) · [Trust boundaries](SECURITY.md) · [Current walkthrough](hackathon/README.md)

## Request and review boundaries

```mermaid
flowchart LR
    Field[Field desk] --> Draft[(IndexedDB)]
    Draft -->|Explicit sync or retry| Proxy[Vercel API]
    Lab[Workflow Lab] --> Coordinator[Vercel coordinator]
    Proxy --> Worker[Owned Cloudflare Worker]
    Coordinator --> Worker
    Worker -->|Cases, versions, reservations| DB[(D1)]
    Worker -->|Authorized live calls| Provider[Sarvam]
    Field -->|Local rehearsal| Demo[Browser fixtures]
```

The [proxy](vercel/api) forwards a scoped session. [Worker routes](backend/routes.mjs) check permission and input before changing a case. Live audio goes through transcription. Text starts at extraction. Original observations and corrections remain separate. The lab also supports a persisted no-credit run with simulated decisions. Local FastAPI is a development reference outside this deployment.

```mermaid
flowchart TD
    Source[Source observation] --> Fields[Evidence validation]
    Fields --> Confirm[Worker confirmation]
    Confirm --> Assign[Supervisor assignment]
    Assign --> Inspect[Expert inspection]
    Inspect --> Approve[Approved message version]
    Approve --> Review[Translation review where applicable]
    Review --> Audio[Farmer playback]
    Audio --> Ack[Acknowledgement]
    Ack --> Close[Supervisor resolution]
```

Public roles are simulated. Real staff credentials require separate provisioning. Model output cannot grant approval. See [API examples](API.md), [deployment](DEPLOYMENT.md), [known limitations](LIMITATIONS.md) and the [prototype comparison](hackathon/provenance.md).

## Day 4 access modes

The public deployment retains the [isolated judge model](docs-archive/SECURITY_VALIDATION.md). The separate Worker setting `KV_MODE=organization` requires an independently provisioned `KV_ACCOUNTS` server secret and a separate origin and database. An empty roster denies login. Never configure a real roster on the public demo. The SQLite reference does not implement organization mode.

Each roster entry has `actor`, `org`, `role`, `digest` and optionally `records` for farmer case UUIDs. Provision a unique cryptographically random 32-byte access key per test identity, encoded as 64 lowercase hex characters. Store only SHA-256 over the UTF-8 key string in the digest field as lowercase hex. Use a private access channel. Shared or human-chosen passwords are unsuitable. Verify each identity and role outside the application. This limited evaluation mechanism is not SSO.

In this mode POST /api/switch accepts a credential instead of a requested role. The server rotates a one-hour HttpOnly session, looks up the roster on each request and derives the case namespace. Anonymous GET /api/list returns 401. A worker submits reports, a supervisor coordinates them and an expert records a finding and approves an update. A farmer is restricted to the listed records and approved projection. An administrator can read an aggregate count. POST /api/admin only accepts logout. All roles can submit a logout action with a UUID to their own role endpoint. Public intake grants, reset, synthetic seeding and judge role changes are disabled for organization mode. The 10-case and provider allowance design remains a demonstration constraint.
