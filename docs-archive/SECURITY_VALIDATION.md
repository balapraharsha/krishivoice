# Security validation · Day 4

[Baseline findings](DAY_4_BASELINE_AUDIT.md) · [Security policy](../SECURITY.md) · [Worker tests](../worker.test.mjs)

## Boundary tested

The public deployment uses an isolated synthetic judge session. The visitor may play four roles within that session. No production staff directory, customer tenant or real farmer records are connected. The local FastAPI server is loopback-only. The optional provisioned Worker mode was exercised against the local SQLite D1 adapter with generated fixtures. Only the judge deployment is released for public use.

| Control | Evidence and outcome |
|---|---|
| Session and organization | Provisioned requests without a session returned 401. Two independently provisioned workers in different organizations saw separate records. A foreign confirm returned 404. The server ignored forged organization and actor fields. |
| Least privilege | Forged role switch, administrator mutation, unassigned farmer audio request and worker approval returned 403. Administrator reads an aggregate count only. Same-organization staff have team-wide case visibility. |
| Logout and removal | End session invalidated the worker session. Removing its account denied a second active session. Judge logout revoked a previously issued tool grant and removed session cases. |
| Consent and approval | Samvaad submission requires two distinct flags. The grant cannot approve advice. Worker confirmation, supervisor assignment, expert decision and approval precede farmer playback. Resolution before acknowledgement returned 409. |
| Reliability and idempotency | Concurrent sync and extraction retries are covered. Reusing the ID with different audio now returns 409. Long prior history no longer blocks acknowledgement or resolution. The audit trail is mutable application data. |
| Input and output | Tests cover malformed WAV, missing key, unsupported facts, provider outage, quota limits, malformed suggestions, translation drift and degraded Dictate results. The public document path pins one synthetic page. Role projections hide private inspection drafts. |
| Cost and disclosure | Provider calls stay server-side. The judge session uses a 35-write minute bucket, ten case attempts and eight provider requests, plus a shared ₹4.60 reservation limit. Operator scripts have separate budgets. No new provider credits were used in Day 4 checks. |
| Dependencies | pip-audit initially returned 16 entries, including repeated IDs, against Starlette 0.38.6 and python-dotenv 1.0.1. After updating [pins](../requirements.txt), the resolver scan reported no known vulnerabilities. Starlette warns that its current TestClient HTTPX adapter is deprecated. There are no deployed npm dependencies in the Worker bundle. |

## Limits and follow-up

The tests are functional authorization checks against project code. No penetration test or security certification was performed. API limits cannot prevent all abuse by new anonymous sessions. The optional organization configuration is a small-team evaluation path. It needs external staff verification, provisioning, credential recovery, encrypted local storage, retention enforcement, stronger gateway controls and audit export before real data. The role-specific workflow cannot prove the person reviewing a case is an agronomist. Never use the shared browser profile for different staff. Provider delivery, native-language advice safety and user comprehension remain unvalidated.
