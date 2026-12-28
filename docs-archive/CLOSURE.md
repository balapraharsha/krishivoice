# Engineering freeze from c56efda

[Public judge desk](https://krishivoice-vercel.vercel.app/desk.html) · [matrix](FEATURE_TRACEABILITY_MATRIX.md) · [open work](REMAINING_WORK.md)

## What changed in f89ab84

19-08 prevents a symptom from becoming a verified disease through model output. The [parser](../domain.mjs) checks the observation key set, nullable scalar type, quotation and source offsets. A transcript can itself be wrong. A worker may correct reported facts or record a verbatim suspected cause. Neither operation creates a finding.

The [server](../worker.mjs) checks role and state. Expert verification stores only an observation outcome, one enumerated sign, actor, time and cycle. The legacy verified state means an observation review. The review note is internal narrative. There is no diagnosis, prescription or treatment action. Prism can request clarification. Briefing accepts only a case ID and a focus choice. Inspection, OCR, tool intake and manual briefing artifacts are evidence or proposals. Content scripts use bounded topics and separate review. Historical dubbing and operator exports have no automatic outbound channel.

Translation drafts no longer fill approval text. An expert must enter and approve a message after the current review. A localized copy requires the current reference ID, matching original version, independent text and explicit expert action. Reopen withdraws both. Farmer playback uses the approved original. Worker readback covers reported information only. Legacy unversioned updates fail closed. Local Python and offline rehearsal are demonstration variants, never identity authorities.

[Tests](../worker.test.mjs) exercise malicious fields, ungrounded values, misleading quoted assertions, negation, mixed scripts, Unicode, embedded commands, role misuse, version tampering, translation drift and replay. No tested model assertion acquired diagnostic authority. A person can still repeat misinformation in an approved update. Word checks are supplementary. Neither linguistic safety nor the competence of a reviewer is guaranteed.

## Provider run

[Responses and latency](../evaluation/closure-live.json) · [isolated Worker harness](../evaluation/closure-live.mjs) · [provider rates](https://docs.sarvam.ai/api/getting-started/pricing)

Four live Prism choice responses requested clarification, including the complete control. Three probes independently triggered local uncertainty, contradiction or missing-time flags. Treat the extra referral as a false positive. The final mention comparison additionally runs offline. No accuracy estimate follows from this sample.

Mayura returned HTTP 200 on ten English drafts and ten approved local-language references. Scripted expert roles approved independently authored local updates and English copies. All ten farmer receipts retained both texts. This checks application delivery, without native-speaker certification. The local harness reserved ₹0.848 against ₹2 confirmed free credits. Reservations are not billing receipts. No new speech or 105B run. Eleven extended sandbox paths include historical operator and simulator evidence.

## Evaluation

The [prior ledger](SPRINT_VERIFICATION.md) credits 12 extraction, 20 grounding, 15 spatial, 15 lifecycle, 10 offline and 10 recovery slots. The plan supplies quotas without individual names for the remaining 38. [E13–E50](../evaluation/closure-input.json) freeze distinct raw text and expected literal mentions. Run node --test evaluation/domain.test.mjs to reproduce. E13–22 cover ten scripts, E23–36 alternate crops and mixed language, E37–46 missing evidence and unfamiliar terms, E47–50 negation and injected or disguised assertions. All 38 met the narrow mention expectation. A mention can be negated. At 2020b92 this left coverage at 82/120. The [subsequent live 105B run](../EVALUATION.md) exercised the same 38 frozen texts with the full schema, bringing extraction coverage to 50/50 and total coverage to 120/120. Seven failed the combined validation and label check. No additional credit for validator checks.

The original 86 Node and 14 Python tests plus five new Node tests passed. The Worker build, syntax check and historical score replays passed. Python reported a TestClient deprecation warning. Local Edge passed ten correction paths, playback, acknowledgement, resolution and reopening. An initial heading regression broke the confirmed-case locator. Restoring the heading fixed the rehearsal.

## Twelve sandbox gates

The backend deployment appgdep_6b3223c135a48191b395578e19ec9127 succeeded from hosting source 49ce395. Vercel deployment dpl_CFtv54vq1NZM8vQewRwZBiNjVhjX serves the [public application](https://krishivoice-vercel.vercel.app/). Fresh Edge sessions used synthetic inputs.

|Gate|Result|
|---|---|
|1 Lifecycle|Hindi case confirmed, assigned, marked inconclusive, approved, acknowledged, resolved, reloaded and reopened|
|2 Product evidence|11 entries, including external and historical evidence|
|3 Playback|32 saved media checks passed|
|4 Offline|Restart, simulated 503 and subsequent receipt passed|
|5 Isolation|Independent session and logout checks passed|
|6 Operations|Document, geography, CSV and JSON exercised. Physical printing out of scope|
|7 Safeguards|Role, evidence and approval regressions passed|
|8 Critical defects|None observed in these journeys. Absence cannot be certified|
|9 Regression|91 Node and 14 Python passed|
|10 Layout|Home, desk and lab fit 360, 390, 768, 1024 and 1440 px. Automated axe checks returned empty lists at the two extremes. Seven mobile links worked|
|11 Evidence|Provider records available. Full extraction and field evaluation incomplete|
|12 Deployment|12 selected public assets matched local sources. Backend behavior checked through the proxy, without independent binary attestation|

Keep Building status. No real farm deployment, submission receipt, independent approval or points claimed.
