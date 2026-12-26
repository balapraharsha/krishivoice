# Sarvam integration register

27 December 2026 · [Saved examples](https://krishivoice-vercel.vercel.app/lab.html#products) · [Live case desk](https://krishivoice-vercel.vercel.app/desk.html) · [API pricing](https://www.sarvam.ai/api-pricing)

The first five rows use [the Worker](worker.mjs). The [live exercise](evaluation/day3.mjs) ran that handler with an in-memory SQLite adapter and the real provider. The public Hindi test also used the deployed D1 service. Each row describes technical usage. Organizer approval is separate.

| Product | Input → useful output | Check and boundary |
|---|---|---|
| [Saaras](https://docs.sarvam.ai/api-reference/speech-to-text/transcribe) | 16 kHz mono WAV → quoted transcript | v4, 10/10. Keep draft on failure |
| [105B](https://docs.sarvam.ai/api-reference/chat/chat-completions-v2) | Transcript → 13 fields. Confirmed case → inspection focus | 10/10, plus live supervisor plan. Invalid IDs rejected |
| Prism | Confirmed facts → advisory review route | 10/10. Does not authorize a change |
| Mayura | Reviewed source → English reference | 10/10. Check wording and units manually |
| [Bulbul](https://docs.sarvam.ai/api-reference/text-to-speech/convert) | Confirmed facts or approved update → speech | v3, 20/20. Text remains available |
| [Document AI](DOCUMENT_AI_EVALUATION.md) | Synthetic form → page text → worker attachment | One page parsed live. Operator [script](evaluation/parse.py) plus reviewed JSON import |
| [Token Factory](https://docs.sarvam.ai/api/token-factory) | Two unseen transcripts → independent Gemma 4 extraction | [Two HTTP 200 results](evaluation/compare.json) via [comparison script](evaluation/compare.mjs). Hindi symptom disagreement. Both models inherited the Telugu transcription error |
| [Dictate](https://docs.sarvam.ai/api/api-guides-tutorials/dictate/overview) | Inspection audio → edited professional note | Pending. No verified account rate for the distinct Dictate endpoint |
| [Voice Agents](https://docs.sarvam.ai/voice-agents/overview) | Interactive intake → confirmed draft | Pending. No provisioned agent or authorized test number. Voice clarifications use Saaras |
| [Content Studio](https://docs.sarvam.ai/creative/studio-overview) | Approved awareness script → localized media | Pending. No controlled studio execution or consent for cloning |
| [Cowork](https://docs.sarvam.ai/cowork/build/chat) | Authorized records → operations digest | Pending. No scoped workspace connection. Daily queue is local policy plus optional 105B focus |

The [model catalog](https://docs.sarvam.ai/api/getting-started/models) distinguishes Token Factory models from speech products. Gemma uses a separate evaluation path. Review conflicting spans manually. There is no automatic replacement. Do not assume that a working API key grants permission to make phone calls or publish media.

### Provider feedback
The difference between Odia API and browser locale tags matters for assistive technology. Document Parse returned readable text, but mapping source blocks to immutable evidence would be easier with inline page IDs. Strict response schemas still permit a grammatically plausible crop span containing a leaf. A per-field evidence-offset option would reduce reviewer work.
