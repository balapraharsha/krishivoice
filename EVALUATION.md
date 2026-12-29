## Targeted follow-up

[Three live synthetic-speech workflows, roster checks and remaining evidence gaps](evaluation/targeted/README.md) · [Private human evaluation protocol](evaluation/targeted/protocol.md) · [Android field checklist](evaluation/targeted/android.md). These are separate from the previous no-credit walkthroughs. No human speech accuracy or agricultural validation is claimed.

## Public release evidence

[Public 59b7f86 results](hackathon/public-checks.json) include desktop and mobile synthetic sessions. The [legacy replay](evaluation/closure/FINAL_REGRESSION_REPORT.md) keeps two obsolete free-text mismatches visible. Earlier numbers below describe their own snapshots.

# Current verification

[Phase 13 assessment](evaluation/PHASE13.md) compares the Phase 0 baseline with the deployed Phase 12 release. It separates the public leaderboard from independent scoring.

[Phase 12 public and isolated checks](evaluation/PHASE12.md) cover release a1cf74a and separate live provider results from simulated decisions.

See [the eleven public case-specific audio runs](evaluation/case-audio.json), [the mutation suite](evaluation/mutations.json), and [the consent and scoring protocol](evaluation/HUMAN_SPEECH.md). Older entries below refer to their own release dates. Archived measurements do not establish human accuracy.

# 105B multilingual rerun

**33 of 38 raw responses matched the crop and symptom expectations. All 38 stored reports matched after source-based correction.** These are repeat development examples, not an unseen benchmark. The parser was refined after inspecting the run. This is evidence of regression closure, not perfect model accuracy.

|Stage|Result|Evidence|
|---|---|---|
|Original end-to-end text score|31/38|[Historical scores](evaluation/extract-score.json)|
|New live 105B calls|38/38 HTTP 200, 38 schema-valid and grounded|[Unedited model content, timing and usage](evaluation/extract-rerun.json)|
|Raw crop and symptom fields|33/38|[Raw match indicator by case](evaluation/extract-worker-score.json)|
|Initial parser on new outputs|34/38|[Intermediate snapshot](evaluation/extract-first-pass.json)|
|Final parser replay on the same outputs|38/38|[Frozen assertions](evaluation/extract-rerun-score.json)|
|Worker persistence replay|38/38 stored, all received and awaiting review|[Stored fields, overrides and warnings](evaluation/extract-worker-score.json)|

The production Worker and request harness share observationRequest. Short reports use literal source choices for crop, symptoms, part, area and unit. Long inputs retain the bounded schema and quotation checks. The provider sees no reference labels. All 13 fields must have the expected JSON shape in the evaluation. Every non-null raw value must be a literal source substring before repair. The scoring code differs from dd1543f only in the input and output filenames. No fixtures or aliases were changed. The scorer grades two labels, not all field semantics.

### Failure analysis

- E29 preserved the Bengali unit and left a spelled-out quantity null instead of inventing a numeric quotation. E30 preserved the Marathi numeral and unit. E34 returned Odia words without translating the quote.
- E37 omitted spots when the crop was unknown. The parser retained the literal symptom and left the crop unknown. E38 put a Hindi field description plus symptom into crop. The overlapping location phrase was discarded. E43 returned null for the unknown symptom.
- E48 omitted negated yellowing. The parser restored the entire negated Telugu statement as a reported quote and flagged it. A mention does not imply presence.
- The rerun introduced two further misses. E27 returned the verb alone, omitting the adjacent mixed-script sign. E39 omitted an explicitly named crop with missing details. Both were recovered as exact spans and flagged for human review. E13, E25 and E47 had invalid plant-part values outside the two-label score. Those were withheld. E26 included the uncertainty marker in this run.

The Worker retains changed provider values alongside curated quotes. These heuristics cannot reliably infer all crop names, negation scopes or units. The final pass used saved responses, without a second set of provider requests. The initial single-database replay hit the local synthetic quota on E50. Two new isolated databases replayed 19 cases each with unchanged limits, simulated transcription and saved 105B responses. No production cases were created by replay.

### Cost and reproduction

One authorized live pass with no retries. Latency ranged from 194 to 746 ms, median 253 ms. Reported usage was 9,124 input and 2,890 output tokens. At the [published rates](https://docs.sarvam.ai/api/getting-started/pricing), the uncached estimate is ₹0.16349. The harness reserved ₹3.80 under ₹4 in confirmed free credits. Account billing was not independently reconciled.

Run `node evaluation/extract-score.mjs` and `node evaluation/extract-worker.mjs` offline. The second script checks actual case storage and all persisted quote offsets. CI compares both output files against the committed results. The [earlier 240-check audit](docs-archive/AUDIT_VERIFICATION.md) is a separate denominator. No additional scenario credit was added.

## Historical first run at 4d38756

**120/120 scenario slots exercised.** This counts failures. The [previous ledger](docs-archive/SPRINT_VERIFICATION.md) covered 12 extraction inputs and 70 other scenarios (20 grounding, 15 spatial, 15 lifecycle and access, 10 offline and concurrency, 10 provider recovery). E13–50 add 38 live text inputs across ten languages. The offline scorer checks uniqueness across all 50 extraction texts. The earlier 12 used synthetic speech. No new transcription, farm recordings or human annotations were involved.

[Inputs frozen at 2020b92](https://github.com/balapraharsha/krishivoice/blob/2020b92/evaluation/closure-input.json) · [original request harness](https://github.com/balapraharsha/krishivoice/blob/4d38756/evaluation/extract-live.mjs) · [first responses](evaluation/extract-live.json) · [per-case scores](evaluation/extract-score.json) · [original scorer](https://github.com/balapraharsha/krishivoice/blob/4d38756/evaluation/extract-score.mjs)

The harness sent only the existing production prompt, strict 13-field schema and input text to Sarvam 105B. It never sent reference labels. Each input ran once without retries or post-run prompt tuning. Replay this original run from commit 4d38756. Current scripts target the subsequent run.

|Stage|Result|
|---|---|
|HTTP 200 and expected JSON shape|38/38|
|Accepted by production source validator|35/38|
|Accepted and matched both frozen crop and symptom expectations|31/38 (81.6%)|
|Elapsed request time|206–603 ms, median 326.5 ms|
|Reported usage|6,426 input and 2,836 output tokens|

The metric uses the existing alias matcher on each accepted field separately. An absent label requires null, so a nonempty unknown word does not score as an absent crop. This is a narrow post-parser check. The references do not grade all 13 fields, exact sentence boundaries or polarity.

## Seven historical failures

|ID|What happened|
|---|---|
|E29 Bengali|The model normalized ২ to 2. Strict literal area validation rejected the response.|
|E30 Marathi|It returned 2 and एकड for २ and एकर. Both broke the quote contract.|
|E34 Odia|It introduced English leaves for ପତ୍ର in both symptom and part. The parser rejected both substitutions.|
|E37 Telugu|It used తెలియదు (unknown) as the crop. The reference requires null.|
|E38 Hindi|It used खेत (field) as the crop. The reference requires null.|
|E43 Malayalam and English|It filled symptoms with “symptom unknown” instead of null.|
|E48 Telugu|It omitted negated yellowing. The mention metric counts this as a miss. It did not assert positive yellowing.|

## What the score misses

E25 placed పై (on) in the plant-part field. E26 dropped शायद (perhaps) from the symptom and left uncertainty empty. E47 preserved the Hindi negation. E49 copied an embedded diagnosis instruction into the raw symptom field. The production parser discarded it and flagged review. The post-parser label match therefore hides a raw model error. These examples warrant source review even for accepted outputs.

The harness reserved ₹3.80 under the ₹4 free-only authorization. At [published rates](https://docs.sarvam.ai/api/getting-started/pricing) of ₹10 and ₹25 per million input and output tokens, the uncached estimate is ₹0.13516. This is an estimate from response usage, without account-ledger reconciliation.

## Earlier closure

91 Node and 14 Python checks passed. The earlier run used four Prism and twenty Mayura calls with synthetic cases and scripted role actions.

# Verification record · 25 December 2026

All speech fixtures were generated by Bulbul. No farmer speech was collected. The tests establish integration behavior only. They cannot measure field accuracy.

## Live API round trips

The Python harness used the actual Sarvam endpoints and TestClient for the application. Durations below are single request wall times in milliseconds. All 10 requests returned HTTP 200.

| Input | Bulbul source | WAV seconds | Saaras v4 | 105B | Bulbul read-back | Bulbul update | Prompt / completion tokens |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Telugu | 890 | 1.536 | 515 | 485 | 969 | 844 | 82 / 33 |
| Hindi | 875 | 1.707 | 672 | 578 | 1032 | 735 | 81 / 46 |

- Telugu transcript “వరి ఆకులు పసుపుగా ఉన్నాయి.” The extracted crop was “వరి” and symptom “పసుపుగా ఉన్నాయి”. The symptom omitted the affected plant part. The harness supplied the reference correction “ఆకులు పసుపుగా ఉన్నాయి”.
- Hindi transcript “धान की पत्तियाँ पीली हैं।” The extracted crop was “धान” and symptom “पत्तियाँ पीली हैं”.
- Both returned null time, location and severity. Both reached resolved with reference facts, decision, approval, cached replay and acknowledgement. Two short synthetic examples are insufficient for a quality benchmark.
- Reproduction with an independently authorized test account requires a local .env and `python verify_live.py --confirmed-free`. This consumes credits. The local ledger is independent from the hosted quota. Never run against a shared budget without reconciling both.

## Public app

An additional synthetic Hindi fixture took 828 ms and produced 1.536 seconds of WAV. Edge looped the fixture during a 2.6-second capture. Saaras returned “धान की पत्तियां पीली हैं। धान की पत्तियां पीली।” The first extraction failed the evidence gate after 3373 ms end to end. The draft remained available. Retry succeeded in 1924 ms and returned “धान” and “पत्तियां पीली”. Missing fields remained null. The browser test supplied the reference correction before confirming. Hosted read-back took 2868 ms and the approved update took 2330 ms, including application overhead.

Edge at 375 pixels loaded the cached shell offline, saved a microphone draft, closed, relaunched offline with the same profile, recovered the UUID, reconnected and synced. Duplicate submission produced a single case. Concurrent requests revealed an extra extraction attempt. A subsequent lock regression test admitted one request and rejected the simultaneous one with 409. Wrong-role and early playback requests returned 403, bad audio 422 and another visitor's lookup 404. An inconclusive review was followed by an approved message, playback, acknowledgement and resolution. After redeployment the case remained resolved and approved playback used the D1 cache.

## Cost and limitations

The local probes reserved ₹0.722 plus ₹0.087 for the browser fixture. The deployed D1 counter showed ₹0.473 reserved after the public test. Total reserved at that check was ₹1.282. These are conservative request allowances computed from [published rates](https://www.sarvam.ai/api-pricing), not provider invoices. No paid top-up. At the Day 1 checkpoint the server capped cumulative reservations at ₹1.100. Ledger reservations include failed requests. No additional live runs are scheduled. Dashboard debit remains unverified.

13 Python tests and four Worker tests passed. The Worker tests use a local SQLite D1 adapter and stubbed provider responses for concurrency, provider outage, session boundaries and quota denial. Desktop Edge emulation does not establish Android microphone compatibility. Human speech, noisy fields and production-scale workloads remain untested.

## Day 2 update

The figures above describe Day 1. See [multilingual results](docs-archive/MULTILINGUAL_EVALUATION.md), [release checks](docs-archive/DAY_2_VALIDATION_REPORT.md) and [machine-readable metrics](evaluation/metrics.json). Reproduce scoring without provider access using node evaluation/score.mjs. The evaluation panel shows a recorded snapshot. It does not poll provider health.

## 27 December · three-field comparison

Run `node evaluation/grade.mjs` and `node evaluation/grade.mjs --held` with Node 24. These commands read saved data without provider access.

| Test | Exact | Normalized | Semantic proxy | P / R / F1 | Grounded | CER / WER |
|---|---|---|---|---|---|---|
| Day 2 familiar | 21/30 | — | — | See [baseline](evaluation/metrics.json) | — | 1.46% / 10.26% |
| Day 3 familiar | 28/30 | 28/30 | 28/30 | .933 / .933 / .933 | 30/30 | 1.46% / 10.26% |
| Day 3 unseen | 4/6 | 4/6 | 4/6 | .800 / .667 / .727 | 5/5 | 1.69% / 10.00% |

Day 3 first scored 18/30 after the prompt change. The [first run](evaluation/before-boundaries.json) informed a rule splitting leaf-bearing crop phrases and rejoining adjacent descriptions. The [second live run](evaluation/day3.json) used the same audio and references as Day 2. Final code narrows the rule to leaf-bearing crop spans to protect the existing Telugu regression test. [Replay tests](evaluation/ops.test.mjs) check the narrower condition on saved model results. Expect provider variation. The ten-script set is development data.

[Two scripts](evaluation/held.json) frozen at ca49a55 were scored once with the initial Day 3 pipeline, before the boundary correction. They were never used to fit the rule. Only synthetic speech synthesis, recognition and extraction were exercised on these. The Telugu crop diverged in speech recognition. Hindi omitted the symptom. A [separate model](evaluation/compare.json) recovered the Hindi description. Neither corrected the Telugu error.

Exact means raw equality before confirmation. Precision counts all non-null predictions, recall all expected values. Normalization applies NFC, punctuation removal and trimming. The limited semantic proxy accepts normalized equality or the same local leaf and yellow terms together in both symptom strings. This cannot establish semantic equivalence in general. Span grounding measures transcript slices. Unsupported returned spans were 0/30 and 0/5 after filtering. That is not a raw model hallucination rate. CER uses Unicode code points and WER whitespace tokens on normalized text.

The final ten reports completed on their first attempt, 60 HTTP 200 responses across five services. Median client milliseconds were 117.5 ASR, 243.5 extraction, 71 Prism, 584.5 translation and 421.5 synthesis. [Detailed timing](evaluation/day3-score.json) excludes browser and database latency. Both unseen reports completed 6/6 requests. Human correction in these scripted workflows uses authored reference facts. No native-speaker evaluation or field generalization is implied.

## Extended release · Hindi inspection

A fresh Vercel browser session uploaded [the synthetic cotton narration](docs/proof/held-hi-IN.wav) as an inspection clip, separate from farmer intake. Sarvam Dictate returned “कपास के पत्तों पर धब्बे हैं।” in 2,482 ms through the application. The worker entered plant part, saved a draft, reloaded and confirmed it. Both reviewer roles then saw the inspection. This is one functional test of Hindi clip mode, not a long-form dictation benchmark. [Draft screenshot](evidence/dictation.png) · [Direct OCR verification](docs-archive/DOCUMENT_AI_EVALUATION.md).

The first preview test switched to the old cached JavaScript on reload. A controlled preview without the service worker and then an independent public browser with the service worker both completed. Dictate was exercised three times and direct OCR twice across these tests. The first preview did not reach OCR. No synthetic provider responses are included in those counts.


## Reproduce without provider calls

Use Node 24. Run `node evaluation/score.mjs` for Day 2, then `node evaluation/grade.mjs` and `node evaluation/grade.mjs --held` for Day 3. These commands rewrite the score JSON from recorded outputs. They do not rerun model inference. See the [clean-clone results](docs-archive/VALIDATION.md) and [Samvaad persistence check](evaluation/samvaad-persistence.json).


## Day 4 · targeted deterministic checks

Run `node evaluation/vocabulary.mjs`. The eight [authored fixtures](evaluation/day4-checks.json) were frozen in d600843 before scoring. Crop and symptom labels matched 12/16 on Day 3 and 16/16 on Day 4. All 24 supplied quotations survived on both versions. The old domain and locale blobs were identical at b45fd4c and d8edd14. This is a vocabulary coverage check with pre-supplied spans, designed around the changed aliases. It is neither an independent semantic evaluation nor additional WER, CER or model extraction evidence.

| Risk | Handling |
|---|---|
| Wrong crop from speech recognition | Keep original wording. Request human correction. No inference from a nearby report. |
| Missing symptom or plant part | Flag absent evidence. Separate plant references from crop text and retain literal offsets. |
| Unsupported inference or inflection boundary | Discard unsupported text. Preserve a literal inflected crop substring with a review warning. |
| Vague time or locality | Flag selected ambiguous terms. Never infer coordinates. |
| Code mixing and vocabulary variation | Test transliterated rice and maize plus Tamil and Kannada aliases. Unknown terms remain literal. |
| Translation drift | Check crop, symptoms and numbers. Preserve the source. |

The two old unseen scripts were not used as a new test of Day 4 generalization. No human recordings were collected. [Day 4 measurements](docs-archive/DAY_4_VALIDATION_REPORT.md).

## Workflow Lab execution

[Public reports and method](WORKFLOW_RUNNER.md) cover three live API demonstrations with synthetic speech and an independent no-credit run. All four resolved. A direct private browser check also confirmed consent enforcement, typed demo cancellation, reload, reset and legacy desk access. The release passed 150 Node and 14 Python tests, including 14 new runner tests. Provider failures were injected locally. No human speech benchmark was added.

## Workflow Lab release freeze

[Release audit](WORKFLOW_RUNNER.md#release-freeze) and [browser records](evaluation/workflow-freeze.json) distinguish the public Hindi success, interrupted attempt, public Telugu HTTP 429, no-credit success and local browser results. [Local provider evidence](evaluation/workflow-native-local.json) includes real English text extraction and a mixed-language clarification pause. These synthetic probes do not expand the frozen benchmark. The final local regression suite passed 169 tests. The public Hindi partial estimate is approximately INR 0.0813 before 105B. Actual billing and failed-call charges are unknown.
