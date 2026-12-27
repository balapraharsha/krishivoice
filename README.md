![KrishiVoice at sunrise over terraced fields](docs/cover.png)

# KrishiVoice

**From Field Voice to Field Action.**

[Open the field desk](https://krishivoice-vercel.vercel.app/desk.html) · [Hear ten languages](https://krishivoice-vercel.vercel.app/lab.html) · [Website](https://krishivoice-vercel.vercel.app/) · [Day 2 demo](https://drive.google.com/file/d/1eFdaAZt5VHJzgk1p8i30tDsaHJmeRYA1/view?usp=drive_link) · [Day 3 validation](DAY_3_VALIDATION_REPORT.md)

A worker records an observation without connectivity. A supervisor assigns the case, an agronomist approves a reply and the team sees whether the farmer acknowledged it. The public sandbox uses invented observations. One visitor can rehearse all four roles.

| 10 languages | 28/30 exact fields | 4/6 unseen fields | 55 offline tests |
|---|---|---|---|
| [Listen to 30 clips](https://krishivoice-vercel.vercel.app/lab.html) | [Familiar synthetic reports](evaluation/day3-score.json) | [Two new reports](evaluation/unseen-score.json) | [Validation notes](DAY_3_VALIDATION_REPORT.md) |

## Explore the release

| Field desk | Supervisor review |
|---|---|
| ![Mobile recording and upload actions](evidence/release-375-desk.png) | ![Geographic inspection scenario and daily queue](evidence/region.png) |

[Reviewed inspection document](evidence/inspection.png) · [Approved update](evidence/d3-farmer.png) · [Resolved case](evidence/d3-live-resolved.png) · [Mobile homepage](evidence/release-375-home.png)

**Try it in one minute.** Open the desk, select Hindi and choose **Try synthetic case**. Check the original words and confirm. Switch to Supervisor for the daily queue. Use the role buttons to finish the walkthrough below. For a no-credit demonstration, open the language lab instead.

[Field guide](FEATURES.md) · [Integration matrix](SARVAM_INTEGRATIONS.md) · [Geographic method](GEOSPATIAL_INTELLIGENCE.md) · [Document AI](DOCUMENT_AI_EVALUATION.md) · [API](ARCHITECTURE.md) · [Security](SECURITY.md) · [Brand](BRAND_GUIDELINES.md) · [Roadmap](ROADMAP.md)

## Eleven verified workflows

| New evidence | What happened |
|---|---|
| [Content Studio playback](https://krishivoice-vercel.vercel.app/lab.html#studio) | Hindi instruction dubbed to Telugu via the Dubbing API. Both clips were reviewed and approved. |
| [Cowork briefing](evaluation/cowork.md) | A signed-in run with four synthetic records identified three open cases, two awaiting expert review and one overdue. Reviewers must still check the suggested next steps. |
| [Samvaad simulator](evaluation/samvaad-v4.md) | After three HTTP 422 failures, the fourth Hindi conversation created one persistent cotton report. The worker session matched all four observations and both audit events. |

![Approved instructional audio in the deployed lab](evidence/studio-nine.png)

[Agent setup and access](AGENT_WORKFLOWS.md) · [API briefing](evaluation/operations-report.md) · [Direct tool test](evidence/intake-nine.png)

## Field desk

[Field inspection](evidence/dictation.png) starts from an existing case. Select **Field inspection · Dictate** and choose an invented narration in the case language. Check the original, save a draft and attach the reviewed version. Supervisors and experts see the reviewed record. Dictate is separate from the Saaras reporting microphone.

[Document AI](DOCUMENT_AI_EVALUATION.md) now runs in the desk. Open **Inspection document**, download the synthetic form, upload that same PNG and select **Run Document AI**. Correct the extracted values before attaching. Each new job spends shared demo credit. **Load saved OCR** avoids a provider call.

The public desk retains manual guided intake. Operator scripts and external workspace tests are documented separately. [Review the eleven-product register](SARVAM_INTEGRATIONS.md).

## What changed on Day 3

A common model error placed the affected leaf inside the crop field. We split a supported crop phrase and joined the adjacent symptom predicate when the transcript allowed it. Exact matches rose from 21/30 on Day 2 to 28/30 after an initial regression to 18/30. The two new scripts exposed a missed Hindi symptom and a Telugu crop transcription error. [Read the evaluation](EVALUATION.md) before extrapolating.

| Language | Replay | Exact fields |
|---|---|---|
| Telugu | [Audio, transcript and translation](https://krishivoice-vercel.vercel.app/lab.html#te-IN) | 3/3 |
| Hindi | [Audio, transcript and translation](https://krishivoice-vercel.vercel.app/lab.html#hi-IN) | 3/3 |
| Tamil | [Audio, transcript and translation](https://krishivoice-vercel.vercel.app/lab.html#ta-IN) | 3/3 |
| Kannada | [Audio, transcript and translation](https://krishivoice-vercel.vercel.app/lab.html#kn-IN) | 3/3 |
| Malayalam | [Audio, transcript and translation](https://krishivoice-vercel.vercel.app/lab.html#ml-IN) | 3/3 |
| Marathi | [Audio, transcript and translation](https://krishivoice-vercel.vercel.app/lab.html#mr-IN) | 3/3 |
| Bengali | [Audio, transcript and translation](https://krishivoice-vercel.vercel.app/lab.html#bn-IN) | 2/3 |
| Gujarati | [Audio, transcript and translation](https://krishivoice-vercel.vercel.app/lab.html#gu-IN) | 2/3 |
| Punjabi | [Audio, transcript and translation](https://krishivoice-vercel.vercel.app/lab.html#pa-IN) | 3/3 |
| Odia | [Audio, transcript and translation](https://krishivoice-vercel.vercel.app/lab.html#od-IN) | 3/3 |

## Overview

KrishiVoice is an offline-first, multilingual agricultural action agent for extension workers, field representatives, supervisors and agronomists working with farmer producer organizations. A report can start without connectivity. Once online, the team works from a shared sequence of decisions, corrections and follow-ups.

The central record is a case. The interface keeps the original observation alongside the reviewed facts. People decide what to verify, what to communicate and when to close the case. The system does not diagnose crops or prescribe pesticides.

## Why start with field reporting?

A field visit can generate a voice note, a message to a supervisor and a separate administrative record. When those records are disconnected, the next person may have to re-enter details or chase a missing follow-up.

In a [2022–23 survey of 90 village agricultural assistants across six mandals in Guntur district](https://indianjournals.com/article/ijfs-16-4-007), O. Sarada and G. V. Suneel Kumar reported that 86.67% identified poor internet connectivity and 81.11% identified excessive administrative workloads as constraints. The study appeared in 2026, volume 16(4), pages 44–52.

This independent district survey informed the decision to save recordings locally. It did not evaluate KrishiVoice, quantify missed follow-ups or establish that this workflow saves time.

## Workflow

```mermaid
flowchart TD
    subgraph Device["On device · works offline after first load"]
        A[Record observation] --> B[Save draft in IndexedDB]
    end
    B -->|Manual sync when online| C[Saaras transcribes audio]
    C --> D[Sarvam 105B proposes quoted facts]
    D --> E[Worker checks and corrects facts]
    E --> F[Supervisor reviews case]
    F -->|Clarification needed| E
    F -->|Assign| G[Expert records a decision]
    G --> H[Expert approves a written update]
    H --> I[Bulbul reads the approved text]
    H -->|Text fallback| J[Farmer acknowledges]
    I --> J
    J --> K[Supervisor resolves]
    K -->|Farmer reopens| F
```

### What works today

| Capability | Status | Evidence |
| --- | --- | --- |
| Ten Indian languages | Deployed | One synthetic speech workflow per language, all ten completed on the final run |
| Translation and advisory review | Deployed | All ten languages tested. Expert approval remains mandatory |
| Offline capture and manual sync | Deployed | Edge recovered a saved draft after an offline restart |
| Evidence review and correction | Deployed | Original transcript and proposed fields remain available |
| Assignment, approval and closure | Deployed | Hosted Hindi case completed through resolution |
| Duplicate prevention and isolation | Deployed | Replay and separate browser sessions checked online. Concurrent requests tested locally |
| Persistent cases and cached speech | Deployed | Both survived redeployment |
| Geographic candidate clusters | Deployed | [Coordinate grid](GEOSPATIAL_INTELLIGENCE.md) groups comparable reports from distinct farms |
| Independent staff identities and organization administration | Planned | The sandbox lets one visitor rehearse all roles |

## Try the live application

Use invented observations only. No registration or personal API key is required. Keep the same browser session throughout the walkthrough.

1. **Worker** — Choose a language, such as Telugu or Hindi. Record up to 30 seconds, for example “धान की पत्तियाँ पीली हैं” or “వరి ఆకులు పసుపుగా ఉన్నాయి”. Stop and select **Sync report** when online.
2. **Alternative** — Choose **Try synthetic case** for a prepared transcript and fields. This skips transcription and extraction. Voice playback can still consume credits.
3. **Review** — Compare the crop, symptoms, observation time, location and severity against the transcript. Correct errors, leave unknown details blank and select **Confirm report**.
4. **Supervisor** — Open **Language and evidence tools** for an optional English summary or Prism review. Request clarification or select **Assign to demo agronomist**.
5. **Expert** — Enter a review note and choose a decision. For an observation that needs inspection, choose **Inconclusive**. Write a short update in the selected language, or translate an English draft using Mayura, review the wording and select **Approve message**.
6. **Farmer** — Read the approved text or select **Play voice**, then acknowledge it.
7. **Supervisor** — Resolve the acknowledged case. Open **Evidence & history** to inspect the sequence. The farmer role can reopen it.

The public speech allowance is shared and finite. If sync fails, retry the saved draft. For a walkthrough without provider calls, use the [browser-only rehearsal](https://krishivoice-vercel.vercel.app/desk.html?rehearse).

## Earlier screens · Day 2

The Hindi screens show a synthetic recording processed on Vercel. The Telugu assignment and review screens illustrate the earlier prepared case.

| Capture | Confirm evidence |
| --- | --- |
| <img src="evidence/d2-live-mobile.png" width="250" alt="Worker language selector and voice recording controls"> | <img src="evidence/d2-evidence.png" width="250" alt="Hindi transcript and editable crop and symptom fields"> |
| **Review and assign** | **Assigned case** |
| <img src="evidence/d2-supervisor.png" width="250" alt="Supervisor can request clarification or assign the report"> | <img src="evidence/assigned.png" width="250" alt="Assigned report awaiting expert review"> |
| **Approve a response** | **Listen and acknowledge** |
| <img src="evidence/approve.png" width="250" alt="Expert drafting a Telugu response after an inconclusive decision"> | <img src="evidence/d2-farmer.png" width="250" alt="Farmer playing the approved Hindi update with acknowledgement available"> |

[Inspect the full resolved case timeline](evidence/d2-live-resolved.png)

## Sarvam AI integration

| Model and implementation | Purpose | Failure behavior |
| --- | --- | --- |
| [Saaras v4](worker.mjs) · `saaras:v4` | Transcribes a 16 kHz mono WAV so a worker can review the original wording. | Invalid audio or unusable speech stops processing. The device retains the draft. |
| [Sarvam 105B](worker.mjs) · `sarvam-105b` | Converts free speech into 13 reviewable fields. Each proposed value must occur in the transcript or be null. | Invalid structure or unsupported text fails validation. Retry can reuse the saved transcript. |
| [Bulbul v3](worker.mjs) · `bulbul:v3` | Reads confirmed facts to the worker and approved updates to the farmer. Repeated requests reuse cached speech. | Written text remains available when audio generation fails or exceeds limits. |
| [Mayura](worker.mjs) · `mayura:v1` | Translates a report, clarification or expert draft. | The original stays available. Check numbers and meaning before approval. |
| [Prism](worker.mjs) · `sarvam-prism` | Flags possible evidence gaps for a reviewer. | The reviewer can proceed manually if scoring fails. |

The [local reference](field.py) retains the Day 1 two-language, five-field workflow with Saaras, 105B and Bulbul. Provider documentation covers [transcription](https://docs.sarvam.ai/api-reference/speech-to-text/transcribe), [chat completions](https://docs.sarvam.ai/api-reference/chat/chat-completions-v2) and [speech synthesis](https://docs.sarvam.ai/api-reference/text-to-speech/convert).

### Additional product paths

| Product | Actual use | Evidence and limitation |
|---|---|---|
| Document AI | Parse inspection evidence | [Direct sample upload](evidence/direct-ocr.png) and [operator import](DOCUMENT_AI_EVALUATION.md) |
| Token Factory | Compare independent extraction | [Two live Gemma 4 checks](evaluation/compare.json). Review disagreements manually |
| Dictate | Professional notes | [Live Hindi note](evidence/dictation.png) · saved and reviewed in the desk |
| Voice Agents | Conversational intake | Samvaad v4 simulator saved one farmer-confirmed report for worker review |
| Content Studio | Localized media | [Dubbing API export](evaluation/dubbing.json) · preset speaker |
| Cowork | Daily operations | Signed-in export-and-review task plus a separately tested Managed Agents API |

See the [eleven-product register](SARVAM_INTEGRATIONS.md) for actual access and failure behavior. The [Day 3 update](DAY_3_SUBMISSION.md) is a draft.

## Technical architecture

```mermaid
flowchart TD
    UI[Browser PWA] --> IDB[(IndexedDB drafts)]
    UI -->|Hosted API| W[Cloudflare Worker]
    UI -->|Local API| F[FastAPI]
    W --> DB[(Cloudflare D1)]
    F --> SQL[(SQLite)]
    W --> S[Sarvam APIs]
    F --> S
```

The [web client](docs/app.js) assigns each draft a UUID. A [service worker](docs/sw.js) caches the application shell. Synchronization requires an explicit user action and connectivity. The hosted [Worker](worker.mjs) scopes IDs to a session, locks concurrent requests for the same report and checks case revisions before updating them.

The local [FastAPI server](field.py) uses a process lock and SQLite. The [Vercel deployment](https://krishivoice-vercel.vercel.app/) forwards API requests to the hosted Worker. Each origin has its own browser storage and cookies. See [architecture and deployment boundaries](ARCHITECTURE.md).

## Getting started

Use Git, Python 3.11 and Node.js 24. Node is needed for Worker tests and bundling. The local sample workflow runs without Sarvam credentials.

```sh
git clone https://github.com/balapraharsha/krishivoice.git
cd krishivoice
python -m venv .venv
```

Activate the environment with `.venv\Scripts\Activate.ps1` in PowerShell or `source .venv/bin/activate` in Bash. Run the remaining commands from the repository root.

```sh
python -m pip install -r requirements.txt
python -m uvicorn field:app --host 127.0.0.1 --port 8180
```

Open [localhost on port 8180](http://127.0.0.1:8180/). FastAPI creates the database and tables on startup. Use **Try synthetic case** to check the installation.

For live speech, copy [.env.example](.env.example) to `.env`, set the key privately and append `--env-file .env` to the server command. Local provider calls use your own allowance.

| Setting | Where | Default |
| --- | --- | --- |
| `SARVAM_API_KEY` | Server environment or hosted secret | Empty. Required for live speech and extraction |
| `FIELD_DB` | Local server | `field.sqlite` |
| `DB` | Hosted Worker | D1 binding supplied by the host |

## Testing and evaluation

```sh
python -B -m unittest -v
node --test worker.test.mjs evaluation/domain.test.mjs evaluation/ops.test.mjs
node evaluation/grade.mjs
node evaluation/grade.mjs --held
node evaluation/score.mjs
node build.mjs
```

| Check | Verified result |
| --- | --- |
| Automated regression suite | 13 Python and 42 JavaScript tests passed. No live provider requests |
| Day 2 live probes | 58 HTTP 200 responses across 12 attempts. Eight languages completed on the first attempt and two after a schema change |
| Hosted browser | Hindi capture, offline restart, extraction retry, approval, playback, acknowledgement, resolution and persistence verified |
| Agricultural field validation | No representative human speech corpus or field pilot |

A successful request can still lose context. On Day 1 in Telugu, the model extracted “పసుపుగా ఉన్నాయి” (are yellow) and omitted “ఆకులు” (leaves). The phrase passed the quotation check. Day 2 preserved the plant part separately. Only 21 of 30 expected fields matched the authored reference exactly. See [evaluation results, latencies and reproduction steps](EVALUATION.md).

## Security and responsible use

The hosted sandbox uses a 24-hour session cookie. Visitors can switch roles inside their own session. This demonstrates approval rules without verifying professional credentials or a real farmer’s identity. An expert must approve the message before the farmer role can access it.

Keys stay on the server. Sync sends audio to Sarvam. The hosted database retains source evidence and corrections separately. Prepared cases carry a synthetic flag. A recording marked **Reported** can still contain invented speech. Never enter identifiable farmer data.

Hosted limits include 35 writes per minute, ten case creation attempts and eight provider calls per session, plus a shared spending ceiling. [Security notes](SECURITY.md) cover retention, reset behavior and production requirements.

## Repository guide

```text
evaluation/            Fixtures, recorded live responses, tests and scoring
domain.mjs             Quote validation, aliases and translation warnings
vercel/                API proxy and deployment settings
docs/                  Browser shell, recorder, outbox and rehearsal
evidence/              Screenshots from the deployed application
worker.mjs             Hosted API, D1 persistence and provider calls
worker.test.mjs        Worker regression tests with a SQLite adapter
build.mjs              Bundle the client into the Worker
field.py               Local FastAPI reference implementation
clusters.py            Standalone geographic grouping experiment
test_field.py          Python regression tests
verify_live.py         Opt-in synthetic speech probes that consume credits
requirements.txt       Local Python dependencies
.env.example           Blank server configuration
```

## Limitations and roadmap

Desktop browser tests cannot establish Android reliability or performance in noisy fields. Geographic proximity has no validated biological significance here. The sandbox also lacks independent reviewer identities and production-scale abuse controls.

Next steps are consented field pilots, vocabulary and dialect evaluation, organization-level permissions and better coordination across field teams. Native-speaker review, wider crop coverage and authorized messaging are still planned.

## Hackathon contributions

An earlier prototype already had recording screens, field reports and pest analytics. The [baseline](BASELINE.md) explains what changed for the Sarvam AI Year-End Hackathon 2026. Public history includes the [sanitized workflow import](https://github.com/balapraharsha/krishivoice/commit/6d4a2e7f34acb64de03196081ca95c5abe809d3d), [browser rehearsal](https://github.com/balapraharsha/krishivoice/commit/d4c6034afedb8ca5d29d3cc11ad80b9d82783553) and [hosted persistence and concurrency controls](https://github.com/balapraharsha/krishivoice/commit/59b1a9202674ac82f5a229900b71786fa8344b36).

## Authors and license

**Codorithm** · [Bala Praharsha Mannepalli](https://github.com/balapraharsha), repository author and maintainer.

Released under the [MIT License](LICENSE).
