![KrishiVoice · From Field Voice to Field Action.](hackathon/cover.svg)

# KrishiVoice

[![Regression](https://github.com/balapraharsha/krishivoice/actions/workflows/regression.yml/badge.svg?branch=main)](https://github.com/balapraharsha/krishivoice/actions/workflows/regression.yml) [![License MIT](https://img.shields.io/badge/license-MIT-18523e)](LICENSE) [![Live App](https://img.shields.io/badge/Live_App-123f32)](https://krishivoice-vercel.vercel.app/) [![Guided Demo](https://img.shields.io/badge/Guided_Demo-386738)](https://krishivoice-vercel.vercel.app/simulation) [![GitHub](https://img.shields.io/badge/GitHub-123f32)](https://github.com/balapraharsha/krishivoice) [![Architecture](https://img.shields.io/badge/Architecture-386738)](ARCHITECTURE.md) [![Team Codorithm](https://img.shields.io/badge/Team_Codorithm-f3c669)](#meet-team-codorithm)

**A field worker can record a crop observation offline. A farmer can hear an approved receipt of their report in their own language.** KrishiVoice keeps the original words, review decisions and acknowledgement together in one case.

## Watch KrishiVoice in Action

| [![Play the animated KrishiVoice demo](https://i.ytimg.com/vi/fQz3A6SrvB0/mqdefault.jpg)](https://www.youtube.com/watch?v=fQz3A6SrvB0) | [![Watch Team Codorithm present KrishiVoice](https://i.ytimg.com/vi/tuuCFAgI_Vs/mqdefault.jpg)](https://www.youtube.com/watch?v=tuuCFAgI_Vs) |
| --- | --- |
| **[Animated Project Demo](https://www.youtube.com/watch?v=fQz3A6SrvB0)** · 2 min 11 sec | **[Official Pitch Deck](https://www.youtube.com/watch?v=tuuCFAgI_Vs)** · 3 min 31 sec |
| Follow a field observation through review and acknowledgement in an animated illustration. | Hear Team Codorithm explain the agricultural reporting problem and the approach behind KrishiVoice. |

Both videos are presentations. To see the application execute a workflow, start a case below.

**[Run a case without credits](https://krishivoice-vercel.vercel.app/workflow-runner?demo=1)** · [Three-minute review](hackathon/README.md)

The demo uses fictional reports and simulated decisions. The [live sandbox](https://krishivoice-vercel.vercel.app/desk.html?live) sends consented inputs to Sarvam under shared limits. Use invented observations without personal details.

**Origins.** The KrishiVoice name and field reporting idea date to May 2026. The team built this implementation during 25–29 December 2026. [Compare both versions](hackathon/provenance.md) · [Judge brief](hackathon/submission/brief.pdf)

## From a voice note to a closed case

A field worker hears that rice leaves are turning yellow. Connectivity drops, the supervisor reads a different language, and the inspection team needs the exact observation. A chat reply alone leaves nobody responsible for following up. KrishiVoice records who needs to act, what they reviewed and whether the farmer acknowledged the result.

| Person | Action | Evidence retained |
|---|---|---|
| Field worker | Record or type, sync, inspect the transcript and confirm quoted fields | Original transcript, proposed extraction, corrections and uncertainty |
| Supervisor | Ask for missing details or assign an inspection | Assignment, due date and case history |
| Expert | Review the evidence and approve a bounded update | Finding, approval and message version |
| Farmer | Listen, acknowledge or request follow-up | Receipt and outcome for supervisor resolution |

[Inspect all 25 stages](https://krishivoice-vercel.vercel.app/workflow-runner). Translation is a review step. Audio can use the approved original. A proposed translation has no independent authority.

| Guided case | Completed no-credit run |
|---|---|
| ![Guided journey with input and four roles](hackathon/gallery/guided.jpg) | ![Completed runner with stage counters and zero live requests](hackathon/gallery/runner.jpg) |
| **Offline capture** | **Expert review** |
| ![Device outbox after an offline reload](hackathon/gallery/offline-draft.jpg) | ![Expert options on a fictional Hindi case](hackathon/gallery/expert.jpg) |

[Full product gallery](hackathon/gallery/README.md) · [Operational workspace](https://krishivoice-vercel.vercel.app/workspace) · [Offline rehearsal](https://krishivoice-vercel.vercel.app/desk.html?rehearse)

## Architecture

```mermaid
flowchart LR
  F[Worker, supervisor, expert, farmer] --> B[Browser PWA]
  B <--> Q[(IndexedDB outbox)]
  Q -->|Consented retry| B
  B --> V[Vercel proxy and coordinator]
  V --> W[Cloudflare Worker]
  W --> G{Session, role and approval checks}
  G --> D[(D1 cases, events and checkpoints)]
  G --> L[Rate limits and spend reservation]
  L --> S[Sarvam APIs]
  S -->|Results and receipts| W
```

[Explore five interactive maps](https://krishivoice-vercel.vercel.app/architecture) · [Data model and trade-offs](ARCHITECTURE.md) · [API reference](API.md)

The PWA caches the desk after an online visit. Drafts stay on the device until delivery. Automatic sync needs explicit consent and browser support. Reopen the desk if background work is deferred. Shared role switching is a simulation. Provisioned staff use server-side authorization.

## Sarvam AI

**Seven native request paths and four operator workflows.** The [product explorer](https://krishivoice-vercel.vercel.app/sarvam) serves saved examples without running inference. The links below are historical execution records. The guided walkthrough used no inference. A [separate live audit](evaluation/targeted/README.md) exercised four endpoints in three languages with synthetic audio.

| Product and path | Input → output | Evidence and boundary |
|---|---|---|
| [Saaras v4](backend/routes.mjs) · native intake | Recording → transcript | [Synthetic speech](evaluation/public-languages.json) · human accuracy pending |
| [Sarvam 105B](domain.mjs) · native extraction | Transcript → quoted observations | [Raw responses](evaluation/extract-rerun.json) · worker confirms |
| [Mayura / Translate](backend/routes.mjs) · native translation | Approved text → review copy | [Translation run](evaluation/phase8-public.json) · native review pending |
| [Bulbul v3](backend/routes.mjs) · native delivery | Approved message → audio | [Playback](evaluation/case-audio.json) · pronunciation ungraded |
| [Document AI](backend/routes.mjs) · optional desk | Page → OCR and soil fields | [Fictional sheet](evaluation/closure/gap-soil.json) · check values |
| [Prism](backend/routes.mjs) · optional triage | Evidence → route scores | [Routing](evaluation/closure/gap-soil.json) · advisory |
| [Dictate](backend/routes.mjs) · optional inspection | Audio → editable note | [Hindi draft](evaluation/closure/gap-dictate.json) · reviewer attaches |
| [Token Factory](evaluation/token-replay.mjs) · operator comparison | Report → alternate fields | [Saved comparison](evaluation/compare.json) · outside case decisions |
| [Voice Agents](backend/intake.mjs) · Samvaad simulator | Confirmed dialogue → received case | [Persistence](evaluation/samvaad-persistence.json) · no phone service |
| [Content Studio](evaluation/dubbing.json) · operator job | Instructional media → dub | [Export](evaluation/dubbing.json) · separate approval |
| [Cowork](evaluation/operations.json) · external workspace | Case export → daily brief | [Signed-in run](evaluation/cowork.md) · manual supervisor review |

[Integration details](SARVAM_INTEGRATIONS.md) · [Provider timings and cost boundaries](evaluation/closure/SARVAM_INTEGRATION_VERIFICATION.md)

## Evaluation

| What was measured | Result | Scope |
|---|---|---|
| [Release checks](https://github.com/balapraharsha/krishivoice/actions/runs/52473374801) | 286 Node + 14 Python | Includes mock providers, retry and authorization checks. Earlier baseline was 248 Node tests. |
| [Public build 59b7f86](hackathon/public-checks.json) | Hindi desktop 25.746 s, Telugu mobile 15.810 s | 25 stages each, D1 reload, zero provider receipts. No sampled axe violations or overflow in 30 captures. |
| [Eleven report languages](evaluation/public-languages.json) | 11 resolved cases | Earlier live API calls using synthetic voices. UI localization is narrower. |
| [Extraction](EVALUATION.md) | 33/38 raw matches, 38/38 with corrections | Tuned on this set. Five raw misses. |
| [Safety gate](evaluation/blind-approval-results.json) | 20/20 unsafe free texts denied | All free text denied, including safe examples. Legacy language screen caught only 2/20 unsafe examples. |
| [Historical audit](evaluation/closure/FINAL_REGRESSION_REPORT.md) | 238/240 | Two old expectations require now-restricted arbitrary messages. |
| [Reconnect](evaluation/background-public.json) | Earlier public evidence | Latest [offline check](hackathon/gallery/README.md) stopped before provider upload. |

[Targeted live audit](evaluation/targeted/README.md) · [Evaluation page](https://krishivoice-vercel.vercel.app/evaluation) · [Explore saved cases](https://krishivoice-vercel.vercel.app/showcase) · [Test methodology](EVALUATION.md)

## Run locally

Install Git and Node.js 24. The built-in local stack starts the frontend, Vercel handlers and Worker together. It applies the migrations to disposable SQLite and mocks Sarvam. No key or npm install is needed for this path.

```sh
git clone https://github.com/balapraharsha/krishivoice.git
cd krishivoice
node scripts/local-stack.mjs
```

Open the printed loopback address and select **Run no-credit demo**. Stop with Ctrl+C. Browser drafts may persist after SQLite exits.

### Tests

Use Python 3.11 for the separate FastAPI reference. Run from a clean checkout.

```sh
python -m venv .venv
# Windows PowerShell
.venv\Scripts\Activate.ps1
# Linux or macOS instead
# . .venv/bin/activate
python -m pip install -r requirements.txt
python -B -m unittest -q
node --test worker.test.mjs "evaluation/*.test.mjs" evaluation/targeted/validate.test.mjs
node build.mjs
node scripts/stage.mjs
```

Staging expects a fresh output directory. [Deployment](DEPLOYMENT.md) documents Vercel, Cloudflare D1 and server-side secrets. [.env.example](.env.example) lists names and safe defaults. Local mocks stay mocked even if a key is present. Live processing needs a configured Worker, authorized free balance and nonzero daily and total caps. Never publish credentials or private recordings.

## Responsible use

This is a reporting prototype. It cannot diagnose disease, recommend pesticides or establish that an inspection occurred. Farmer-facing guidance requires human approval. Synthetic tests cannot establish performance with human speech, regional pronunciation, low-end physical devices or real farms. Independent speaker, native-language and agricultural validation remain open. [Limitations](LIMITATIONS.md) · [Security and deletion](SECURITY.md)

## Project resources

[Five-day build journal](hackathon/README.md) · [Pre-existing work](docs-archive/BASELINE.md) · [Repository audit](hackathon/audit.md) · [Contributing](CONTRIBUTING.md) · [MIT license](LICENSE)

Thanks to Sarvam AI, Cloudflare, Vercel, the Node.js and SQLite communities, Playwright, axe-core and the [Python dependencies](requirements.txt). The cover uses the project wordmark and an original field illustration. Public screenshots show synthetic data.

<h2 align="center">Meet Team Codorithm</h2>

<p align="center">Team Codorithm brings together AI engineering and product development to build meaningful, accessible technology for India's agricultural ecosystem. KrishiVoice reflects our commitment to multilingual intelligence, responsible AI and practical innovation.</p>

<div align="center">
<table>
  <tr>
    <td width="430" align="center" valign="top">
      <br>
      <a href="https://github.com/balapraharsha"><img src="https://avatars.githubusercontent.com/u/172935978?s=192&amp;v=4" width="96" height="96" alt="Mannepalli Bala Praharsha on GitHub"></a>
      <h3>Mannepalli Bala Praharsha</h3>
      <p><strong>Team Lead</strong></p>
      <a href="https://github.com/balapraharsha"><img src="hackathon/team/github.svg" width="98" alt="GitHub · Mannepalli Bala Praharsha"></a>
      <a href="https://linkedin.com/in/mannepalli-bala-praharsha"><img src="hackathon/team/linkedin.svg" width="98" alt="LinkedIn · Mannepalli Bala Praharsha"></a>
      <a href="mailto:balapraharsha.m@gmail.com"><img src="hackathon/team/email.svg" width="98" alt="Email · Mannepalli Bala Praharsha"></a>
    </td>
    <td width="430" align="center" valign="top">
      <br>
      <a href="https://github.com/rakeshpydi"><img src="https://avatars.githubusercontent.com/u/234621906?s=192&amp;v=4" width="96" height="96" alt="Rakesh Sankar Pydi on GitHub"></a>
      <h3>Rakesh Sankar Pydi</h3>
      <p><strong>Team Member</strong></p>
      <a href="https://github.com/rakeshpydi"><img src="hackathon/team/github.svg" width="98" alt="GitHub · Rakesh Sankar Pydi"></a>
      <a href="https://linkedin.com/in/rakeshpydi"><img src="hackathon/team/linkedin.svg" width="98" alt="LinkedIn · Rakesh Sankar Pydi"></a>
      <a href="mailto:pydirakesh2006@gmail.com"><img src="hackathon/team/email.svg" width="98" alt="Email · Rakesh Sankar Pydi"></a>
    </td>
  </tr>
</table>
</div>

<p align="center"><strong>Built by Team Codorithm for the Sarvam AI Year-End Hackathon 2026.</strong><br>
<em>From field voices to verified agricultural action.</em></p>

<p align="center">
  <a href="https://krishivoice-vercel.vercel.app/">Live application</a> ·
  <a href="https://krishivoice-vercel.vercel.app/simulation">Guided demonstration</a> ·
  <a href="https://github.com/balapraharsha/krishivoice">GitHub repository</a> ·
  <a href="ARCHITECTURE.md">Technical architecture</a>
</p>

![Voice waveform over sunlit fields](hackathon/team/fields.svg)
