# Release validation · KrishiVoice

**Primary** [Vercel](https://krishivoice-vercel.vercel.app/) · **Origin** [Sites Worker](https://krishivoice-field.balapraharshabsamrsr.chatgpt.site/)

| Area | Day 1 | Day 2 |
| --- | --- | --- |
| Automated checks | 17 | 40 |
| Live products | Saaras, 105B, Bulbul | Added Mayura translation and Prism routing |
| Synthetic voice workflows | Hindi and Telugu | 10 languages, 12 attempts |
| Evidence | Five literal fields | 13 fields, offsets, correction history, plant-part recovery |
| Review | Human decision and approved message | Optional clarification, translation and advisory review |

## Verification

Python 3.11 and Node 24. Run from the repository root.

```sh
python -B -m unittest -v
node worker.test.mjs
node evaluation/domain.test.mjs
node evaluation/score.mjs
node build.mjs
node --check dist/server/index.js
```

13 Python tests, 11 Worker tests and 16 domain tests passed. Worker tests exercise concurrent submission, provider failure, malformed extraction, translation warnings, request bursts, lock recovery, authorization and cached speech. All ten prepared cases reached resolution under simulated exhausted provider quota with zero provider calls. The SQLite adapter is not a distributed load test.

A fresh Edge profile at 375 pixels used a synthetic Hindi microphone fixture on Vercel. A first run exposed misencoded separators. After a UTF-8 correction the browser saved an offline draft, restarted offline with the same UUID and reconnected. Replay returned the original case. Wrong-role and early playback actions were denied and invalid audio was rejected.

The revised case retained the original evidence and text clarification. Prism suggested clarification. Mayura translated a summary and an English draft. The test entered separate approved Hindi wording. The farmer role played the message and acknowledged it. The supervisor resolved the case and the browser reloaded it successfully. One person can switch among all roles in a session.

[Capture](../evidence/d2-live-mobile.png) · [Evidence](../evidence/d2-evidence.png) · [Supervisor review](../evidence/d2-supervisor.png) · [Playback](../evidence/d2-farmer.png) · [Reloaded history](../evidence/d2-live-resolved.png)

## Deployment and rollback

Vercel production `dpl_DT3mQN3CqXMKAGGxHb1urE1HG3iR` forwards to Worker source `ecac812fdbeaac828c4a93e01ac27d3a65de158f`, deployment `appgdep_6b2feba1e86081919a82d8e295b7e9db`. D1 uses the existing six tables. No destructive migrations. The [Day 1 rollback references](../DAY_2_PLAN.md) remain available. A restoration should keep the current D1 data and test existing records before reopening access.

The hosted budget counter rose from ₹0.473 to ₹0.866. A ₹0.393 change is consistent with the browser run but the counter is shared. Including controlled probes, the Day 2 observed reservation change was ₹3.887. The free-credit allocation is a ceiling, not an invoice. Day 2 live tests do not establish native-speaker usability, field accuracy or a paid service SLA.

See [benchmark methodology](../MULTILINGUAL_EVALUATION.md). Document ingestion and geographic redesign were deferred. Voice clarification is implemented but was not separately validated with live audio.
