# KrishiVoice

From Field Voice to Field Action.

[Workflow Lab](https://krishivoice-vercel.vercel.app/workflow-runner) · [Field desk](https://krishivoice-vercel.vercel.app/desk.html?live) · [Offline rehearsal](https://krishivoice-vercel.vercel.app/desk.html?rehearse) · [Verified release evidence](evaluation/OWNED_WORKER.md)

Choose **Run no-credit demo** for an invented case. For real processing, select Live API demonstration and use the supplied Hindi or Telugu example, or choose Typed observation and enter an invented report. Reviewers need no keys. Exclude personal details and precise locations. Use Reset to remove the private case.

## Field use on Android

Open the field desk in Chrome while connected. Choose తెలుగు, हिन्दी or English for the interface. Set the recording language separately. The original evidence stays in its source language. Use Chrome’s Install app or Add to Home screen option when available. Open the desk once online before going offline.

Save a recording as a local draft. Enable automatic delivery only on a trusted device. Consent lasts one hour per selected recording. If Android defers background work, reopen the same desk and check the draft status. After an uncertain upload, check the case list before manually retrying.

[Public background delivery receipts](evaluation/background-public.json) came from one synthetic Hindi recording sent through the live desk with the tab closed. The two successful calls reserved ₹0.132 combined. These amounts are estimates. [Android 14 emulator test](https://github.com/balapraharsha/krishivoice/actions/runs/52374907626) covered three interface languages and offline rehearsal.

## Setup

Use Node 24 and Python 3.11. Install requirements.txt in a virtual environment. From a clean checkout run the following checks.

```sh
python -B -m unittest -q
node --test worker.test.mjs evaluation/*.test.mjs
node build.mjs
node scripts/stage.mjs
```

[Deployment and smoke tests](DEPLOYMENT.md) cover the required repository secrets, daily and cumulative reservations, D1 migrations and Actions-only release command. Use [health](https://krishivoice-vercel.vercel.app/api/health) to identify the running backend. The FastAPI implementation is retained for reference.

## Architecture

The offline desk keeps recordings in IndexedDB. Vercel serves static files and forwards same-origin requests to an authenticated Cloudflare Worker. The Worker validates evidence, enforces role transitions, stores cases and checkpoints in D1 and calls Sarvam. The original transcript stays separate from corrections. Approved messages are versioned. Reference translations do not authorize new advice.

## Limitations

The role links open a [private access-key pilot](DEPLOYMENT.md#role-pilot). The public Workflow Lab and Live Sandbox are demonstrations. Role changes simulate people. No agricultural expert, diagnosis, pesticide advice, real notification or field visit is provided. The [public tests](evaluation/OWNED_WORKER.md) used synthetic speech and typed text. Shared limits can stop a run. Reservations are estimates. The original Sites database was not imported.

[Reviewer guide](WORKFLOW_RUNNER.md) · [Security](SECURITY.md) · [Evaluation](EVALUATION.md) · [Historical release notes](docs-archive/README.md)
