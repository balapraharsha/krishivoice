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
| Voice | Complete | 5 | 15 | [10 case runs](evaluation/day3.json), 30 playable WAVs |
| Evidence | Complete | 5 | 10 | [28/30 familiar, 4/6 unseen](EVALUATION.md) |
| Offline | Complete | 5 | 10 | Edge with synthetic microphone, Hindi, offline restart, replay returned one case |
| Lifecycle | Complete | 5 | 15 | [Resolved case](evidence/d3-live-resolved.png) after inconclusive decision and explicit approval |
| Geo | Complete | 5 | 10 | [Unit tests](evaluation/ops.test.mjs), five observations, three distinct matching farms and working case drill-down |
| Documents | Complete | 5 | 10 | [One page](DOCUMENT_AI_EVALUATION.md), preview, correction, attachment and 409 on repeat. Operator-assisted only |
| Assistant | Partial | 4 | 8 | 24 h deadline, live matching 105B focus, accept and execute, rejection tested locally. Territory capacity pending |
| Communication | Partial | 2 | 2 | CSV and JSON downloads. Print invocation checked, printed output not audited. No Voice Agents or WhatsApp delivery |
| Security | Partial | 4 | 4 | Session enforcement, spending limit, invalid WAV and credential scan. Independent identities pending |
| Design | Partial | 4 | 4 | Separate pages, 375 px layout and reduced motion. Initial Tab focus only, full keyboard walkthrough pending |
| Delivery | Complete on publication | 5 | 5 | [Day 2 tag](https://github.com/balapraharsha/krishivoice/tree/day2-19be59a), docs, public Git, Vercel, Edge |

### Release observations

- 13 Python tests and 34 JavaScript tests. Run the commands in [README](README.md). The first test pass used the previous spending ceiling. Both quota fixtures were updated with the new ceiling. A regression in symptom restoration prompted a narrower boundary rule. Both existing and new tests now pass.
- Edge on Windows with synthetic microphone and fresh persistent profile. Offline after loading desk, record, stop, close browser, relaunch offline, compare UUID, reconnect, reload and sync. Replaying the UUID returned one case. Wrong-role approval and premature speech returned 403. Invalid audio returned 422. Resolve survived refresh. A fresh context listed no cases and received 404 for the other ID.
- A second visitor imported the synthetic page, edited a field, attached, retried, located the observation, downloaded JSON and CSV and opened the marker. The first plan test exposed a closed panel. The retest completed pending → accepted → executed → reassigned. The print button invoked the browser print hook. The export files were not independently parsed.
- Edge widths 375, 768 and 1200 had no horizontal overflow on home, lab and desk. Thirty audio controls returned positive duration. Two Mermaid diagrams parsed. Axe found desk landmark and Odia language errors initially. After fixes it reported zero violations on those three initial desktop views. This excludes interaction states and screen-reader certification. One final 1200 px navigation pass recorded approximately 92 ms home, 192 ms desk and 155 ms lab to loadEventEnd. These are single-machine observations with possible cache effects.
- The public history and index were scanned against local credential values and common secret patterns. This cannot rule out all sensitive material. Only generated speech, invented text and demonstration screenshots are intended for release.
- Vercel deployment `dpl_3XbAUeGvC64rx2wAsxxSSwrqwtLm` and Sites backend `appgdep_6b303ab315088191b8d6bb27bbb41036`. Site source `c86dab457e75e43af0227ef206a94e4e97aecfc1`. No external submissions or social posts were sent.

### Free-credit accounting

The separate Day 3 speech ledger reserved ₹6.440 across two ten-case runs and the unseen pair. One Document AI page at ₹0.50 plus two Gemma 4 calls with 119 input and 87 output tokens at ₹35/₹90 per million imply roughly ₹0.512 more at [published rates](https://www.sarvam.ai/api-pricing). D1 showed ₹2.044 cumulative reserved, including earlier days and all visitors, with the cumulative ceiling raised from ₹2.60 to ₹4.60. Even counting the entire additional ₹2 hosted capacity, the incremental allocation totals about ₹8.95 of ₹15. Reservations and rate estimates are not a provider invoice. No purchase or paid top-up was made.

### Release boundary

No direct upload of arbitrary PDFs in the public desk, standalone document draft, verified external delivery, autonomous assignment, demonstrated enterprise sign-in or organizational isolation. [Roadmap](ROADMAP.md) tracks these gaps. All geographic and speech examples are synthetic. Organizer eligibility, rank, points and new product approvals remain unverified.
