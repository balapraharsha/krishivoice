# Sarvam Integration Verification

29 December 2026 · Production 78520c5 · Candidate dea4531 · Review only

## Public application
See gap-soil.json and gap-dictate.json. Authored fictional English sheet and synthetic Hindi recording, with review performed by the tester. No real farm decision.
 
|Product|Execution and persistence|Boundary|
|---|---|---|
|105B|Two typed requests returned 200 in the desk|Evidence must be checked|
|Document AI|201 in 1219 ms for job submission. Resumed, attached and reloaded pH 6.4 and sample date|Submission latency excludes completion|
|Prism|200 in 244 ms. Routine 0.61427 vs clarify 0.38573. Reloaded confirmed case|Routing evidence only|
|Dictate|200 in 483 ms. Hindi transcript attached and persisted|One fictional sample|
|Saaras, Translate, Bulbul|Historical synthetic workflows in ../public-languages.json at 57cada9. No fresh full live workflow on this branch|See separate synthesis check below|

## Operator workflows
Token Factory comparison in ../compare.json and ../token-replay.json needs a model-enabled operator account and a scoped evaluation budget. A 105B call alone adds no separate product. [Voice Agents tests](https://docs.sarvam.ai/voice-agents/build/tests) require saved agent, scoped tool grant and workspace. ../samvaad-persistence.json records one received case. [Studio dubbing](https://docs.sarvam.ai/creative/api/dubbing/overview) uses job creation, signed upload, start, polling, export and review. See ../dubbing.json. [Cowork](https://docs.sarvam.ai/cowork/build/chat) used a signed-in export and supervisor review in ../cowork.md. None was rerun or made a public automation. Use fictional records and review outputs in the entitled workspace before reuse.

## KV-22
Direct [synthesis](https://docs.sarvam.ai/api-reference/text-to-speech/convert) on matched rice reports in gap-bulbul.json. Hindi v3 shubh 1281 ms vs v4-flash default 1031 ms. Telugu 1360 vs 1250 ms. Four HTTP 200 responses, non-silent 22050 Hz WAV. One draw each with different voices gives no latency ranking. No human pronunciation, meaning or vocabulary score. Retain v3 until native review and broader compatibility testing.

Hosted ledger went from ₹19.186 to ₹18.331 (₹0.855 reserved). Direct comparison separately budgeted at ₹0.25 per request, ₹1 ceiling. Combined planning amount ₹1.855 of ₹5, leaving ₹17.331 after conservative deduction at last observation. ₹12 is a shared reserve target without a provider lock. [Pricing](https://www.sarvam.ai/api-pricing) may change. No billing statement or account balance read. Free-only permission supplied by owner. No further calls planned.
