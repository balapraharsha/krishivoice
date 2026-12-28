# Multilingual evaluation · 26 December 2026

## Scope and method

Each language has one project-authored sentence about yellow rice leaves. Bulbul generated the inputs. The Worker ran against an in-memory SQLite adapter, calling live Sarvam services. The harness used fixed reference corrections, a scripted decision, approved audio, acknowledgement and resolution. This tests mechanics and quote selection, not unaided model performance or human comprehension.

Eight languages finished immediately. Kannada and Punjabi each returned a two-token model completion that failed validation despite HTTP 200. Both completed on the original WAVs after changing JSON mode to strict structured output. The table uses the last attempt for each language. The first eight successes were not rerun on the revised schema. No results are from a consented human corpus or agricultural pilot.

| Language | Code | Attempts | Exact fields / 3 | Character edits / reference |
| --- | --- | ---: | ---: | ---: |
| Telugu | te-IN | 1 | 3 | 0/25 |
| Hindi | hi-IN | 1 | 3 | 0/24 |
| Tamil | ta-IN | 1 | 3 | 0/24 |
| Kannada | kn-IN | 2 | 1 | 0/17 |
| Malayalam | ml-IN | 1 | 1 | 0/23 |
| Marathi | mr-IN | 1 | 1 | 0/22 |
| Bengali | bn-IN | 1 | 3 | 0/15 |
| Gujarati | gu-IN | 1 | 2 | 2/21 |
| Punjabi | pa-IN | 2 | 3 | 0/20 |
| Odia | od-IN | 1 | 1 | 1/14 |

## Results and failure analysis

- Case completion was 8/10 first pass, 10/10 after retries and 10/12 across attempts. All 58 HTTP responses succeeded. Two attempts failed application validation.
- NFC normalization, punctuation removal and trimming preceded edit distance. Character error was 3/205 Unicode code points (1.46%). Whitespace word error was 4/39 (10.26%). Orthography and tokenization affect both.
- Before human correction, 21 of 30 predicted fields matched 30 expected non-null reference fields exactly. Micro precision, recall and F1 each equal 0.70. Every proposed span matched the stored transcript (30/30). Unsupported literal spans were 0/30. This does not measure semantic hallucinations.
- All 100 expected missing values were null. Only crop, plant part and symptoms were present. The absent-only fields have no positive recall measurement.
- Kannada, Malayalam, Marathi and Odia included leaf wording in the crop span and shortened the symptom. Gujarati spelling differed. Telugu retained the plant part missed on Day 1. See [all nine discrepancies](../evaluation/metrics.json).
- Two Mayura summary probes produced a Hindi-to-English rendering consistent with the source and a Telugu ambiguity. The shortened phrase “పసుపు” became “turmeric” rather than yellow. The added symptom check flags 1/2 on replay. This tiny diagnostic is not a translation-quality estimate. Prism returned a route twice. No independent correctness labels exist.
- Median elapsed request times were 144.5 ms for 12 Saaras calls, 320.5 ms for 12 extraction calls, 452 ms for 30 Bulbul calls, 645 ms for two translations and 83 ms for two Prism decisions. Calls include network overhead and failed extraction attempts. No service-level guarantees.
- Controlled reservations totaled ₹3.494, or ₹0.3494 per resolved fixture including retries. Actual debits and tax are unavailable. Audio generation, cached WAV reuse and request limits affect the aggregate.

## Reproduction

Run `node evaluation/score.mjs` from the root with Node 24. It reads the [authored references](../evaluation/manifest.json), [first Telugu run](../evaluation/first.json), [remaining languages](../evaluation/live.json) and [retries](../evaluation/retry.json), then writes metrics and the UI snapshot. Labels were assembled for this evaluation and are not a blind test set.

Run `node evaluation/domain.test.mjs` for deterministic validation. Five input patterns per language exercise literal spans, repeated evidence, provenance, code mixing, amounts and missing details. These 50 constructed inputs do not count as separate model calls. Additional tests exercise ambiguity, contradictory quantities, unsupported instructions and malformed responses. A representative 120-scenario live corpus remains future work.

The optional [probe](../evaluation/live.mjs) consumes credits. Use a separate working copy with a private .env, an independently verified free balance and authorization. Set RESULT_FILE to a new path and LANGS to comma-separated codes. Then run `node --env-file=.env evaluation/live.mjs --free`. The local ceiling is ₹4.50. Do not run concurrent probes, reset its ledger or overwrite historical evidence. Generated audio stays outside Git.

## Day 3 replay

Open the [language lab](https://krishivoice-vercel.vercel.app/lab.html). Each row pairs the original synthetic recording with its transcript, three proposed fields, an English translation after scripted review, a confirmed summary and an approved update. These are stored test artifacts. All ten cases reached resolution with a Prism route and a translation. Bengali crop inflection and Gujarati symptom spelling missed exact match. The [full score](../evaluation/day3-score.json) and [unseen errors](../evaluation/unseen-score.json) are separate.

For authorized reproduction only, use Node 24, copy the ten original input WAVs from docs/proof into the repository root as `.fixture-LANG.wav` where LANG includes the region, then run `node --env-file=.env evaluation/day3.mjs --free` in an isolated checkout. It consumes credits and overwrites test outputs. The local ledger does not monitor other integrations. Use the offline scorer for routine review.


## Follow-up

This page preserves the Day 2 baseline. Compare the [Day 3 replay and separate unseen set](../EVALUATION.md) with the [language recordings](../README.md#listen-to-the-evidence). Synthetic playback has no native-speaker sign-off.


The [Day 4 text probes](../EVALUATION.md#day-4--targeted-deterministic-checks) cover vocabulary only. The same 30 language recordings and two approved instructional clips loaded in Edge. No language gained a native-speaker or field validation label.
