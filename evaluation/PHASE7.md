# Phase 7 public verification and Phase 8 language checks

[Production release f1d2e0d](https://github.com/balapraharsha/krishivoice/actions/runs/52439700835) · [Public execution data](phase7-public.json)

## Production evidence

Edge used fresh isolated sessions. Reports were synthetic. All stakeholder decisions were simulated. This was a technical test with no farmer delivery or crop diagnosis.

| Interface and speech | Input | Workflow duration | Audio result | Reference translation | Reservation |
|---|---|---:|---|---|---:|
| Telugu | Rice sample | 16.789 s | Generic receipt | Returned, no automatic warning | ₹0.230 |
| Hindi | Rice sample | 18.282 s | Crop and symptom readback | Identifier and uncertainty warnings | ₹0.730 |
| English | Synthetic millet WAV upload | 17.873 s | Crop and symptom readback | Returned, no automatic warning | ₹0.645 |

All three completed 25 stages and reached resolution. Every run had HTTP 200 receipts for Saaras, 105B, Mayura and Bulbul. The original approved message played to completion muted, the JSON download matched the run, and reload matched the case and audio digest. This checks execution rather than pronunciation, comprehension or translation quality. Reference translations stayed separate from farmer playback.

## Integration checks

- Document AI returned HTTP 201 for the fictional soil sheet. The reviewed pH 6.4 and sample date 2026-12-15 matched their saved OCR lines after reload. Further review in that tab timed out after reload. A separate typed attempt stopped on a hidden input. Neither was counted as a completed case.
- A separate built-in sample with missing time and location exercised the public review API. Prism favored clarification at 57.56%. The server recorded both missing fields and the close decision while preserving confirmed status. The 60% cutoff is a product rule, not calibrated confidence.
- The scoped Hindi status tool was exercised directly on a separate synthetic case. Availability changed from false to true at version 1, then back to false on reopen. The responses omitted case prose. No new Samvaad simulator or telephone call occurred.
- The public lab linked the saved Token Factory comparison. Its two-report retrospective results are archived, with no new Gemma call.

The observed shared ledger went from ₹9.629 to ₹7.204. The ₹2.425 difference includes ₹1.605 for the speech runs, ₹0.700 for the document case, ₹0.020 over the separate Prism check and a ₹0.100 interval without a retained receipt. Shared reservations are not provider invoices. No quota configuration changed.

## Phase 8 candidate

The Telugu recording returned separate leaf and symptom fields. The corrected template accepts the literal Telugu leaf token only if combining those fields matches the complete affirmative source and existing allowed vocabulary. Negation, contradictory parts, additional instructions and uncertainty retain the fallback. The correction has local regression coverage against the captured result. It has not generated a fresh public Telugu recording.

The [browser suite](language-browser.mjs) checks English, Hindi and Telugu on the home page, workspace, live desk, simulator and Workflow Lab at 390 and 1440 pixels. It checks bundled Indic fonts, mobile overflow, form input, language persistence, cross-tab changes and original evidence. These [mobile Telugu](../evidence/language-local-390.jpg) and [desktop Hindi](../evidence/language-local-1440.jpg) captures use the local mock stack.

The other eight report languages retain historical synthetic coverage. Native-speaker assessment and real field speech remain open for every language.
