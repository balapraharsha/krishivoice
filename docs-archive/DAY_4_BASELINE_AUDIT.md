# Day 4 baseline · 28 December sprint

The public and local main branch matched [d8edd14](https://github.com/balapraharsha/krishivoice/tree/day3-d8edd14), now tagged day3-d8edd14. Application code was last released at b45fd4c. The checkout contained 172 tracked files. Python 13/13 and Node 43/43 passed. Fresh Vercel GETs to home, lab, desk and rehearsal returned 200. A new /api/list showed worker, zero cases and online true. Axe reported no violations on those three initial views. This is a baseline, not a security certification.

[Architecture](../ARCHITECTURE.md) covers the Vercel allowlist, Worker, D1, SQLite reference, service worker and IndexedDB. Reviewed the eleven [provider paths](../SARVAM_INTEGRATIONS.md), including separate operator scripts, scoped simulator grant and Cowork export. The availability flag does not reveal remaining account credits. The last documented cumulative reservation was ₹3.349 of ₹4.60, shared and subject to change. No new provider calls are budgeted. No authorized WhatsApp channel, organization roster or consenting pilot participants were supplied.

| Priority | Baseline finding | Acceptance check |
|---|---|---|
| P0 for real deployment | Role switching and self-issued sessions cannot authenticate real personnel. | Keep the deployment judge-only. Fail closed for organizational use. Test visitor isolation and revocation. |
| P1 | Offline restart renders an optimistic empty role bar. A failed initial list request leaves no automatic session refresh on reconnect. | Preserve drafts on failure and re-establish the session before sync. |
| P1 | History length can block an otherwise valid decision. Retries check language but not the submitted recording. | Verify long histories and reject conflicting audio without deleting the local draft. |
| P1 | Dependency scan reported advisories on Starlette 0.38.6 and python-dotenv 1.0.1 in the local reference. | Update compatible pins and rerun the scan and tests. |
| P1 | Audit attribution is role-only. No explicit session logout. | Revoke grant and session on exit, distinguish judge activity from staff activity. |
| P2 | No case search, workload summary or unified territory filter. Coordinates appear in grid labels. | Filter case queue, explain priorities and reduce location detail. |
| P2 | Missing fields and mixed-language ambiguity need clearer review prompts. | Test quote boundaries without training on the prior unseen scripts. |
| P3 | Home, workspace and lab have inconsistent navigation and old evaluation copy. | Recheck responsive layout, keyboard access and audio. |

## Gates set before implementation

1. Case through acknowledgement and resolution with reopen.
2. Eleven accessible workflows with accurate evidence boundaries.
3. Ten playable language sets.
4. Offline restart, retry and synchronization.
5. Server-enforced access or an isolated synthetic judge scope.
6. Documents, location and human-reviewed recommendations.
7. Approval, state and evidence checks.
8. No known critical or high-severity blockers within the released scope.
9. Existing and new regression tests pass.
10. Representative desktop and mobile browser checks.
11. Matching public documentation and artifacts.
12. Verified public revision and deployed application.

The historical 93/100 rubric is not carried forward. [Day 4 results](../DAY_4_VALIDATION_REPORT.md) assess each gate separately.
