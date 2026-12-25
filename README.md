# KrishiVoice
From Field Voice to Field Action.

[Try the synthetic case rehearsal](https://balapraharsha.github.io/krishivoice/)

Agricultural extension staff need a reliable way to follow a reported observation through field review. The prototype tracks what the worker heard, what an expert checked and whether the farmer acknowledged the response. It makes no diagnosis.

## Judge walkthrough
Choose Telugu or Hindi and start a synthetic case. Correct a field and confirm. Switch to Supervisor and assign. As Expert, enter a note, select a decision, then enter and approve an update. As Farmer, acknowledge it. As Supervisor, resolve. Reopen from the farmer view.

The static rehearsal stores synthetic cases in this browser. Microphone drafts stay in IndexedDB. Cloud speech is deliberately disabled on GitHub Pages. Use invented details only. Reset clears the rehearsal and drafts.

## Server development
Use Python 3.11. Run these commands from the repository root.

```sh
python -m pip install -r requirements.txt
python -B -m unittest -v
python -m uvicorn field:app --host 127.0.0.1 --port 8174
```

Open http://127.0.0.1:8174/ locally. For authorized integration tests supply SARVAM_API_KEY on the server through an ignored .env and append --env-file .env. Requests may consume credits. The local FastAPI server uses SQLite, a private demo cookie and switchable roles. It is unsuitable for production data. Do not expose it publicly.

## Provenance
An earlier React and FastAPI prototype already contained recording screens, field reports and pest analytics. This repository imports selected new work from private revisions 0967e23, 2f81f1a and 8f531ba after baseline a989428. These are sanitized imports, not additional days of work. Historical data, legacy recommendations, credentials and unrelated files are excluded. The local approval flow, offline outbox, Sarvam adapters, evidence checks and test suite are new work. No validation with farmers is claimed.
