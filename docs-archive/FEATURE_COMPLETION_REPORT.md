# Closure from c56efda

[Extraction freeze](../EVALUATION.md) closes 14-01 and 19-29 on coverage. [Final evidence](CLOSURE.md). Sprint retests below are historical.

|Scope|Frozen N|Before|After|After %|
|---|---|---|---|---|
|Original roadmap|204|130|136|66.7|
|Blueprint §4 unconditional MVP|58|57|58|100.0|
|Extended Day 3 product paths|11|9|11|100.0|
|Frontend|27|20|20|74.1|
|Security and reliability|27|14|14|51.9|
|Field research|12|0|0|0.0|
|Production prerequisites|37|15|15|40.5|

[Verification](SPRINT_VERIFICATION.md) · [Remaining](../LIMITATIONS.md). Each denominator uses the ID sets below without substitutions. Local fixtures qualify only for the explicitly bounded engineering criteria.

|ID|Implementation|Retest|
|---|---|---|
|03-12|docs/locales.js labels + docs/app.js render|evaluation/browser.mjs confirmed corrected reports with 13 localized labels across ten scripts at 360 px. No language-expert certification.|
|05-07|docs/app.js ononline|evaluation/offline.cjs reconnect to list after offline launch and manually sync|
|05-18|docs/app.js sync|evaluation/offline.cjs dropped connection, ID retained through two malformed acknowledgements, final receipt|
|07-16|docs/ops.js territory|Elapsed observed hours on each grid report, checked on synthetic deployed grid|
|07-22|docs/policy.js cohort + worker.mjs clusterDecision|worker.test.mjs three farms, role and membership checks, inspection, reject and inconclusive review|
|08-05|docs/policy.js choices + worker.mjs assignWorker|Eligible least-loaded person first, no automatic dispatch. Organization dispatch and Travel ordering tests|
|08-07|docs/policy.js choices and itinerary|Assignments by identity, load and exclusions verified in Travel ordering|
|08-08|docs/policy.js itinerary + docs/ops.js dispatchPanel|Travel ordering test and Edge order approval. Straight lines, no road estimates|
|08-13|worker.mjs supervisor list + KVPolicy.deadline|One escalation per deadline cycle, on supervisor refresh only. Controlled clock and repeated requests|
|08-14|worker.mjs KV_SLA_HOURS|Controlled two-hour policy, one hour session expiry, 24-hour judge default|
|11-06|docs/app.js voice and worker.mjs voice|Edge isolated Worker played saved audio, retried using cache, recorded ended, rejected stale playback|
|11-13|docs/desk.html print media + docs/ops.js operate|Selected report 1039 px, other report 0 in print emulation|
|13-03|worker.mjs identity lookup|Provisioned session refused after simulated expiry in Organization dispatch|
|13-25|worker.mjs D1 kv_case|Same synthetic case ID retrieved in same cookie session across deployment 88d5bb4|
|14-02|evaluation/domain.test.mjs and evaluation/field-policy.test.mjs|17 baseline probes plus distinct retained source, diagnostic claim and uncertain correction challenges. See sprint scenario ledger|
|14-03|evaluation/field-policy.test.mjs|15 separate named membership inputs|
|14-04|worker.test.mjs|14 baseline paths plus expert rejection, independent owner workflow, scoped voice and version tests|
|14-05|evaluation/offline.cjs and worker.test.mjs|Ten failure and recovery paths in ledger|
|14-06|worker.test.mjs|Six baseline paths plus four malformed or rejected provider-response recoveries|
|15-05|docs/index.html and lab.html|Keyboard activation at 390 px reached platform, walkthrough, desk, rehearsal, Lab and Hindi and Telugu targets|
|15-08|docs/app.js microphonePlot|evaluation/offline.cjs asserts nonempty canvas during fixture recording and hidden canvas on stop|
|19-03|worker.mjs confirm lineage|Per-key confirmation status, actor and time, checked in organization and revision tests|
|19-04|worker.mjs confirm lineage|Append-only corrections, previous value, source and status verified by Clarification keeps original transcript test|
|19-06|worker.mjs caseReview + docs/ops.js workflowTools|Per-field checked flag recorded separately from the case decision. Versioned farmer events probe|
|19-09|docs/policy.js canonical|Known aliases normalized in cohort and grid. Hindi paddy fixture and conflicting crop exclusions|
|19-10|docs/policy.js canonical|Curated normalized symptom equivalence and negation exclusion in Fixed lead tests|
|19-12|docs/ops.js territory and workflowTools|Membership shown for the anchor and review snapshot. See cluster decision and grid checks|
|19-14|worker.mjs assignWorker|Supervisor, availability, territory and ownership checks with independent provisioned accounts|
|19-25|worker.mjs project + docs/app.js render|Redacted farmer case is visible after reopening, before a new update. Edge case test|
|19-35|worker.test.mjs twelve-request burst|12 same-ID writes and one independent ID, 11 conflicts, two cases, replay without extra provider calls|
|19-66|domain.mjs triage and worker.mjs findingScope|Advisory routine cannot suppress missing context. Expert finding scoped to observation. No diagnosis state in API|
|19-68|worker.mjs assignWorker and visible|Authoritative assignment, worker-specific list and mutation isolation, reassignment and history. Organization dispatch probe|
|19-70|docs/ops.js recordReceipt + worker.mjs voiceAck|Edge synthetic mic, preview, explicit consent, fingerprint receipt, wrong version and silence refused. Not biometric or semantic verification|

---

# Audit baseline · 84ea531

Scope was selected by requirement ID before scoring. Complete only counts as 1. All other statuses remain in the denominator. IDs repeat across views, never within one. [Matrix](FEATURE_TRACEABILITY_MATRIX.md).

|Scope|N|COMPLETE|PARTIAL|NOT IMPLEMENTED|UNVERIFIED|BLOCKED|DEFERRED|REGRESSION|Verified|
|---|---|---|---|---|---|---|---|---|---|
|Original roadmap|204|130|136|66.7|
|Blueprint §4 unconditional MVP|58|57|58|100.0|
|Extended Day 3 product paths|11|9|11|100.0|
|Frontend|27|20|20|74.1|
|Security and reliability|27|14|14|51.9|
|Field research|12|0|0|0.0|
|Production prerequisites|37|15|15|40.5|
|All audit checks|418|196|133|31|36|3|19|0|46.9%|

The original vision is an auditable decomposition of the eight pillars, outcomes and dated commitments. Repeated targets map once. The wider inventory also includes later audit criteria, earlier blueprint requirements and explicit exclusions. MVP is an engineering interpretation of unconditional Musts in blueprint §4 (private planning document). Conditional WhatsApp is outside that subset. Production is a prerequisite checklist, not a probability. No maturity estimate or leaderboard points enter these ratios.

**Original roadmap** 02-01, 02-02, 02-03, 02-04, 02-05, 02-06, 02-07, 02-08, 02-09, 03-01, 03-02, 03-03, 03-06, 03-07, 03-08, 03-09, 03-12, 03-13, 03-14, 03-15, 03-18, 04-01, 04-02, 04-03, 04-04, 04-06, 04-08, 04-09, 04-10, 04-12, 04-13, 04-14, 05-01, 05-02, 05-03, 05-05, 05-08, 05-10, 05-11, 05-13, 05-14, 05-15, 05-16, 05-17, 06-02, 06-03, 06-04, 06-06, 06-08, 06-09, 06-10, 06-11, 06-15, 06-17, 07-01, 07-02, 07-05, 07-07, 07-08, 07-09, 07-11, 07-13, 07-14, 07-15, 07-16, 07-17, 07-18, 07-19, 07-20, 07-22, 07-23, 08-01, 08-02, 08-03, 08-05, 08-07, 08-08, 08-09, 08-10, 08-12, 08-13, 08-14, 08-15, 08-16, 08-17, 11-03, 11-07, 12-01, 12-02, 12-03, 12-04, 12-05, 13-01, 13-05, 13-06, 13-09, 13-12, 13-13, 13-14, 13-15, 13-16, 13-17, 13-20, 13-22, 13-25, 13-26, 13-27, 14-01, 14-02, 14-03, 14-04, 14-05, 14-06, 14-07, 14-08, 14-11, 14-12, 14-13, 14-14, 14-15, 14-16, 14-17, 14-18, 14-19, 14-20, 14-21, 14-22, 14-23, 16-06, 16-07, 16-08, 16-10, 19-01, 19-02, 19-03, 19-04, 19-05, 19-06, 19-07, 19-08, 19-09, 19-10, 19-11, 19-12, 19-13, 19-14, 19-15, 19-16, 19-17, 19-18, 19-19, 19-20, 19-25, 19-26, 19-27, 19-28, 19-29, 19-34, 19-35, 19-52, 19-53, 19-54, 19-55, 19-56, 19-57, 19-58, 19-59, 19-60, 19-61, 19-65, 19-68, 19-73, 19-80, 20-01, 20-02, 20-03, 20-04, 20-05, 20-06, 20-07, 20-08, 20-09, 20-10, 20-11, 20-12, 20-13, 20-14, 20-18, 20-21, 20-22, 20-23, 20-24, 20-25, 20-26, 20-27, 20-28, 20-29, 20-30, 20-31, 20-32, 20-33, 20-34, 20-35, 20-36

**Blueprint §4 unconditional MVP** 02-01, 02-04, 02-05, 03-06, 03-09, 03-10, 03-12, 03-14, 03-15, 03-16, 04-01, 04-04, 04-13, 05-01, 05-02, 05-03, 05-05, 05-08, 05-10, 05-11, 05-13, 05-14, 05-15, 05-16, 05-17, 06-02, 06-03, 06-04, 06-06, 06-08, 06-09, 06-10, 06-11, 06-15, 06-17, 07-07, 07-08, 07-09, 07-11, 07-20, 08-15, 08-17, 11-03, 11-06, 11-07, 12-05, 13-05, 13-07, 13-09, 13-14, 19-01, 19-08, 19-15, 19-34, 19-66, 19-68, 19-70, 19-73

**Extended Day 3 product paths** 02-01, 02-02, 02-03, 02-04, 02-05, 02-06, 02-07, 02-08, 02-09, 02-10, 02-11

**Frontend** 15-01, 15-02, 15-03, 15-04, 15-05, 15-06, 15-07, 15-08, 15-09, 15-10, 15-11, 15-12, 15-13, 15-14, 15-15, 15-16, 15-17, 15-18, 15-19, 15-20, 15-21, 15-22, 15-23, 15-24, 15-25, 15-26, 15-27

**Security and reliability** 13-01, 13-02, 13-03, 13-04, 13-05, 13-06, 13-07, 13-08, 13-09, 13-10, 13-11, 13-12, 13-13, 13-14, 13-15, 13-16, 13-17, 13-18, 13-19, 13-20, 13-21, 13-22, 13-23, 13-24, 13-25, 13-26, 13-27

**Field research** 16-01, 16-02, 16-03, 16-04, 16-05, 16-06, 16-07, 16-08, 16-09, 16-10, 16-11, 16-12

**Production prerequisites** 05-12, 05-18, 05-19, 05-20, 13-01, 13-02, 13-03, 13-04, 13-05, 13-06, 13-07, 13-08, 13-09, 13-10, 13-11, 13-12, 13-13, 13-14, 13-15, 13-16, 13-17, 13-18, 13-19, 13-20, 13-21, 13-22, 13-23, 13-24, 13-25, 13-26, 13-27, 16-04, 16-10, 19-21, 19-32, 19-33, 19-39

## Execution evidence

**E1 · clean public tree.** Git clone resolved to 84ea531a1385e440efaa3b116b12fe0de8821bf1. Run `node --test worker.test.mjs evaluation/domain.test.mjs evaluation/ops.test.mjs` (52 pass), `python -B -m unittest -v` (13 pass in an existing virtual environment), `node build.mjs` and `node --check dist/server/index.js`. No clean dependency-install claim. Separate rejection probe ran on unchanged Worker. Rejection before assignment and overwrite returned 409, missing reason 422, proper rejection and expert approval succeeded. Baseline 65 excludes new tests. Node uses in-memory SQLite and fake provider calls. Python is the loopback implementation.

**E2 · deployed role rehearsal.** Fresh Edge against [Vercel](https://krishivoice-vercel.vercel.app/desk.html). Selected Hindi, used Try synthetic case, opened saved OCR, confirmed, filtered by nonexistent crop then धान (0 then 1), downloaded CSV and JSON, inspected supervisor queue and grid (3 farms), assigned, expert inconclusive and approved Hindi reply, farmer acknowledged, supervisor resolved, reload retained resolution, history opened and farmer reopened to confirmed. This is the sample path. No inference, telephone or messaging. Second browser context had an empty workspace while first had a case. Confirmed logout returned to empty. Compared deployed index, desk, lab, theme, brand, workspace, service worker, app, field image, cover, mobile and timeline to checkout (text newlines normalized). Public proxy and backend revision cannot be fully attested from those files.

**E3 · browser.** All three pages fit at 360, 390, 768, 1024 and 1440 CSS px. At 1440 px the home, desk and Lab load events took 100, 139 and 186 ms. One sequential Edge session, cache effects, no field percentiles. Axe reported zero initial-view violations at 360 and 1440. Tab reached links and Enter reached the demo, all walkthrough images decoded. Ten selector changes displayed native recording labels at 360. Eleven catalogue details. 32 audio tracks had valid metadata and advanced in a separate muted playback probe, including 30 language and two dubbed-workflow clips. This is neither linguistic validation nor accessibility certification.

**E4 · frozen evaluation.** Run `node evaluation/score.mjs`, `node evaluation/grade.mjs`, `node evaluation/grade.mjs --held` and `node evaluation/vocabulary.mjs`. No tracked evaluation changes in the clone. Inspected [grader](../evaluation/grade.mjs), [ten sets of calls](../evaluation/day3.json), [unseen](../evaluation/unseen.json), [scores](../evaluation/day3-score.json) and [held scores](../evaluation/unseen-score.json). Ten rows had completed flags, review and translation. 60 stored 200s. Both dubbing WAV SHA-256s matched [the export](../evaluation/dubbing.json), both comparison requests recorded 200. One saved Samvaad receipt shows received, draft then confirm and reload. Cowork is a transcription with KV-101…104 and a separate Managed Agents artifact. Neither independent provider provenance nor current account access was tested.

| Metric | Reproduced result | Scope |
|---|---|---|
| WER / CER | 4/39 = 10.26%, 3/205 = 1.46% | Ten synthetic references, NFC, punctuation stripped, whitespace tokens and code points |
| Exact / normalized | 28/30 both, 4/6 exact unseen | 3 expected fields per report. Day 2 21/30 reused scripts. No broad generalization |
| Precision / recall / F1 | .9333 each, unseen .8/.6667/.7273 | 30 predictions and 30 expected, unseen 5 and 6 |
| Grounding / unsupported | 30/30 literal, 0/30 retained unsupported | Post-validation only. No raw hallucination rate |
| Missing | 100/100 expected absences | Sparse 13-key schema, no sensitivity to missing critical details established |
| Per language | Bengali and Gujarati 2/3, other eight 3/3 | [Breakdown](MULTILINGUAL_CAPABILITY_MATRIX.md) |
| Endpoint medians in ms | Saaras 117.5, 105B 243.5, Prism 71, Mayura 584.5, Bulbul 421.5 | n=10 each except 20 voice. No full-case latency distribution |
| Cost | ₹2.976 reserved / 10 = ₹0.2976 | Historical reservation estimate only. No billed total |
| Duplicate / recovery | 0 extra cases in one racing pair, one successful offline restart | Single observations, no population rates |
| Authorization / approval | Negative paths refused, no overall rate | Wrong role, other session, early voice and early resolution tested, no comprehensive denominator |

Desk KV_RESULTS parsed equal to evaluation/metrics.json (Day 2). Lab progress markup is hardcoded to the matching snapshots. No automatic refresh or drift check covers every display.

**E5 · offline.** Edge persistent profile, fake microphone, Hindi stop offline, close browser and reopen offline, same draft UUID, reconnect. Intercepted sync 503 retained draft, matching 200 receipt removed it. No Android hardware, interrupted upload, exhausted storage or long-running cross-session test. IndexedDB is origin-level and not encrypted or keyed to an authenticated user. Never use real farmer data in this sandbox.

**E6 · print.** Live role-controlled sample, print media emulation and click through data-tool=print with a window.print measurement hook. Both main and the selected article measured 0 px. The desk inline rule hides every direct child except #cases, but #cases is inside main. No evidence of a previously passing print render, so no regression inferred.

**E7 · history.** Author dates Dec 25–28 show 7, 5, 17 and 6 commits respectively. No five-day streak proof. Tags day1-d133cbd, day2-19be59a, day3-d8edd14, day4-805ef46. Reviewed [baseline](BASELINE.md), [architecture](../ARCHITECTURE.md), [field guide](FEATURES.md), [security](SECURITY_VALIDATION.md), [Day 1](DAY_1_SUBMISSION.md), [Day 2](DAY_2_VALIDATION_REPORT.md), [Day 3](DAY_3_VALIDATION_REPORT.md), [Day 4 gates](DAY_4_VALIDATION_REPORT.md) and [release](DESIGN_RELEASE.md). Screening tracked files for known key patterns cannot prove absence of every secret or rights to every dataset.

## Distinct scenario ledger

A scenario here is a distinct input and outcome path. Repeated languages for the same state path, retries, individual assertions, mock returns and reruns do not multiply it. Counts are conservative reproducible subsets of retained material and this audit. No original run manifest establishes an exhaustive historical total.

| Category | Count / target | Included inputs or journeys |
|---|---|---|
| Multilingual extraction | 12/50 | Ten distinct scripted recordings and two unseen, replayed saved outputs. No new inference. Separate 5 supplied-span patterns × 10 locales validate parsing, not 50 model runs |
| Grounding | 17/20 | Restored leaf, unsupported numeric substring, uncertain alternatives, conflicting areas, contradictory symptoms, five prohibited-text inputs, four malformed type or schema inputs plus one overlong field, mixed crops and inflection. See evaluation/domain.test.mjs |
| Spatial | 4/15 | Incomplete point exclusion, incompatible anchor group, status/farm subset, duplicate-farm late-upload group. Multiple predicate assertions count once per dataset |
| State and access | 14/15 | Cross-session denial, clarification loop, approved playback, no-credit closure, accepted plan execution, dismissed plan refusal, restricted attachment, guided replay, stale script approval, scoped external intake, provisioned identity revocation, judge logout, long-history closure, deployed reopen. Separate expert rejection probe adds one audit-only path |
| Offline and concurrency | 3/10 | Concurrent same UUID, extraction retry from persisted transcript, browser restart with intercepted outage then receipt |
| Provider recovery | 6/10 | Transcription outage, Prism timeout, malformed Prism choice, translation failure, degraded Dictate and rate-limited response. No double count for extraction retry |

This accounting yields 56 historical or replayable scenarios plus one new rejection probe. It is not 65 or 120 independent model tests. Text-only checks, the eight vocabulary probes, and the browser layout matrix remain separate.

## Original checklist crosswalk

IDs follow the supplied December roadmap, not the shorter repository roadmap. Unconditional blueprint Musts cover intake, recovery, accountable case history, evidence triage, candidate clusters, signed decisions and farmer communication. Conditional WhatsApp has no verified configuration. Timing and funding are historical context only.

- Day 1 · [submission](DAY_1_SUBMISSION.md) and 59b1a92 / 7dceec0. 02-01/04/05, 05-01–20, 06-01–18, 13-01–27, 18-09/10 and 20-21–24. The 17-test statement is historical.
- Day 2 · [submission](DAY_2_SUBMISSION.md), 53f65d9 / 157120d. In checklist order, 19-19, 19-20, 03-02, 19-52–61, 02-07, 02-03, 19-07 and 03-18, 19-01, 14-17, 20-27 and 17-02, 20-25/26.
- Day 3 · [submission](DAY_3_SUBMISSION.md), b45fd4c / d8edd14. 07-01, 07-07, 07-20 and 19-12/13, 07-12, 08-01, 08-05, 08-13, 02-01–11, 12-02/03, 14-03/04, 20-29–31. Content Studio and Cowork were initially excluded but later requested. Their operator paths remain in the extended view only.
- Day 4 · [submission](DAY_4_SUBMISSION.md), b6a3d44 / 930569e / 805ef46. 14-01, 19-27/28 and 03-07, 14-06, 19-35, 05-10, 13-01/06, 16-01–06, 16-07/08, 19-65, 19-16, 20-35, 20-33/34.
- Day 5 · 20-01–14. Scoring inputs additionally map to 20-15–18, 02-01–11, 19-52–61, 19-34, 18-01. The illustrative calculator, competitors and chart maturity percentages are not execution evidence. The eight stated exclusions are tracked at 19-41–48.

## Lifecycle and technical boundaries

Local draft is IndexedDB only. Worker sample or sync → received, worker confirmation → confirmed. Supervisor clarification → clarify, worker reconfirmation → confirmed. Supervisor assignment or accepted plan execution → assigned. Expert verify, reject or uncertain requires a reason and yields verified, rejected or inconclusive. Expert approval from any of these sets approved and available-in-desk. Farmer acknowledgement → acknowledged. Supervisor resolution → resolved. Farmer reopen from acknowledged or resolved → confirmed, removing current owner and update. History persists. See worker.mjs flow, handle and docs/app.js render. None of these guarantees a physical visit, comprehension or delivery. No exhaustive proof for every invalid sequence.

Geography uses a clickable relative coordinate grid, not a regional list or basemap. Each anchor uses Haversine distance, absolute observed-time difference, exact lowercased crop and symptom strings, positive accuracy up to 100 m, non-rejected findings and distinct farm IDs. Default 2 km, ±72 h, candidate at three farms. Latitude 20° splits synthetic territories. No disease prediction. Rank is +4 overdue, +2 severity and +1 help, with 24-hour due date. Accepted focus leads to a demo owner, not optimized dispatch.

Judge users can switch roles inside a scoped session. The public interface does not authenticate four independent professionals. Provisioned mode uses hashed access credentials and record filtering in local tests. Cookies are Secure, HttpOnly and SameSite Strict, 24 h judge and 1 h provisioned. Worker code includes 35 session writes per minute, 10 case budget, 8 provider-call budget and a shared cost counter. These are code limits, not a verified balance or protection against every abuse pattern.

## Twelve prior gates revisited

1 lifecycle E2 passed. 2 catalogue and historical evidence E3/E4 passed with operator limits. 3 saved playback E3 passed. 4 restart E5 passed with mocked retry. 5 isolation E1/E2 passed in sandbox. 6 operations E2 reproduced the tested subset but print failed outside that subset. 7 selected safeguards E1 passed. 8 absence of critical defects cannot be certified. 9 regressions E1 passed. 10 layout E3 passed. 11 evidence available with gaps. 12 selected assets matched, full server revision unverified. No new blanket 12/12 assertion.

## E8 · supplemental checks of unchanged public baseline

At 390 px, attached the saved synthetic document with a corrected crop, accepted the unsaved-edits warning and waited for the attachment summary again after reload. The correction persisted. The first probe dismissed the confirmation, and a second read was too early because the empty placeholder is also an article. Neither is a product failure. The five-point geographic fixture returned four for rice, zero for wilt, four for yellow, zero with a future start, four after clearing it, one verified, zero North and one South. The visible marker navigated to #marker0. No live session case drill-down was established.

The farmer UI filters out cases until c.update exists, including immediately after reopening. API status and acknowledgement alone do not establish a continuous farmer tracking view. The session history remains available to staff.

## Field lineage

Both docs/app.js fields and domain.mjs keys enumerate crop, symptoms, time, location, severity, variety, stage, part, precision, area, unit, origin and uncertain. The strict Worker extraction schema iterates these same keys. For **each** key, the text value or null is in evidence, a retained quotation has refs with offsets, normalized value and method, confirmation writes facts and corrections and the event includes a complete facts snapshot. The latest correction dictionary is replaced. There is no independently versioned confirmation, correction actor or verification state on each key. The record has one model alias and parser version and one case-level expert finding. Time cannot distinguish date and duration reliably. Suspected cause is absent. The loopback Python interface is only a five-field subset. No private records were opened.

## Screening and limits

A known-secret and credential-pattern screen of the baseline returned no hits across 219 indexed paths and 529 Git objects. This is a bounded screen, not proof of dataset rights. The private blueprint link needs the owner's workspace access. External link availability and historical organizer approvals were not independently checked. The named roadmap was read in full. The source crosswalk groups repeated day and blueprint statements under one behavior. The 204-item roadmap view is an auditor-defined decomposition, not an organizer-issued count.
