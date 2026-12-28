![KrishiVoice — From Field Voice to Field Action.](../evidence/showcase/social.png)

[Release checks, setup and migration](../DEPLOYMENT.md) · [Browser audit](../evaluation/phase0.json) · [Worker 429 reproduction](../evaluation/phase0-quota.json)

The owned Worker migration requires a successful Actions release and a matching health version. Earlier public results below describe the legacy deployment. New D1 sessions do not import private records from the previous site.

**[Run Complete Workflow](https://krishivoice-vercel.vercel.app/workflow-runner)** · [Reviewer guide and API](../WORKFLOW_RUNNER.md) · [Public run evidence](../evaluation/workflow-public.json)

The [Workflow Lab release audit](../WORKFLOW_RUNNER.md#release-freeze) covers the original Worker, consented microphone and upload controls, and real Sarvam calls. No reviewer credentials are required. A live Hindi case resolved. The latest public Telugu upload returned HTTP 429. Select Synthetic Demo for the verified no-credit path when the shared quota is unavailable. Worker, supervisor, expert and farmer actions are simulated. The separate consented-input sandbox below still needs its Worker release.

**[Live Sandbox status and testing](../LIVE_SANDBOX.md)** · [Check availability](https://krishivoice-vercel.vercel.app/desk.html?live) · [No-credit Demo Mode](https://krishivoice-vercel.vercel.app/desk.html?rehearse)

The Vercel client and proxy are deployed. In the separate Live Sandbox desk, live capture stays disabled until the matching Worker is published. A private Edge session completed a synthetic microphone-to-resolution case with real Sarvam APIs against local SQLite. Public D1 and human speech remain unverified.

KrishiVoice is an offline-first agricultural operations workspace. Extension workers can record an observation in their own language without a connection. Once online, they check the extracted evidence, supervisors coordinate inspections, and experts approve the update a farmer can hear and acknowledge.

**[Live Application](https://krishivoice-vercel.vercel.app/)** · **[Demo](https://krishivoice-vercel.vercel.app/desk.html?rehearse)** · **[Integration Lab](https://krishivoice-vercel.vercel.app/lab.html)** · **[Architecture](../ARCHITECTURE.md)** · **[Evaluation](../EVALUATION.md)**

[![The deployed worker desk with Hindi selected, microphone, upload and synthetic case controls](../evidence/showcase/capture.png)](https://krishivoice-vercel.vercel.app/desk.html)

[Remediation evidence](../SPRINT_VERIFICATION.md) · [Requirements and scores](../FEATURE_COMPLETION_REPORT.md) · [Open work](../REMAINING_WORK.md)

The supervisor can choose an eligible owner, review straight-line visit order and record inspection leads. Deadlines are checked on supervisor refresh. Farmer receipts separate availability, reading, playback and explicit acknowledgement. A short optional recording uses local preview and stores only fingerprint metadata after confirmation. Keep the legacy desk and Demo Mode synthetic. The eleven historical Sarvam paths include simulator and operator workflows. All eleven have workflow evidence within the [sandbox criteria](../CLOSURE.md), including external and simulated steps. The mandatory engineering count is 58/58. [Evaluation coverage](../EVALUATION.md) reached 120/120 scenarios. The [38-case 105B rerun](../EVALUATION.md) matched both scored labels in 33 raw responses and all 38 after source-based correction. These synthetic development cases do not measure field accuracy.

**Team Codorithm** · Sarvam AI Year-End Hackathon 2026 · Open Initiative

| [11 workflows](../SARVAM_INTEGRATIONS.md) | [10 languages](#listen-to-the-evidence) | [169 passing tests](../LIVE_SANDBOX.md) |
|---|---|---|
| API, simulator and operator runs | 30 synthetic recordings | 155 JavaScript and 14 Python |

[Day 4 release gates](../DAY_4_VALIDATION_REPORT.md) · [Security checks](../SECURITY_VALIDATION.md) · [Demo script](../DEMO_SCRIPT.md)

## Follow one report

A worker hears “धान की पत्तियाँ पीली हैं” (the rice leaves are yellow). A transcript can preserve every word and still lose the affected plant part during extraction. KrishiVoice keeps the original alongside editable fields. A supervisor can ask for clarification before anyone acts.

**Try it without a key.** In the [field desk](https://krishivoice-vercel.vercel.app/desk.html), choose Hindi and **Try synthetic case**. Confirm the details, switch to **Supervisor** and assign the report. As **Expert**, record an inconclusive finding and approve a short inspection update. Acknowledge it as **Farmer**, then resolve it as **Supervisor**. Use invented data only. The [browser rehearsal](https://krishivoice-vercel.vercel.app/desk.html?rehearse) avoids provider calls.

| Check the original | Coordinate the inspection | Verify the outcome |
|---|---|---|
| [![Hindi report and editable fields](../evidence/showcase/review.png)](../evidence/showcase/review.png) | [![Supervisor queue and follow-up target](../evidence/showcase/desk.png)](../evidence/showcase/desk.png) | [![History after acknowledgement and resolution](../evidence/showcase/timeline.png)](../evidence/showcase/timeline.png) |

[Release checks](../DESIGN_RELEASE.md) · [Explore the full product gallery](../evidence/showcase/README.md) · [Read the field guide](../FEATURES.md)

## Why capture in the field?

In 2022–23, O. Sarada and G. V. Suneel Kumar surveyed **90 village agricultural assistants across six mandals in Guntur district, Andhra Pradesh**. WhatsApp use reached 96.67%, yet 86.67% reported poor internet connectivity and 81.11% cited excessive workload. [Original study, International Journal of Farm Sciences 16(4), 44–52](https://indianjournals.com/article/ijfs-16-4-007).

The independent survey describes one district. It did not evaluate KrishiVoice. Our hypothesis is that capturing speech in place of immediate form entry, then linking it to an assigned task and acknowledgement, can reduce repeated work. A chatbot answer or transcript alone leaves that handoff open. A scouting record can locate a problem. Here, the same case also tracks who reviewed it and whether the farmer received a response. No comparative field trial has measured that advantage.

## How a case moves

```mermaid
flowchart TD
    A[Record offline] --> B[Save on device]
    B -->|Manual sync| C[Transcribe and extract evidence]
    C --> D[Worker checks original and corrects fields]
    D --> E[Supervisor reviews]
    E -->|Clarify| D
    E -->|Assign| F[Expert records finding and approves update]
    F --> G[Farmer reads or hears the update]
    G --> H[Farmer acknowledges]
    H --> I[Supervisor resolves]
    I -->|Reopen| E
```

| Module | What the team can do |
|---|---|
| Voice intelligence | Review quoted spans across 13 fields, clarify gaps or use [conversational intake](../evaluation/samvaad-v4.md) in the simulator. |
| Document intelligence | [Parse the approved sample page](../DOCUMENT_AI_EVALUATION.md), correct OCR and attach reviewed fields alongside the original text. |
| Geographic intelligence | [Filter nearby reports](../GEOSPATIAL_INTELLIGENCE.md) by crop, symptom, time and review state. Count distinct farms to prioritize inspection. |
| Field operations | Track assignments, 24-hour follow-up targets and decision history. Accept or dismiss recommendations before a separate execution step. |
| Multilingual communication | Check translations, play approved updates, acknowledge receipt and review dubbed instructions before sharing. |
| Offline reliability | Keep stopped recordings in IndexedDB. Retry manually with the same ID after reconnecting. |
| Evaluation laboratory | [Replay synthetic speech](https://krishivoice-vercel.vercel.app/lab.html), compare extractions and inspect provider responses. |

## Eleven Sarvam workflows

Each row links to an implementation and a recorded outcome. An ordinary report uses a subset. The simulator, operator scripts and external workspace require separate setup.

| Sarvam product | KrishiVoice use case | Integration method | Source code | Verification evidence |
|---|---|---|---|---|
| Sarvam 105B | Extract observations and propose inspection focus | Chat API | [Worker](../worker.mjs) · [Rules](../domain.mjs) | [Outputs](../evaluation/day3.json) · [Plan test](../DAY_3_VALIDATION_REPORT.md) |
| Token Factory | Compare two extractions with Gemma 4 | Evaluation script | [Compare](../evaluation/compare.mjs) | [Disagreements](../evaluation/compare.json) |
| Sarvam Prism | Flag missing evidence | SystemOne API | [Worker](../worker.mjs) | [Routes](../evaluation/day3.json) |
| Saaras | Transcribe field audio | Speech API | [Worker](../worker.mjs) | [Transcripts](../evaluation/day3.json) |
| Bulbul | Read confirmed facts and approved replies | Speech synthesis API | [Worker](../worker.mjs) | [Audio](../docs/proof/) |
| Dictate | Draft inspection notes | Clip API | [Desk](../docs/ops.js) · [Worker](../worker.mjs) | [Hindi note](../evidence/dictation.png) |
| Mayura / Translate | Translate reports and drafts | Translation API | [Checks](../domain.mjs) | [Warnings](../evaluation/day3.json) |
| Document AI | Parse a synthetic inspection page | Parse API | [Worker](../worker.mjs) · [Script](../evaluation/parse.py) | [OCR review](../DOCUMENT_AI_EVALUATION.md) |
| Voice Agents | Create a farmer-confirmed report | Samvaad simulator and scoped HTTP tool | [Tests](../evaluation/samvaad.py) · [Proxy](../vercel/api/%5Bendpoint%5D.mjs) | [Trace](../evaluation/samvaad-v4.md) · [Saved case](../evaluation/samvaad-persistence.json) |
| Content Studio | Dub a Hindi instruction into Telugu | Dubbing REST API | [Job](../evaluation/dub.py) | [Export](../evaluation/dubbing.json) · [Listen](https://krishivoice-vercel.vercel.app/lab.html#studio) |
| Cowork | Review four cases and recommend follow-ups | Manual JSON handoff and separate Managed Agents API run | [Agent](../evaluation/operations.py) | [Cowork report](../evaluation/cowork.md) · [API output](../evaluation/operations-report.md) |

**Why persistence matters.** Three simulator conversations passed behavior checks but received HTTP 422. After correcting the request mapping, the fourth produced a UUID receipt and one case with matching observations and two audit events. The report still required worker review. [Inspect the failure and fix](../evaluation/samvaad-v4.md).

## Listen to the evidence

Each language links to an observation, confirmed summary and approved reply. The [ten-script run](../evaluation/day3.json) also exercised transcription, extraction, Prism review and English translation for each language. Scores count exact matches on crop, affected part and symptom before correction.

| Synthetic speech | Fields | Synthetic speech | Fields |
|---|---:|---|---:|
| [Telugu](https://krishivoice-vercel.vercel.app/lab.html#te-IN) | 3/3 | [Marathi](https://krishivoice-vercel.vercel.app/lab.html#mr-IN) | 3/3 |
| [Hindi](https://krishivoice-vercel.vercel.app/lab.html#hi-IN) | 3/3 | [Bengali](https://krishivoice-vercel.vercel.app/lab.html#bn-IN) | 2/3 |
| [Tamil](https://krishivoice-vercel.vercel.app/lab.html#ta-IN) | 3/3 | [Gujarati](https://krishivoice-vercel.vercel.app/lab.html#gu-IN) | 2/3 |
| [Kannada](https://krishivoice-vercel.vercel.app/lab.html#kn-IN) | 3/3 | [Punjabi](https://krishivoice-vercel.vercel.app/lab.html#pa-IN) | 3/3 |
| [Malayalam](https://krishivoice-vercel.vercel.app/lab.html#ml-IN) | 3/3 | [Odia](https://krishivoice-vercel.vercel.app/lab.html#od-IN) | 3/3 |

One scripted example per language cannot establish dialect coverage, native-speaker comprehension or field accuracy. No organizer approval is implied.

## Engineering results

| Metric | [Day 1](../EVALUATION.md) | [Day 2](../DAY_2_VALIDATION_REPORT.md) | [Day 3](../DAY_3_VALIDATION_REPORT.md) |
|---|---:|---:|---:|
| Sarvam product workflows | 3 | 5 | 11 |
| Languages tested | 2 | 10 | 10 |
| Automated tests passed | 17 | 40 | 56 |
| Repeated synthetic extraction | Not measured | 21/30 | 28/30 |

**Day 4** added nine regression tests and improved curated normalization from 12/16 to 16/16 on [eight authored text probes](../evaluation/day4-checks.json). These supply the quoted fields. No new speech benchmark was run.

The familiar set initially regressed to 18/30. Separating leaf terms from crop names and restoring adjacent symptom wording brought it to **28/30**. The final ten workflows returned 60 HTTP 200 responses. Speech recognition had 10.26% word error rate and 1.46% character error rate.

**Held out separately · 4/6.** Two unseen synthetic reports were scored before the boundary correction. Recognition missed the Telugu crop and extraction omitted the Hindi symptom. WER was 10.00% and CER 1.69%. The two samples cannot estimate generalization. The Day 3 speech harness reserved ₹6.440 across both familiar runs and the unseen pair. Reservations are estimates, not invoiced costs.

[Method and failure cases](../EVALUATION.md) · [Language baseline](../MULTILINGUAL_EVALUATION.md) · [Regression and documentation checks](../VALIDATION.md)

## Run locally

Use Git, Python 3.11 and Node.js 24. The FastAPI reference covers the original two-language workflow. Use the [hosted desk](https://krishivoice-vercel.vercel.app/desk.html) for the full Worker implementation.

```sh
git clone https://github.com/balapraharsha/krishivoice.git
cd krishivoice
python -m venv .venv
```

Activate with `.\.venv\Scripts\Activate.ps1` in PowerShell or `source .venv/bin/activate` in Bash.

```sh
python -m pip install -r requirements.txt
python -m uvicorn field:app --host 127.0.0.1 --port 8180
```

Open [localhost](http://127.0.0.1:8180/) and select **Try synthetic case**. SQLite initializes on startup. No key is needed. For optional live speech, copy [.env.example](../.env.example) to `.env`, supply your private server key and append `--env-file .env` to the start command. Live calls use credits.

Stop the server with Ctrl+C. These checks use saved fixtures or stubbed providers.

```sh
python -B -m unittest -q
node --test worker.test.mjs evaluation/domain.test.mjs evaluation/ops.test.mjs evaluation/field-policy.test.mjs
node build.mjs
```

[Deployment and API contracts](../ARCHITECTURE.md) · [Workspace credentials](../AGENT_WORKFLOWS.md) · [Contributing](../CONTRIBUTING.md) · [CI runs](https://github.com/balapraharsha/krishivoice/actions)

## Trust boundaries

The public demo lets **one visitor switch among all four roles**. It enforces the review sequence without authenticating staff qualifications. Use synthetic inputs only. A [separate organization mode](../ARCHITECTURE.md#day-4-access-modes) has local authorization tests. A production partner would need consent, independent identities, verified agronomists and retention controls.

The system preserves original evidence separately from corrections. Inspection leads are unverified. The software neither diagnoses disease nor recommends pesticides. Only an expert-role approval exposes an update to the farmer role. A failed voice request leaves approved text available.

Browser storage can be cleared. A stopped recording requires connectivity to sync, and session expiry can break continuity. Provider outages and shared quotas limit live processing. Samvaad used a simulator, Cowork used a controlled handoff, and live phone and WhatsApp delivery are absent. No pilot has measured field impact. [Security model](../SECURITY.md) · [Roadmap](../ROADMAP.md)

## Source map

```text
docs/              Web client, recorder, service worker and language lab
vercel/            Same-origin API proxy and hosting configuration
worker.mjs         Hosted API, session isolation, D1 and provider adapters
domain.mjs         Quote validation, normalization and translation checks
build.mjs          Worker bundler
field.py           Local FastAPI and SQLite reference
clusters.py        Standalone neighborhood experiment
evaluation/        Operator scripts, fixtures, scoring and JavaScript tests
evidence/          Application captures and reviewed release assets
worker.test.mjs    Worker tests with an in-memory SQLite adapter
test_field.py      Local reference tests
verify_live.py     Opt-in provider probes that consume credits
```

## Development history

| Milestone | Engineering change |
|---|---|
| [Prior work](../BASELINE.md) | Earlier recording screens, reports and pest analytics |
| Day 1 | [Persistent sessions, offline reporting and concurrency controls](https://github.com/balapraharsha/krishivoice/commit/59b1a92) |
| Day 2 | [Ten-language checkpoint and extraction baseline](https://github.com/balapraharsha/krishivoice/commit/19be59a) |
| Day 3 | [Geographic review](https://github.com/balapraharsha/krishivoice/commit/b080a92), [inspection evidence](https://github.com/balapraharsha/krishivoice/commit/b64b331), [dubbing and operations](https://github.com/balapraharsha/krishivoice/commit/6009fa1) and [Samvaad persistence](https://github.com/balapraharsha/krishivoice/commit/b45fd4c) |
| Day 4 | [Access controls](https://github.com/balapraharsha/krishivoice/commit/b6a3d44), [workload and evidence review](https://github.com/balapraharsha/krishivoice/commit/930569e) and [Workspace redesign](https://github.com/balapraharsha/krishivoice/commit/356b217) |

[Changelog](../CHANGELOG.md) · [Submission draft](../DAY_4_SUBMISSION.md) · [Brand guide](../BRAND_GUIDELINES.md)

**Codorithm** · [MIT License](../LICENSE)
