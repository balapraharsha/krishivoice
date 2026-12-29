# Sarvam capability check · 29 December 2026

Scope is the seven product paths and four assisted scenarios in the [catalog](../../vercel/catalog.json). Product names overlap. Eleven entries do not establish eleven independent APIs. See [Sarvam's public documentation index](https://docs.sarvam.ai/llms.txt).

| Path | Official mechanism and implementation | Decision |
|---|---|---|
| Saaras | [Speech](https://docs.sarvam.ai/api/api-guides-tutorials/speech-to-text/overview) · speech-to-text with saaras:v4 | Native. Three fresh responses |
| 105B | [Chat completions](https://docs.sarvam.ai/api-reference/chat/chat-completions-v2) · v2/chat/completions with sarvam-105b | Native. Three fresh quoted extractions |
| Mayura | [Translation](https://docs.sarvam.ai/api-reference/text/translate-text) · translate with mayura:v1 | Native. Three responses, one meaning warning |
| Bulbul | [Speech generation](https://docs.sarvam.ai/api-reference/text-to-speech/convert) · text-to-speech with bulbul:v3 | Native. Three fresh outputs. v4-flash is recommended for new work. Retain v3 pending matched listening tests |
| Prism | [Decisions](https://docs.sarvam.ai/api/token-factory/models/sarvam-prism) · v2/systemone | Native optional suggestion. [Prior routing receipt](../closure/gap-soil.json) |
| Document AI | [Parse](https://docs.sarvam.ai/doc-ai/getting-started/overview) · doc-ai/v1/job/parse then resume | Native desk review. [Prior sheet](../closure/gap-soil.json) |
| Dictate | [Clip endpoint](https://docs.sarvam.ai/api/api-guides-tutorials/dictate/overview) · v2/dictate for short clips | Native optional note, [prior recording](../closure/gap-dictate.json) |
| Token Factory | [Hosted model APIs](https://docs.sarvam.ai/api/token-factory) serve 105B and Prism already. [Additional model comparison](../compare.json) | Native transport already exists. The comparison is an operator evaluation. A second automatic model call has no demonstrated benefit or approved recurring spend |
| Voice Agents | [Supported tests](https://docs.sarvam.ai/voice-agents/build/tests) and scoped [intake routes](../../backend/intake.mjs) | Native tool invocation is feasible. [Saved simulation](../samvaad-persistence.json) persisted one received case. No real phone deployment or autonomous follow-up. Revalidation needs an entitled workspace, scoped grant and simulator allocation |
| Content Studio | [Dubbing API](https://docs.sarvam.ai/creative/api/dubbing/overview) creates a job, signs upload, starts processing and exports media | Native batch automation possible. [Reviewed export](../dubbing.json) remains operator-only. No recurring new media queue, rights confirmation or cost case for public uploads |
| Cowork | [Indus Cowork](https://www.sarvam.ai/products/indus-cowork) provides a workspace with connectors | [Reviewed export workflow](../cowork.md). No verified public invocation contract for this task. The former chat documentation link resolved to the documentation homepage. Require workspace authorization and documented connector scope before automation |

Current provider calls are in [Worker routes](../../backend/routes.mjs) and [domain validation](../../domain.mjs). Operator-only artifacts stay separate from public live runs. No speculative new provider adapter was added.
