# [Release closure](docs-archive/CLOSURE.md)

Prism flagged all four inputs, including the complete control. Mayura returned ten update drafts and ten English references. A separate expert action is required for publication inside the case.

# Sarvam integration register

[Source and evidence matrix](README.md#sarvam-ai-integrations) · [Access and operator setup](docs-archive/AGENT_WORKFLOWS.md) · [Validation](docs-archive/VALIDATION.md)

27 December 2026 · [Saved examples](https://krishivoice-vercel.vercel.app/lab.html#products) · [Live case desk](https://krishivoice-vercel.vercel.app/desk.html) · [API pricing](https://www.sarvam.ai/api-pricing)

The first five rows use [the Worker](worker.mjs). The [live exercise](evaluation/day3.mjs) ran that handler with an in-memory SQLite adapter and the real provider. The public Hindi test also used the deployed D1 service. Each row describes technical usage. Organizer approval is separate.

| Product | Input → useful output | Check and boundary |
|---|---|---|
| [Saaras](https://docs.sarvam.ai/api-reference/speech-to-text/transcribe) | 16 kHz mono WAV → quoted transcript | v4, 10/10. Keep draft on failure |
| [105B](https://docs.sarvam.ai/api-reference/chat/chat-completions-v2) | Transcript → 13 fields. Confirmed case → inspection focus | 10/10, plus live supervisor plan. Invalid IDs rejected |
| Prism | Confirmed facts → advisory review route | 10/10. Does not authorize a change |
| Mayura | Reviewed source → English reference | 10/10. Check wording and units manually |
| [Bulbul](https://docs.sarvam.ai/api-reference/text-to-speech/convert) | Confirmed facts or approved update → speech | v3, 20/20. Text remains available |
| [Document AI](docs-archive/DOCUMENT_AI_EVALUATION.md) | Synthetic form → page text → worker attachment | [Direct PNG upload](evidence/direct-ocr.png) tested through the desk. Also available via operator [script](evaluation/parse.py) plus reviewed JSON import |
| [Token Factory](https://docs.sarvam.ai/api/token-factory) | Two unseen transcripts → independent Gemma 4 extraction | [Two HTTP 200 results](evaluation/compare.json) via [comparison script](evaluation/compare.mjs). Hindi symptom disagreement. Both models inherited the Telugu transcription error |
| [Dictate](https://docs.sarvam.ai/api/api-guides-tutorials/dictate/overview) | Inspection audio → edited professional note | Live-tested Hindi via POST /v2/dictate. [Reviewed draft](evidence/dictation.png). ₹0.50/min list rate. Up to four clips of 30 seconds each |
| [Voice Agents](https://docs.sarvam.ai/voice-agents/overview) | Interactive intake → confirmed draft | [Verified in the Hindi simulator](evaluation/samvaad-v4.md). One persistent case after readback, pending worker review |
| [Content Studio](https://docs.sarvam.ai/creative/studio-overview) | Approved awareness script → localized media | [Live Dubbing REST job](evaluation/dubbing.json). One approved Hindi source, Telugu export and no voice cloning |
| [Cowork](https://www.sarvam.ai/products/indus-cowork) | Authorized records → operations digest | [Actual Cowork run](evaluation/cowork.md) with four synthetic references. The API-created agent appeared in the Cowork selector |

The [model catalog](https://docs.sarvam.ai/api/getting-started/models) distinguishes Token Factory models from speech products. Gemma uses a separate evaluation path. Review conflicting spans manually. There is no automatic replacement. Do not assume that a working API key grants permission to make phone calls or publish media.

### Provider feedback
The difference between Odia API and browser locale tags matters for assistive technology. Document Parse returned readable text, but mapping source blocks to immutable evidence would be easier with inline page IDs. Strict response schemas still permit a grammatically plausible crop span containing a leaf. A per-field evidence-offset option would reduce reviewer work.

## Extended release

Seven in-app products and four operator workflows, including simulated intake, operator-run and external review workflows. [Dictate](https://docs.sarvam.ai/api/api-guides-tutorials/dictate/overview) supports clips up to 30 seconds. This release uses clip mode rather than the longer asynchronous job API. Pricing comes from [Sarvam's rate sheet](https://docs.sarvam.ai/api/getting-started/pricing). The integration lab links to code and evidence for every row.

[Agent workflows](docs-archive/AGENT_WORKFLOWS.md) describes exact permissions, endpoints, private setup and test boundaries. [Dubbing](evaluation/dub.py) ran through the API. The [Daily Operations Agent](evaluation/operations.py) ran through Managed Agents and separately inside Cowork. The [Samvaad suite](evaluation/samvaad.py) exposed an erroneous spoken reference on the second run. See the [v4 follow-up](evaluation/samvaad-v4.md). A successful behavior grade does not prove a database write.

The public [hackathon FAQ](https://www.sarvam.ai/year-end-hackathon/faq) describes public-code usage. Actual product credit remains subject to organizer review, particularly the separate Token Factory evaluation script.


## Day 4 registry

[Interactive catalog](https://krishivoice-vercel.vercel.app/lab.html#products) · [Implementation table](README.md#sarvam-ai-integrations) · [Agent permissions](docs-archive/AGENT_WORKFLOWS.md)

The [catalog data](docs/proof.js) supplies status, access boundary, example evidence and fallback for each entry. The five core services use the posted Worker allowance. Dictate and Document AI use the same cap. On failure, keep the original, use manual review or resume the known page job. Token Factory comparisons and Dubbing API exports run separately with operator approval. Samvaad requires a saved workspace agent and short grant. Cowork receives a manual synthetic export. Day 4 replayed media and exercised local contracts. Original API receipts retain their earlier dates.
