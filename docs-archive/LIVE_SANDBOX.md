> **Deployment update** · The [owned Worker release](../evaluation/OWNED_WORKER.md) verified the live workspace, three Workflow Lab cases and durable checkpoints on D1. See [current setup](../DEPLOYMENT.md). References below to the blocked Sites release and embedded build are historical.

# Live Sandbox verification

**Public acceptance is open.** The new client checks the Worker before enabling input. The Vercel proxy refuses a legacy response. The Sites connection returned 404 “Sites project not found” for both source credentials and D1 inspection, and listed zero editable sites. Restore editor access to the original site, publish the matching Worker and repeat testing through Vercel before inviting reviewers to record. The previous 240 checks describe the earlier release.

## Public check

Fresh private Edge contexts at 390 and 1440 pixels observed HTTP 503 for the live capability check. Capture and upload were hidden. The browser demo created a synthetic case with zero API calls. The legacy list returned 200. No live D1 case was created.

## Reviewer path

1. Open [the workspace](https://krishivoice-vercel.vercel.app/desk.html?live) in a private window. If unavailable, use [Demo Mode](https://krishivoice-vercel.vercel.app/desk.html?rehearse) for a separate synthetic rehearsal. Never enter personal data or precise locations.
2. When connected, read and accept the terms. Select the spoken language. For mixed speech enable the mixed option. Record up to 30 seconds or upload a short audio file up to 4 MB. Offline capture requires an initial connection. Replay the device draft, reconnect and choose Sync. Alternatively type a 3–600 character observation online.
3. Check the source quotes and fill missing observations. Optionally upload one metadata-stripped English PNG (220 KB, up to 2400 pixels per side) under Inspection document. Review OCR, correct fields and attach before editing the report. Confirm as Worker.
4. As Supervisor select a worker and assign. As Expert check the visible signs and record an observation-only decision. Write and approve a short update in the source language. Everyone here is a role-playing reviewer. No real inspection or expert credential is implied.
5. Under Language and evidence tools choose a different language. Translate, check the source and enter the reviewed wording, then approve the translation separately. As Farmer listen to the reviewed translation and acknowledge. As Supervisor resolve and reload. Check history and receipts, then end the session. Delete unsent device drafts first.

## Execution evidence

[Per-run JSON](../evaluation/live-sandbox.json) records actual Sarvam responses as status, timing and selected outputs. Edge private contexts at 390 px used the local Worker with its SQLite test adapter. The server key stayed outside the browser. All speech was synthetic. Tests entered through the UI with no mocked provider responses. The simulated reviewer used an explicitly reviewed Hindi string. No human speech, independent agronomist or deployed D1 result is claimed.

| Run | Outcome |
| --- | --- |
| en | Offline microphone using Windows speech synthesis, then online sync. A hidden form selector stopped the test after extraction. |
| en-b | Scoped selector reached approval. Mayura rendered agricultural field as मैदान. The review check stopped before audio. |
| en-c | New offline microphone capture, same script. The virtual microphone loop repeated the opening fragment. OCR recognized all four lines of a newly rendered PNG. Reviewed Hindi changed मैदान to खेत. Generated 82,834 WAV bytes, played, acknowledged, resolved. One SQLite row at revision 14. |
| hi-b, te-b | Separate uploads of existing synthetic Hindi and Telugu rice clips. Both extracted rice and reached received. |
| mixed-b | Concatenated Hindi and English test speech preserved both clauses. Extraction selected rice and did not separate the millet incident. Timing and location came from the second incident. A subsequent server guard requires an explicit single-incident check on mixed-mode confirmations. This was regression tested offline. Split distinct incidents manually. |
| text-c | New typed observation about pearl millet reached received through 105B. |

20 provider HTTP requests, 19 HTTP 200 and one 201. Six Saaras, seven 105B, one Document AI job creation plus three reads, two Mayura and one Bulbul. For en-c, response-header times were 468, 490, 273, 714 and 533 ms respectively for the five chargeable requests. Full Worker timings include additional overhead. The mixed clip is a splice, not natural code switching.

Across all seven runs the server reserved ₹1.943 against a separate ₹2 free-only authorization. Estimated pre-tax usage was about ₹0.995 using 29 rounded speech seconds, recorded token counts, 70 translation characters, 29 speech characters and one page at [published rates](https://docs.sarvam.ai/api/getting-started/pricing). This estimate is independent of the billing ledger. No additional public allocation was made.

## Capability matrix

LIVE means the stated operation executed in this local release, including a real API where named. SIMULATED denotes browser fixtures or role play. PARTIAL denotes incomplete scope or missing fresh execution. NOT IMPLEMENTED denotes no supported path in this workspace. Before refers to the inspected implementation. Historical evidence alone cannot establish LIVE.

| Capability | Before | Current | Boundary or proof |
| --- | --- | --- | --- |
| Demo Mode | SIMULATED | SIMULATED | sandbox.js and localStorage, no provider key |
| Microphone, upload, offline outbox | PARTIAL | LIVE | app.js, separate IndexedDB, manual sync, virtual mic |
| Restart, conflicts, duplicate receipts | PARTIAL | PARTIAL | journey.mjs with mocked services, one saved row after dropped response. No general merge |
| Typed observation | SIMULATED | LIVE | Former guided path ran local rules. New text action calls 105B |
| Saaras | PARTIAL | LIVE | speech-to-text, six synthetic clips |
| 105B | PARTIAL | LIVE | v2/chat/completions, quoted observations, seven reports |
| Bulbul | PARTIAL | LIVE | text-to-speech, exact approved localized wording and versioned cache |
| Mayura | PARTIAL | LIVE | translate, separate draft and reviewed text. Semantic drift observed |
| Document AI | PARTIAL | LIVE | doc-ai/v1/job/parse, status and results, new English PNG. No arbitrary PDFs |
| Prism | PARTIAL | PARTIAL | v2/systemone, optional gap review, no fresh call |
| Dictate | PARTIAL | PARTIAL | v2/dictate, inspection notes separate from decisions, no fresh call |
| Token Factory | PARTIAL | PARTIAL | evaluation/compare.mjs operator comparison only |
| Voice Agents | SIMULATED | SIMULATED | Historical Samvaad simulator and protected synthetic intake. Disabled for live sessions |
| Content Studio | PARTIAL | PARTIAL | External dubbing workflow, archived clips and operator handoff only |
| Cowork | PARTIAL | PARTIAL | Manual queue export and review, no automatic connector |
| Worker to supervisor resolution | PARTIAL | LIVE | Real state transitions with SQLite, approval, playback and acknowledgement |
| Staff identity and expert inspection | SIMULATED | SIMULATED | Role switches in one session. No verified staff or field visit |
| Hosted persistence and reviewer onboarding | PARTIAL | PARTIAL | Distinct cookies, consent and isolation tests. D1 release blocked |
| Adaptive multilingual interview | PARTIAL | PARTIAL | Missing-field prompts, optional voice clarification. No autonomous interview |
| Photo, document, speech and location fusion | PARTIAL | PARTIAL | Speech plus document tested. No photo analysis. Precise location disabled live |
| Agricultural publication RAG | NOT IMPLEMENTED | NOT IMPLEMENTED | No vetted retrieval corpus or citations |
| Uncertainty and escalation | PARTIAL | PARTIAL | Quote checks, clarification and inconclusive review. No external escalation |
| Duplicate incidents and spatial anomalies | PARTIAL | PARTIAL | Request IDs and legacy geographic grouping only. No live geographic anomaly model |
| Explainable priority | PARTIAL | PARTIAL | Supervisor ranking and reasons. No validation against field outcomes |
| Outcome feedback | PARTIAL | PARTIAL | Explicit reopen, no automated outcome suggestion |
| API receipts | PARTIAL | PARTIAL | Successful chargeable calls saved with case, failure details returned. No durable ledger for all failures |
| Analytics and reports | PARTIAL | PARTIAL | Session summary, JSON, CSV and print. No multi-tenant analytics |
| Unseen multilingual evaluation | PARTIAL | PARTIAL | New English script and text. No held-out human corpus |
| Accessibility and bandwidth | PARTIAL | PARTIAL | Local fonts, labels and service worker. English controls remain, no new network benchmark |
| External farmer notification | NOT IMPLEMENTED | NOT IMPLEMENTED | In-desk delivery only |

## Recheck without spending

Run Node 24 with `node --test worker.test.mjs evaluation/*.test.mjs`, then `python -B -m unittest test_field -q` after installing requirements. Build with `node build.mjs` and `node --check dist/server/index.js`. The Windows Edge harness `node audit/journey.mjs --live-mode` expects playwright-core installed in a sibling kv-browser-test directory. It mocks providers, records through the fake microphone, restarts the browser, drops a receipt, retries, resolves and reopens. The live provider runs above are separate. Do not repeat paid operations without a fresh allowance.
