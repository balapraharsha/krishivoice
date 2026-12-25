# KrishiVoice
From Field Voice to Field Action.

[Open the live judge sandbox](https://krishivoice-field.balapraharshabsamrsr.chatgpt.site/) · [Verification results](EVALUATION.md) · [Safety limits](SECURITY.md)

**Building · 25 December 2026** — 17 automated tests passed. Telugu and Hindi were tested with synthetic speech through real Sarvam endpoints. A deployed Hindi case survived offline capture, browser restart, retry, expert review, playback, acknowledgement and redeployment. No API key is required from visitors.

[Try the separate browser-only rehearsal](https://balapraharsha.github.io/krishivoice/)

Agricultural extension staff need a reliable way to follow a reported observation through field review. The prototype tracks what the worker heard, what an expert checked and whether the farmer acknowledged the response. It makes no diagnosis.

## Judge walkthrough
Use the live link above. Choose Telugu or Hindi. Record a short invented observation such as “धान की पत्तियाँ पीली हैं” or “వరి ఆకులు పసుపుగా ఉన్నాయి”. Stop, then sync the saved draft. If extraction fails, retry the same draft. Compare the transcript with the proposed fields. The shared free allowance is small. When unavailable, choose **Try synthetic case** to exercise the workflow without speech. Correct a field and confirm. Switch to Supervisor and assign. As Expert, enter a note, select a decision, then enter and approve an update. As Farmer, acknowledge it. As Supervisor, resolve. Reopen from the farmer view.

The static rehearsal stores synthetic cases in this browser. Microphone drafts stay in IndexedDB. Cloud speech is deliberately disabled on GitHub Pages. Use invented details only. Reset clears the rehearsal and drafts.

![Resolved case and review history](evidence/timeline.png)

[Worker screen](evidence/live-mobile.png) · [Approved Hindi audio](evidence/farmer.png) · [Recording script](DAY_1_SUBMISSION.md)

## Hosted architecture
The mobile web client caches its shell and stores WAV drafts in IndexedDB. A Cloudflare Worker on Sites uses D1 for expiring sessions, cases, approval history, cost reservations and cached speech. [Saaras v4](https://docs.sarvam.ai/api-reference/speech-to-text/transcribe) transcribes, [Sarvam 105B](https://docs.sarvam.ai/api-reference/chat/chat-completions-v2) proposes exact evidence spans and [Bulbul v3](https://docs.sarvam.ai/api-reference/text-to-speech/convert) reads confirmed facts or approved messages. Decisions are human-entered. This is a role-switching sandbox for invented reports only.

Run `node worker.test.mjs` on Node 24 for four local Worker checks. Run `node build.mjs` to bundle the web shell. The Worker needs a DB binding for D1 and a server-side SARVAM_API_KEY secret. The Python suite below has 13 tests. The geographic grouping algorithm is tested separately and has no live map.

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
