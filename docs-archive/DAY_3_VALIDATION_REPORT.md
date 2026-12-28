# Release gates
Each row has five equally weighted gates, fixed before development. A partial or unverified gate earns zero. Scope is the isolated demonstration.

| Area | Weight | Gates in order |
|---|---:|---|
|Voice|15|10 ASR transcripts / 10 extractions / 10 Prism routes / 10 translations / 10 paired summary and reply recordings|
|Evidence|10|schema tests / quote tests / missing prompts / held-out scoring / beat 21 on unchanged benchmark|
|Offline|10|record offline / reload / reconnect / duplicate protection / restart browser|
|Lifecycle|15|confirm / assign / expert decision / approved audio / acknowledge and resolve|
|Geo|10|filter / spatial and time bounds / deduplicate / accuracy exclusion / map drilldown|
|Documents|10|provider OCR / preview / human correction / duplicate guard / attachment|
|Assistant|10|due policy / grounded AI / approve and reject / execute / territory capacity|
|Communication|5|CSV / JSON / print / Voice Agents / WhatsApp|
|Security|5|role checks / quota / invalid input / secret scan / real authentication|
|Design|5|brand home / separate desk / narrow viewport / keyboard / motion preference|
|Delivery|5|tag / documentation / public push / deployment / fresh browser|

## Results · 27 December 2026

**93/100 on the judge-sandbox gates** if the public push is available. Each row awards weight × gates passed / 5. This narrower measure excludes production readiness, ecosystem breadth beyond the listed gates and external judging. It must not be interpreted as 93% of the full product vision. The gate definitions were committed in 5b07832.

| Area | Status | Gates | Points | Evidence or outstanding gate |
|---|---|---:|---:|---|
| Voice | Complete | 5 | 15 | [10 case runs](../evaluation/day3.json), 30 playable WAVs |
| Evidence | Complete | 5 | 10 | [28/30 familiar, 4/6 unseen](../EVALUATION.md) |
| Offline | Complete | 5 | 10 | Edge with synthetic microphone, Hindi, offline restart, replay returned one case |
| Lifecycle | Complete | 5 | 15 | [Resolved case](../evidence/d3-live-resolved.png) after inconclusive decision and explicit approval |
| Geo | Complete | 5 | 10 | [Unit tests](../evaluation/ops.test.mjs), five observations, three distinct matching farms and working case drill-down |
| Documents | Complete | 5 | 10 | [One page](../DOCUMENT_AI_EVALUATION.md), preview, correction, attachment and 409 on repeat. Operator-assisted only |
| Assistant | Partial | 4 | 8 | 24 h deadline, live matching 105B focus, accept and execute, rejection tested locally. Territory capacity pending |
| Communication | Partial | 2 | 2 | CSV and JSON downloads. Print invocation checked, printed output not audited. No Voice Agents or WhatsApp delivery |
| Security | Partial | 4 | 4 | Session enforcement, spending limit, invalid WAV and credential scan. Independent identities pending |
| Design | Partial | 4 | 4 | Separate pages, 375 px layout and reduced motion. Initial Tab focus only, full keyboard walkthrough pending |
| Delivery | Complete on publication | 5 | 5 | [Day 2 tag](https://github.com/balapraharsha/krishivoice/tree/day2-19be59a), docs, public Git, Vercel, Edge |

### Release observations

- 13 Python tests and 34 JavaScript tests. Run the commands in [README](../README.md). The first test pass used the previous spending ceiling. Both quota fixtures were updated with the new ceiling. A regression in symptom restoration prompted a narrower boundary rule. Both existing and new tests now pass.
- Edge on Windows with synthetic microphone and fresh persistent profile. Offline after loading desk, record, stop, close browser, relaunch offline, compare UUID, reconnect, reload and sync. Replaying the UUID returned one case. Wrong-role approval and premature speech returned 403. Invalid audio returned 422. Resolve survived refresh. A fresh context listed no cases and received 404 for the other ID.
- A second visitor imported the synthetic page, edited a field, attached, retried, located the observation, downloaded JSON and CSV and opened the marker. The first plan test exposed a closed panel. The retest completed pending → accepted → executed → reassigned. The print button invoked the browser print hook. The export files were not independently parsed.
- Edge widths 375, 768 and 1200 had no horizontal overflow on home, lab and desk. Thirty audio controls returned positive duration. Two Mermaid diagrams parsed. Axe found desk landmark and Odia language errors initially. After fixes it reported zero violations on those three initial desktop views. This excludes interaction states and screen-reader certification. One final 1200 px navigation pass recorded approximately 92 ms home, 192 ms desk and 155 ms lab to loadEventEnd. These are single-machine observations with possible cache effects.
- The public history and index were scanned against local credential values and common secret patterns. This cannot rule out all sensitive material. Only generated speech, invented text and demonstration screenshots are intended for release.
- Vercel deployment `dpl_3XbAUeGvC64rx2wAsxxSSwrqwtLm` and Sites backend `appgdep_6b303ab315088191b8d6bb27bbb41036`. Site source `c86dab457e75e43af0227ef206a94e4e97aecfc1`. No external submissions or social posts were sent.

### Free-credit accounting

The separate Day 3 speech ledger reserved ₹6.440 across two ten-case runs and the unseen pair. One Document AI page at ₹0.50 plus two Gemma 4 calls with 119 input and 87 output tokens at ₹35/₹90 per million imply roughly ₹0.512 more at [published rates](https://www.sarvam.ai/api-pricing). D1 showed ₹2.044 cumulative reserved, including earlier days and all visitors, with the cumulative ceiling raised from ₹2.60 to ₹4.60. Even counting the entire additional ₹2 hosted capacity, the incremental allocation totals about ₹8.95 of ₹15. Reservations and rate estimates are not a provider invoice. No purchase or paid top-up was made.

### Release boundary

No direct upload of arbitrary PDFs in the public desk, standalone document draft, verified external delivery, autonomous assignment, demonstrated enterprise sign-in or organizational isolation. [Roadmap](../ROADMAP.md) tracks these gaps. All geographic and speech examples are synthetic. Organizer eligibility, rank, points and new product approvals remain unverified.

## Extended release · supersedes the earlier operator-only boundary

**93/100 on the same frozen sandbox gates.** Dictate adds an eighth live-tested product path. Direct OCR strengthens an existing gate. Neither earns extra points in this matrix. All outstanding identity, territory, delivery, keyboard and third-party communication gates remain open. Eight of eleven requested ecosystem products have implementation and live evidence. This is not an organizer score.

- Implementation b64b331. Final Vercel deployment `dpl_2B8eravnMTQSmh51PZqPFMvxMVQ5`. [Live test notes](../EVALUATION.md), [Dictate draft](../evidence/dictation.png), [direct page](../evidence/direct-ocr.png) and [manual script export](../evidence/script-review.png).
- 53 tests passed, including all previous 47. Added coverage for draft persistence and confirmation, degraded Dictate output, document hash and result reuse, manual consent and unsupported actions, script approval boundaries and reference checks. These are local regression checks. No live agent tool call, media generation or Cowork task is claimed.
- Fresh Edge on Vercel with normal service-worker behavior verified real Dictate and direct Document AI. Both attachments persisted across reload and were visible to both reviewer roles. The final change fixed omission of the disabled location field. A fresh 375 px test without location consent then created a manual draft, recorded an exact-reference recommendation and exported an approved original script. Axe found zero violations on three initial pages. Two README diagrams parsed.
- Hosted free-credit ledger advanced from ₹2.044 to ₹3.349 cumulative. Three short Dictate calls reserved ₹0.105 and two single-page jobs reserved ₹1.200. No increase to the existing ₹4.60 hosted ceiling. Remaining hosted capacity at measurement was ₹1.251. These are reservations. The actual organization balance and invoice were not observable with the available API key. No new purchase or paid plan was requested.
- No provisioned Voice Agent, authenticated Content Studio workflow or Cowork workspace was available. Manual handoff tests do not count as execution by those products.

## Ecosystem follow-up · current evidence

At release 6009fa1, ten paths had verified outputs. The eleventh, Voice Agents, was exercised but failed the integrated save check. The original 93/100 sandbox score stays unchanged. The Voice Agents gate remains open. There is no leaderboard claim.

- 55 offline tests passed (13 Python and 42 JavaScript). Two new tests verify scoped draft capabilities including replay, wrong reference, permission denial, escalation, status and reset. A new browser session against Vercel also verified four successful calls and a persistent case after reload. [Direct API check](../evidence/intake-nine.png).
- [Dubbing event log](../evaluation/dubbing.json) records real job creation, upload, processing, separate export poll and WAV retrieval. Browser metadata returned 1.621 seconds for the original and 1.864 seconds for the Telugu version. [Deployed playback](../evidence/studio-nine.png).
- [Operations input](../evaluation/operations.json) → [Managed Agents API output](../evaluation/operations-report.md) and [Cowork transcription](../evaluation/cowork.md). Four correct identifiers. A premature closure suggestion was flagged. No changes dispatched.
- [Samvaad v1](../evaluation/samvaad-v1.json) and [v2](../evaluation/samvaad-result.json) completed with one provider pass each. The [actual excerpts](../evaluation/voice-review.json) explain why neither counts as a verified case. The tool editor separately created one persistent synthetic draft. Version 3 is an untested instruction change. Further runs required fresh authorization, recorded in the follow-up below.
- Vercel `dpl_95MFVq2RvdswQShec162ZrJfArRM`. No violations on axe scans of three initial views. Mermaid parsed both README diagrams.
- Pricing basis for a conservative two-second allocation at [₹40/min](https://docs.sarvam.ai/creative/api/dubbing/faq) is ₹1.34 rounded up, plus about ₹0.08 for source speech before tax. Agent usage and simulated conversations were not itemized in responses. The extra ₹20 authorization was a ceiling, not a cost measurement. No paid purchases, top-ups or calls were initiated.


## Samvaad follow-up · eleven verified workflows

The [fourth Hindi simulation](../evaluation/samvaad-v4.md) produced a genuine UUID receipt and one farmer-confirmed report in a fresh worker session. The [stored observations and audit events](../evaluation/samvaad-persistence.json) survived reload. The first three executions returned 422. All 43 JavaScript and 13 Python tests passed. This result covers the simulator, with no phone calls or automatic human approval. [Documentation verification](../VALIDATION.md).
