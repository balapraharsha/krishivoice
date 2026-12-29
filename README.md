<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/wordmark-dark.svg">
    <img src="docs/wordmark-light.svg" alt="KrishiVoice" width="310">
  </picture>
</p>
<p align="center"><strong>From Field Voice to Field Action.</strong></p>
Team Codorithm’s entry for the **Sarvam AI Year-End Hackathon 2026**.

<p align="center"><a href="https://krishivoice-vercel.vercel.app/">Open KrishiVoice</a> · <a href="https://krishivoice-vercel.vercel.app/workflow-runner?demo=1">Run no-credit demo</a> · <a href="https://krishivoice-vercel.vercel.app/simulation">Guided Journey</a> · <a href="https://krishivoice-vercel.vercel.app/workspace">Workspace</a> · <a href="https://krishivoice-vercel.vercel.app/showcase">Case archive</a></p>

A field worker notices yellow leaves on rice and records a Telugu voice note without a signal. Once connected, the worker can check the transcript, confirm the observation and hand it to a supervisor. The farmer hears the approved response and can acknowledge it or ask for another review.

KrishiVoice is an agricultural reporting prototype. **The public demo simulates the people involved.** A completed case shows that the software moved the report through its stages. It provides no evidence of a field inspection or diagnosis.

## Review snapshot

[Guided simulation](https://krishivoice-vercel.vercel.app/simulation) · [Architecture](https://krishivoice-vercel.vercel.app/architecture) · [Sarvam directory](https://krishivoice-vercel.vercel.app/sarvam) · [Release audit](evaluation/closure/FINAL_CLOSURE_REPORT.pdf)

| Learn a case | Inspect trust boundaries | Find a product |
|---|---|---|
| ![Step-by-step fictional case](evaluation/closure/learn1440.png) | ![Security and authorization map](evaluation/closure/security1440.png) | ![Product directory](evaluation/closure/directory1440.png) |

Local review build shown above. The security map, filters and optional D1 roster await release approval. Public baseline 78520c5. Candidate checks passed 283 Node and 14 Python tests. [Historical replay](evaluation/closure/FINAL_REGRESSION_REPORT.md) passed 238/240 checks. Two obsolete free-text expectations conflict with restricted approval. [Provider receipts](evaluation/closure/SARVAM_INTEGRATION_VERIFICATION.md) separate real requests from simulated decisions. [Submission checklist](evaluation/closure/SUBMISSION.md) lists outstanding owner confirmations.

## Explore the implementation

Start at [Guided Journey](https://krishivoice-vercel.vercel.app/simulation) in Learn step by step mode. Choose a fictional case and use **Run current step**. Compare the transcript with the source quotes. Select a completed chapter to revisit evidence. Auto play gives ten seconds of reading time per checkpoint by default. Quick technical run removes that delay. No-credit mode skips provider calls. Only live mode with consent spends shared credits.

[Architecture maps](https://krishivoice-vercel.vercel.app/architecture) show the system, case lifecycle, offline queue and provider flow. [Sarvam AI Integration Explorer](https://krishivoice-vercel.vercel.app/sarvam) displays saved examples from eleven paths without running inference. See the [walkthrough, screenshots and local evidence](evaluation/EXPLORERS.md) and [directory API](API.md#integration-directory).

## Try a case

1. Select [Run no-credit demo](https://krishivoice-vercel.vercel.app/workflow-runner?demo=1). Stay online. No sign-in, key or provider credits are required.
2. Compare the original observation with the confirmed report. Follow the simulated decisions through acknowledgement and closure.
3. Download the report before resetting. A fresh demo preserves earlier cases in up to four private slots. After that, explicitly reset a saved run or wait for expiry.

| Goal | Where to start | What runs |
|---|---|---|
| Inspect a previous case | [Showcase](https://krishivoice-vercel.vercel.app/showcase) | Eleven saved transcripts, messages and provider receipts. No new processing. |
| Generate fresh farmer audio | [Workflow Lab](https://krishivoice-vercel.vercel.app/workflow-runner) → Live API demonstration | Real provider calls against the shared allowance. Simulated decisions. |
| Try a new observation | [Live Sandbox](https://krishivoice-vercel.vercel.app/desk.html?live) | Consented input and manual role switching within an isolated session. Use fictional, non-sensitive observations. |
| Practise offline | [Desk rehearsal](https://krishivoice-vercel.vercel.app/desk.html?rehearse) | Load once online. The synthetic rehearsal and saved drafts can work offline. |
| Work as provisioned staff | [Workspace](https://krishivoice-vercel.vercel.app/workspace) | Server-authorized pilot roles. Selecting a role grants no access. |

| Hindi · desktop | Telugu · mobile |
|---|---|
| ![Resolved Hindi synthetic case with the 25-stage timeline](evaluation/phase8-1440.jpg) | <img src="evaluation/phase8-390.jpg" width="215" alt="Telugu simulator controls and stakeholder timeline"> |

[Public browser captures](evaluation/PHASE8.md) from release `a79d5fe`. The interface supports English, हिन्दी and తెలుగు. Choose the report language separately. Technical evidence may remain in English.

## How a case moves

**Field worker** confirms the original evidence → **supervisor** assigns an inspection → **expert** reviews and approves a specific message → **farmer** acknowledges or requests follow-up → **supervisor** resolves the case.

The original transcript stays separate from corrections. Extraction must quote the source. Missing information can trigger clarification. The farmer hears an approved message or a bounded receipt. Reference translations remain available for review. The system must never diagnose disease or prescribe pesticides.

## Architecture

```mermaid
flowchart LR
  B[Browser] <--> I[(IndexedDB drafts)]
  B -->|Manual desk| P[Vercel proxy]
  B -->|Guided and 25-stage runs| C[Vercel coordinator]
  P --> W[Cloudflare Worker]
  C --> W
  W <--> D[(D1 cases, events, quotas and checkpoints)]
  W -->|Authorized requests| S[Sarvam APIs]
  S -->|Results and receipts| W
```

On a trusted device, enable automatic delivery for a saved draft. Consent lasts one hour. The service worker checks the workspace and case ID before upload. If Android defers delivery, reopen the desk. If a receipt is missing, check the case list before retrying. [Background delivery test](evaluation/background-public.json)

The Worker checks access and reserves estimated spend before provider calls. The coordinator restores revisioned checkpoints. A stale reset must fail without deleting the active case. [Architecture page](https://krishivoice-vercel.vercel.app/architecture) · [Design notes](ARCHITECTURE.md) · [Recovery evidence](evaluation/phase9-public.json)

## Sarvam AI integrations

| Product | Function | Execution evidence |
|---|---|---|
| Saaras v4 | Transcribe audio | [Live synthetic recording](evaluation/phase8-public.json) |
| Sarvam 105B | Propose source-quoted fields | [Raw extraction results](evaluation/extract-rerun.json) |
| Mayura v1 | Translate for review | [Reference and uncertainty warning](evaluation/phase8-public.json) |
| Bulbul v3 | Speak the approved original | [Eleven saved runs](evaluation/case-audio.json) |
| Prism | Optional desk triage | [Advisory review](evaluation/PHASE7.md) |
| Dictate | Optional inspection notes | [Draft review](evidence/dictation.png) |
| Document AI | Optional inspection page reading | [Recorded parse](docs-archive/DOCUMENT_AI_EVALUATION.md) |
| Token Factory | Operator comparison | [Two saved calls](evaluation/compare.json) |
| Voice Agents | Samvaad simulator | [Hindi intake and persisted draft](evaluation/samvaad-v4.md) |
| Content Studio | Operator dubbing job | [Approved exports](evaluation/dubbing.json) |
| Cowork | Manual export and review | [Historical digest](evaluation/cowork.md) |

The last four require separate tooling or operator access. [Integration details](SARVAM_INTEGRATIONS.md)

## Listen to the evidence

[Telugu recording](https://krishivoice-vercel.vercel.app/lab.html#te-IN) · [Hindi update](https://krishivoice-vercel.vercel.app/lab.html#hi-IN) · [Intelligence Lab](https://krishivoice-vercel.vercel.app/lab.html)

## Evaluation

| Measurement | Result | Interpretation |
|---|---|---|
| [105B extraction](EVALUATION.md) | 33/38 raw matches, 38/38 after correction | The parser was tuned on these examples. Five raw responses missed expectations. |
| [Synthetic speech](evaluation/case-audio.json) | 11 resolved cases, 44 HTTP 200 responses | Audio hashes matched after reload. Playback checks do not measure pronunciation. |
| [Telugu case](evaluation/phase8-public.json) | 20.013 s total, 8.53 s audio, ₹0.737 reserved | One run with simulated approvals. Reservations can differ from billed costs. |
| [Recovery](evaluation/phase9-public.json) | 390 and 1440 px | Invalid reset returned 409. Both cases survived reload and cleared after valid resets. |
| [Public baseline](https://github.com/balapraharsha/krishivoice/tree/fdc2c74) | 248 Node and 14 Python tests passed locally | Browser regression suites use mock providers. |

[Evaluation page](https://krishivoice-vercel.vercel.app/evaluation) · [Human speech protocol](evaluation/HUMAN_SPEECH.md) · [Known limits](https://krishivoice-vercel.vercel.app/known-limits)

## Run locally

Use Git and Node 24. The local server runs the Vercel handlers and Worker with in-memory SQLite and mocked Sarvam responses. No account, provider key or package installation is needed for this path.

```sh
git clone https://github.com/balapraharsha/krishivoice
cd krishivoice
node scripts/local-stack.mjs
```

Open the printed loopback URL. Check for the yellow local-test banner, then choose Run no-credit demo. Stop with Ctrl+C. The disposable database disappears when the process stops. Browser drafts can remain on the device.

### Tests

Run from the repository root. Python 3.11 runs the reference tests. Use the activation command for your shell.

```sh
node --test worker.test.mjs evaluation/*.test.mjs
python -m venv .venv
# PowerShell
.venv\Scripts\Activate.ps1
# Alternatively, on Linux or macOS
# . .venv/bin/activate
python -m pip install -r requirements.txt
python -B -m unittest -q
```

For Edge on Windows, use PowerShell. The first two scripts run locally. The last reads the public transparency pages without starting provider jobs.

```powershell
npm.cmd install --prefix ../kv-browser --no-save playwright-core@1.55.0
$env:KV_BROWSER_DIR = (Resolve-Path ../kv-browser).Path
node evaluation/stack-browser.mjs
node evaluation/language-browser.mjs
node scripts/check-pages.mjs
```

See [CI](.github/workflows/regression.yml) for Linux Chromium installation and the guided and typed browser suites. [Clean setup verification](evaluation/PHASE11.md) · [Public page checks](evaluation/phase10-public.json) · [Mobile and desktop captures](evidence/phase10)

## Repository map

| Path | Responsibility |
|---|---|
| `docs/` | Static interface, service worker, language resources and archive |
| `vercel/api/` | Same-origin desk proxy and workflow coordinator |
| `worker.mjs`, `backend/`, `domain.mjs` | Access checks, provider clients, persistence and evidence rules |
| `migrations/` | Ordered D1 schema changes |
| `scripts/` | Local server, staging, release and smoke checks |
| `evaluation/`, `audit/`, `evidence/` | Regression suites, scoring, execution records and screenshots |
| `field.py` | Earlier FastAPI reference retained for comparison |

## API and deployment

Start with [health](https://krishivoice-vercel.vercel.app/api/health) for the version, database readiness, provider configuration flag and remaining allowance in thousandths of a rupee. `GET /api/list` opens a desk session. `POST /api/{role}` submits a case action. The runner uses `/api/workflow?op=config` for availability and `op=status` with the run ID for recovery. See [API contracts](API.md) and [Workflow Lab](WORKFLOW_RUNNER.md) for session, consent and request requirements.

The production release targets the configured KrishiVoice projects. Forks must change project targets and smoke-test URLs before deploying.

1. Configure GitHub Actions secrets for Cloudflare (`CLOUDFLARE_ACCOUNT_ID`, `CLOUDFLARE_API_TOKEN`), Vercel (`VERCEL_TOKEN`, `VERCEL_ORG_ID`, `VERCEL_PROJECT_ID`) and server access (`SARVAM_API_KEY`, `KV_STAFF`, `KV_PROXY_SECRET`, `KV_RUNNER_SECRET`). Keep secrets out of the frontend and Git history.
2. Set repository variables `KV_DAILY_MILLI` and `KV_HARD_MILLI` to authorized limits in thousandths of a rupee. Missing values default to zero. Keep paid billing disabled.
3. Follow the [deployment guide](DEPLOYMENT.md). A push or manual workflow dispatch on `main` releases after regression succeeds. Verify the separate release job, public health SHA and frontend checks. A Worker update can precede the frontend rollout.

## Responsible use and limitations

Do not submit names, phone numbers or precise farm locations. Use consented recordings only. Public sessions and generated audio have a 24-hour expiry policy. Reset the session and remove local drafts separately. Provider retention is outside the application's control.

There is no agronomist validation, native-speaker accuracy study or verified field outcome. Synthetic voice tests cannot establish real-world performance. Pilot farmer access requires manual case allowlisting. Farmer delivery currently stays in the application. [Security and reporting](SECURITY.md) · [Limitations](LIMITATIONS.md)

## Safety evidence

The desk accepts eight fixed templates in eleven languages. Every translation awaits native review. The [single blind run](evaluation/blind-approval-results.json) exposed missed hazards in the legacy word screen. It caught 2/20 unsafe messages and rejected 5/20 safe ones. The server refused all 40 free-text attempts by design. This measures access control, not language comprehension. No consenting human clips were available for the [speech study](evaluation/HUMAN_SPEECH.md).

## Team Codorithm

Bala Praharsha Mannepalli and Rakesh Sankar Pydi.

[Contributing](CONTRIBUTING.md) · [MIT license](LICENSE) · [Release history](CHANGELOG.md)
