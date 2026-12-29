<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/wordmark-dark.svg">
    <img src="docs/wordmark-light.svg" alt="KrishiVoice" width="300">
  </picture>
</p>

<p align="center"><strong>From Field Voice to Field Action.</strong><br>
Team Codorithm | Sarvam AI Year-End Hackathon 2026</p>

<p align="center">
  <a href="https://krishivoice-vercel.vercel.app/">Live application</a> ·
  <a href="https://krishivoice-vercel.vercel.app/workflow-runner">Workflow Lab</a> ·
  <a href="#architecture">Architecture</a> ·
  <a href="#getting-started">Getting started</a> ·
  <a href="#evaluation">Evaluation</a> ·
  <a href="#sarvam-ai-integrations">Integration status</a>
</p>

[![Regression](https://github.com/balapraharsha/krishivoice/actions/workflows/regression.yml/badge.svg)](https://github.com/balapraharsha/krishivoice/actions/workflows/regression.yml)



## Overview

KrishiVoice is a multilingual agricultural case management prototype. It converts a spoken field observation into a structured, human-reviewed case and follows that case until the farmer acknowledges a reply.

Field workers often report crop problems by phone call, paper or chat, and the details are repeated or lost at each handoff. KrishiVoice lets a worker record in their own language, keeps the recording on the device when there is no signal, and sends it for transcription once connected.

It is not a chatbot and does not diagnose disease. Every extracted value must be a literal quote from the transcript. A supervisor assigns the case, an expert approves the exact message, and the server refuses to skip a step. In the public demonstration those people are simulated.

**Works offline:** recording, saving and replaying drafts, and the synthetic rehearsal. **Needs a connection:** all Sarvam processing and the Workflow Lab.

## Interface and report languages

Choose English, हिन्दी or తెలుగు in the header. [Phase 8](evaluation/PHASE8.md) keeps menus in sync across tabs. Report language is independent. The interface switch preserves what was recorded, confirmed and approved. Additional report languages have historical synthetic examples only. Technical evidence can include English. Native-speaker validation remains incomplete.

## Public verification

[Phase 7 public tests](evaluation/PHASE7.md) cover the reviewed soil record, missing-context routing, scoped status and three synthetic speech journeys. [Raw receipts](evaluation/phase7-public.json) distinguish case-specific audio from a generic Telugu receipt.

[Phase 6 execution evidence](evaluation/phase6-public.json) records a resolved typed case, an offline virtual microphone draft and a reviewed soil sample sheet. Six products returned fresh provider receipts. The [Phase 7 audit](SARVAM_INTEGRATIONS.md#phase-7-integration-audit) separates those calls from earlier demonstrations, local tests and operator workflows.

## Workspace access

The [workspace](https://krishivoice-vercel.vercel.app/workspace) routes staff to their assigned sign-in. A role selection grants no permissions. A provisioned pilot key is required. Reviewers can use Guided Journey, Live Sandbox or the offline rehearsal without staff credentials. Supervisor attention filters combine with search, territory and case stage. A missing deadline does not count as overdue.

[Public workspace verification](evaluation/phase5-public.json) covers [mobile Telugu](evidence/workspace-public-390.jpg), [desktop English](evidence/workspace-public-1440.jpg), Hindi navigation, a new typed report and an offline synthetic WAV upload. The typed case reached resolution with simulated decisions. The uploaded case stopped at worker review. No human speech or signed-in staff deployment is asserted.

## Quick demonstration

The home action opens the [no-credit workflow](https://krishivoice-vercel.vercel.app/workflow-runner?demo=1). It needs a connection. This is the engineering timeline, with simulated decisions. The [Guided Journey](https://krishivoice-vercel.vercel.app/simulation) lets you pause at a handoff, inspect evidence and repeat saved steps. [Public verification](evaluation/phase4-public.json) includes a live Telugu run with synthetic speech. See the [reviewer guide](WORKFLOW_RUNNER.md#guided-journey) and [Phase 3 public receipts](evaluation/phase3-public.json). The replacement video has not been published.


1. Open the [Workflow Lab](https://krishivoice-vercel.vercel.app/workflow-runner).
2. Press **Run no-credit demo**.
3. Expand a phase to see each step, and scroll to **Case evidence** for the structured record.
4. For real Sarvam calls, press **Reset**, choose **Live API demonstration** and press **Run Complete Workflow**. Then play the generated farmer audio.

| Mode | Sarvam calls | People | Use it when |
|---|---|---|---|
| Live API demonstration | Real: Saaras, 105B, Mayura, Bulbul | Simulated | You want to verify the AI path |
| Synthetic demo | None. Fixture text | Simulated | Shared live credit has run out |
| Manual live | Real: Saaras, 105B | Stops for a human; no reviewer accounts are issued | You want to inspect the approval boundary |

Live runs draw on a small shared allowance shown on the page. When it is used up, the lab reports it and offers the no-credit demo. To act as each role yourself, use the [Live Sandbox](https://krishivoice-vercel.vercel.app/desk.html?live) or the [offline rehearsal](https://krishivoice-vercel.vercel.app/desk.html?rehearse).

## Field use on Android

Open the field desk in Chrome while connected. Choose తెలుగు, हिन्दी or English for the interface. Set the recording language separately. The original evidence stays in its source language. Use Chrome’s Install app or Add to Home screen option when available. Open the desk once online before going offline.

Save a recording as a local draft. Enable automatic delivery only on a trusted device. Consent lasts one hour per selected recording. If Android defers background work, reopen the same desk and check the draft status. After an uncertain upload, check the case list before manually retrying.

[Public background delivery receipts](evaluation/background-public.json) came from one synthetic Hindi recording sent through the live desk with the tab closed. The two successful calls reserved ₹0.132 combined. These amounts are estimates. [Android 14 emulator test](https://github.com/balapraharsha/krishivoice/actions/runs/52374907626) covered three interface languages and offline rehearsal.

## Screenshots

| Landing page | Completed no-credit run |
|---|---|
| ![Landing page](evidence/readme/landing.jpg) | ![Completed run in the Workflow Lab](evidence/readme/workflow-completed.jpg) |

| Resolved case in the desk | Farmer audio on a phone |
|---|---|
| ![Resolved Telugu case with quoted fields](evidence/readme/case-desk.jpg) | <img src="evidence/readme/mobile-farmer-audio.jpg" alt="Workflow Lab at 390 px with an audio player" width="260"> |

The top row is production at commit `99646a4`, 28 December 2026. The bottom row is the same commit running locally; the phone view used a mock provider.

## Problem

These are the assumptions behind the design. They have not been validated with farmers or extension staff.

- Observations arrive as unstructured speech in regional languages.
- Connectivity fails where the observation is made.
- Nobody clearly owns the case after it is reported.
- The farmer often does not hear what happened next.

## Capabilities

| Capability | Status |
|---|---|
| Speech to structured case, Hindi and Telugu | Public. Verified live with synthetic speech |
| Typed English observation | Public. Verified live |
| Ten Indian languages and English | [Eleven public synthetic speech runs](evaluation/public-languages.json) on 57cada9. Full interface language choices are English, Hindi and Telugu. |
| Quote-only extraction with missing-field prompts | Public |
| Server-enforced assign, review, approve, acknowledge, resolve | Public, with simulated people |
| Offline recording, reload and later sync | Public desk |
| Advisory review (Prism), inspection notes (Dictate), page reading (Document AI) | Desk tools. Verified historically |
| Separate accounts per role | Private pilot. Accounts are provisioned by the operator |
| Farmer notification by phone or WhatsApp | Planned |

## Four-stakeholder workflow

```mermaid
flowchart LR
  W[Field worker<br>records and confirms] --> S[Supervisor<br>assigns]
  S --> E{Expert<br>reviews record}
  S -. asks for detail .-> W
  E --> A[Expert<br>approves exact message]
  A --> F[Farmer<br>listens, acknowledges]
  F --> R[Supervisor<br>resolves]
  F -. reopens .-> S
```

The Workflow Lab simulates confirmation, assignment, review, approval, acknowledgement and closure, and speaks a bounded receipt when the complete source and confirmed fields match a supported template. In the pilot each role signs in separately, but the operator must add every case to a farmer's allowlist by hand.

## Sarvam AI integrations

| Product | Model or API | Purpose | Where it runs | Latest evidence |
|---|---|---|---|---|
| Saaras | `saaras:v4` | Transcribe the observation | Core workflow | [Live, 28 Dec](evaluation/owned-worker.json) |
| Sarvam 105B | `sarvam-105b` | Extract 13 fields as literal quotes | Core workflow | [Live, 28 Dec](evaluation/owned-worker.json) |
| Mayura | `mayura:v1` | Reference translation for reviewers | Core workflow | [Live, 28 Dec](evaluation/owned-worker.json) |
| Bulbul | `bulbul:v3` | Speak the approved message | Core workflow | [Live, 28 Dec](evaluation/owned-worker.json) |
| Prism | `sarvam-prism` | Advisory "clarify or routine" | Desk, optional | [Live, 27 Dec](evaluation/day3.json) |
| Dictate | `/v2/dictate` | Inspection notes | Desk, optional | [Reviewed draft](evidence/dictation.png) |
| Document AI | `/doc-ai/v1` parse | Read one inspection page | Desk, optional | [Parse evidence](docs-archive/DOCUMENT_AI_EVALUATION.md) |

Token Factory, Voice Agents, Content Studio and Cowork were used in operator scripts or external consoles, not inside the application. [SARVAM_INTEGRATIONS.md](SARVAM_INTEGRATIONS.md) covers all eleven.

## Architecture

```mermaid
flowchart TB
  subgraph Browser
    UI[Static pages] --- SW[Service worker<br>app shell]
    UI --- IDB[(IndexedDB<br>audio drafts)]
  end
  subgraph Vercel
    P["api/[endpoint]<br>proxy"]
    C[api/workflow<br>25-step coordinator]
  end
  subgraph Cloudflare
    K[Worker<br>roles, validation, quotas]
    D[(D1<br>cases, audio, sessions,<br>spend, checkpoints)]
    T[Hourly cron<br>audio expiry]
  end
  V[Sarvam APIs]
  UI --> P --> K
  UI --> C --> K
  K <--> D
  T --> D
  K --> V
```

- **The Worker is the only component that holds the Sarvam key.** It rejects requests that do not carry the proxy secret.
- **Spend is reserved before each call** in one conditional D1 write, so concurrent sessions cannot exceed the ceiling. The trade-off is that reservations exceed real cost and end live runs early.
- **Workflow state is sealed in an encrypted cookie and checkpointed in D1 with a revision number**, so a reload resumes and a stale tab is refused.
- **Audio is stored in D1, not object storage**, which keeps deployment simple and limits clips to 30 seconds.

More detail: [ARCHITECTURE.md](ARCHITECTURE.md) · [API.md](API.md)

## Technology

| Layer | Used |
|---|---|
| Frontend | HTML, CSS and JavaScript without a framework; service worker; IndexedDB |
| Backend | Cloudflare Worker (JavaScript modules); Vercel Node functions |
| Database | Cloudflare D1 (SQLite) with numbered migrations |
| AI | Sarvam REST APIs, called with `fetch` |
| Testing | Node test runner, Python `unittest`, ESLint 9.22, Prettier 3.5, TypeScript 5.8 checking |
| Deployment | GitHub Actions, Wrangler 4.177, Vercel CLI |

`field.py` is an earlier FastAPI version kept for reference. It is not deployed.

## Repository structure

```text
backend/        Worker routes, provider client, database, tool intake
docs/           Deployed static site: landing, desk, Workflow Lab, evidence lab
vercel/api/     Same-origin proxy and workflow coordinator
migrations/     D1 schema
domain.mjs      Quote validation, triage, translation checks
worker.mjs      Worker entry point
evaluation/     Tests, recorded provider responses, scoring scripts
audit/          Test helpers and earlier audit logs
evidence/       Screenshots
scripts/        Staging, release and browser checks
```

## Getting started

For a complete local simulation with Node 24, run `node scripts/local-stack.mjs` from the repository root and open the printed loopback address. Use only synthetic data. The yellow banner identifies mock Sarvam responses. Both the Vercel handlers and Worker execute locally with disposable SQLite. Use Ctrl+C to stop and discard the server session. The desk may still have local drafts in your browser.

For browser regression checks, install `playwright-core@1.55.0` in a separate folder, set `KV_BROWSER_DIR` to that folder and run `node evaluation/stack-browser.mjs`. The Windows harness uses Edge. On Linux install the corresponding Playwright Chromium binary as shown in the [regression workflow](.github/workflows/regression.yml).

[Mutation results](evaluation/mutations.json) cover twelve changed controls and one message-only control. Run `python scripts/mutate.py` on a committed checkout to repeat.


Requires Git, Python 3.11 or newer and Node 24 (22.24 also passes the tests).

```sh
git clone https://github.com/balapraharsha/krishivoice
cd krishivoice
```

**Run the application without keys.** This serves the interface and the complete four-role rehearsal. No install is needed.

```sh
python3 -m http.server 8080 --directory docs
```

Open <http://localhost:8080/desk.html?rehearse>, press **Start synthetic case** and move through Worker, Supervisor, Expert and Farmer. On Windows use `py` in place of `python3`.

The Workflow Lab and live processing need the Worker, D1 and Vercel functions, so they do not run from this static server. Use the public site, or deploy your own copy with [DEPLOYMENT.md](DEPLOYMENT.md).

**Run the tests.**

```sh
python3 -m venv .venv
. .venv/bin/activate
python -m pip install -r requirements.txt
python -B -m unittest -q
node --test worker.test.mjs evaluation/*.test.mjs
```

Windows PowerShell:

```powershell
py -m venv .venv
.venv\Scripts\Activate.ps1
python -m pip install -r requirements.txt
python -B -m unittest -q
node --test worker.test.mjs (Get-ChildItem evaluation\*.test.mjs).FullName
```

## Environment variables

| Variable | Purpose | Required | Where |
|---|---|---|---|
| `SARVAM_API_KEY` | Sarvam access | For live processing | Worker secret |
| `KV_PROXY_SECRET` | Authenticates Vercel to the Worker | Yes | Worker and Vercel |
| `KV_RUNNER_SECRET` | Encrypts workflow state, 32+ characters | Yes | Vercel |
| `KV_WORKER_URL` | Worker address | Yes, set by the release | Vercel |
| `KV_DAILY_MILLI`, `KV_HARD_MILLI` | Daily and total spend limits, in thousandths of a rupee | Default 0 disables live calls | Worker |
| `KV_STAFF` | Digests of pilot login codes | For the release workflow | Worker secret |

The release also needs Cloudflare and Vercel credentials as GitHub Actions secrets. The rehearsal and tests need none of these.

## API

| Method | Route | Purpose |
|---|---|---|
| GET | `/api/health` | Version, database and remaining allowance |
| GET | `/api/list` | Start or resume a session and list its cases |
| POST | `/api/switch` | Change demonstration role, or sign in to the pilot |
| POST | `/api/{worker,supervisor,expert,farmer}` | Role actions such as `sync`, `assign`, `approve` |
| GET, POST | `/api/workflow?op=…` | Workflow Lab operations |

Schemas, errors and examples are in [API.md](API.md).

## Evaluation

[Case-specific audio on production 3c8d96b](evaluation/case-audio.json) · [Deployment](https://github.com/balapraharsha/krishivoice/actions/runs/52385621888) · [Human evaluation protocol](evaluation/HUMAN_SPEECH.md) · [Demo script and submission checklist](DEMO_SCRIPT.md)

Eleven synthetic speech runs produced eleven distinct farmer recordings. All 44 provider responses returned HTTP 200. Every resolved case had a matching report ID and the saved audio digest matched the browser audio after reload. Muted playback reached the end with nonzero signal in all eleven cases. The run reserved ₹6.086. There has been no human listening assessment of pronunciation, translation quality or agricultural accuracy.

The original approved receipt contained both quoted fields. The Mayura review copy was not used as speech. Hindi and Telugu raised uncertainty warnings. The Hindi reference also contained “Report No.” and the Odia reference omitted the plant part. Phase 3 adds review warnings for those two issues. These checks are not a guarantee of semantic equivalence.


[Public verification and candidate changes](evaluation/PHASE2.md) separate paid-service APIs funded by free credits from mock tests. The Phase 1 public check used synthetic voices in Bengali, English, Gujarati, Hindi, Kannada, Malayalam, Marathi, Odia, Punjabi, Tamil and Telugu. All eleven runs completed with generated audio and case readback. Their original messages were generic receipts.


Candidate verification used local SQLite and a provider mock. Ten concurrent synthetic runs from one IP completed at 25 Worker requests each. All eleven embedded language cases reached resolution, including English text. Twenty synthetic audio files played in Edge across ten Indian languages. This does not establish speech recognition quality.

The original [message set](evaluation/audit-messages.json) had 32/32 unsafe outputs blocked, 16/16 safe outputs accepted and 8/8 requests flagged. The [additional set](evaluation/challenge.json) passed 40/40 after tuning. Neither is a blind evaluation. Broader observation checks passed 64/64. Translation checks caught 7/7 changes. See [full guard results](evaluation/guard-evaluation.json).


All speech was synthetic. No human speaker, native-speaker reviewer or agronomist has assessed the output.

| Measure | Result | Sample |
|---|---|---|
| Automated tests | 247 Node and 14 Python | [Phase 9 public verification](evaluation/phase9-public.json) |
| Exact field match, development set | 28 of 30 | 10 languages, one sentence each, 3 fields |
| Exact field match, unseen set | 4 of 6 | 2 recordings |
| Word error rate, development set | 10.3% | 39 words |
| Historical public runs | 3 of 5 completed | Both failures were a redirect bug, since fixed |
| Duration of the completed live runs | 22.9–25.1 s | 3 runs |

Tests use an in-memory SQLite database and mocked Sarvam responses, and need no credits. The live runs are in [owned-worker.json](evaluation/owned-worker.json). Recompute the saved scores with `node evaluation/grade.mjs` and `node evaluation/grade.mjs --held`. Scripts named `*-live*`, `compare.mjs`, `dub.py`, `operations.py` and `samvaad.py` call paid services. Method: [EVALUATION.md](EVALUATION.md).

## Deployment

Pushing to `main` runs the tests, applies D1 migrations, deploys the Worker, then deploys Vercel, and checks that both report the same commit. `/api/health` shows the running version. Setup and rollback are in [DEPLOYMENT.md](DEPLOYMENT.md).

## Responsible AI and privacy

- Live input requires consent, and likely phone numbers and email addresses are refused.
- A worker confirms every report and an expert approves every message.
- Extracted values that do not appear in the transcript are rejected.
- Each public session is isolated. Sessions and generated audio expire after 24 hours, and **Reset** deletes the case sooner.
- Sarvam's own retention is separate and is not controlled by this project.

A word filter blocks some pesticide and diagnosis terms, but it is incomplete and does not replace expert review. KrishiVoice is not a substitute for qualified agricultural professionals.

## Limitations

- People are simulated in public modes, and an unmatched observation receives a generic acknowledgment.
- Inputs have been synthetic speech and typed text. There has been no field pilot.
- The shared live allowance is small and can end a run partway through.
- The screening rules cover a finite set of expressions. New wording can evade them.
- Duplicate detection in the Workflow Lab only checks the case ID.
- Costs shown are estimates and reservations, not billing data.

The full list is in [LIMITATIONS.md](LIMITATIONS.md).

## Roadmap

**Next:** native review of receipt templates and independent safety testing.
**After the hackathon:** native-speaker review of prompts and audio, agronomist review of wording and safety rules, a small consented field pilot, farmer notification, and integration with an institution's existing records.

## Team Codorithm

The role descriptions below come from the proposed team brief and await confirmation.

- **Bala Praharsha Mannepalli**: AI engineering and technical lead
- **Rakesh Sankar Pydi**: product and experience lead



## Hackathon submission

[Sarvam AI Year-End Hackathon 2026](https://www.sarvam.ai/year-end-hackathon). Track confirmation pending.

[Live application](https://krishivoice-vercel.vercel.app/) · [Workflow Lab](https://krishivoice-vercel.vercel.app/workflow-runner) · [Release evidence](evaluation/OWNED_WORKER.md)

## License and acknowledgements

[MIT](LICENSE). Built on Sarvam AI, Cloudflare Workers, D1 and Vercel. Font licences are stored beside the font files in `docs/`.
