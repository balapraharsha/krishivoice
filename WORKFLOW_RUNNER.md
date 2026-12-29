# KrishiVoice Workflow Lab

[Open the deployed runner](https://krishivoice-vercel.vercel.app/workflow-runner) and click **Run Complete Workflow**. The default Hindi recording is project-authorized synthetic speech. Choose Telugu for a different source and response. No reviewer credentials are required. Use invented, non-sensitive observations only. Audio is processed by Sarvam. The receipt stays in the private demonstration desk.

The live demonstration uses real services and simulated human decisions. It demonstrates a receipt, never a diagnosis, pesticide recommendation, verified visit or real intervention. The no-credit option must be selected explicitly when the original Worker has no credits. Admission checks the whole estimated run. Concurrent sessions may spend the shared allowance after admission.

## Public Workflow Lab

Use **Run no-credit demo** for a synthetic case. The six phase groups retain the original 25 stages. The technical report preserves Skipped for an unnecessary step. Rate-limited runs block subsequent steps and permit a retry only with a known deadline and remaining attempts. For a hard ceiling, choose the explicit synthetic path or reset. Reset deletes the current private case after confirmation. The public deployment must pass the [cutover checks](DEPLOYMENT.md) before relying on the new controls.

## Reviewer guide

[Animated Project Demo](https://www.youtube.com/watch?v=fQz3A6SrvB0) · [Official Pitch Deck](https://www.youtube.com/watch?v=tuuCFAgI_Vs)

The animation illustrates the workflow. Use the runner to inspect an actual case and its execution receipts.

- Keep the tab open during execution. Expand the timeline to inspect Worker HTTP requests. A single sync operation bundles transcription and extraction. Its elapsed time overlaps both rows.
- In Live API Demonstration, listen to the original clip and generated regional-language receipt. Mayura produces an English review reference or Hindi for English input. The original Worker speaks the approved source text, so translated speech in a third language is unavailable.
- Record your own voice or upload authorized audio after reading the consent statement. Choose Mixed speech for code switching or language detection for English input. The deployed desk supports ten Indian languages and English. Verify the transcription before relying on it. Choose 0.1–30 seconds, at most 4 MB before conversion to 16 kHz mono PCM. A mixed or incomplete report pauses for exact crop and symptom quotes. Reset and correct the observation if either is missing from the source.
- Synthetic Demo uses the original sample or typed guided intake in the format crop | symptoms. Database and state transitions still execute. For live typed extraction, select Live API demonstration and enter a complete observation.
- Manual live stops at the first human checkpoint. Staff identities are unavailable on the original public judge Worker. Use the [existing desk](https://krishivoice-vercel.vercel.app/desk.html) for manual role rehearsal. The runner never promotes a public visitor to an authenticated expert.
- Download JSON or text after resolution. The private link requires the same browser cookie and expires within 23 hours. Each browser session owns one run. Reset and Run again delete the prior case. Download first.

## Architecture and API

The [Vercel function](vercel/api/workflow.mjs) calls the original Worker only. No new Worker, separate case engine or provider key was added. The proposed additive checkpoint table has not been deployed. Worker session, case, history, transcript staging, quota, lock and voice tables retain their original semantics. The existing case ID doubles as the run ID. The API verifies a resolved case by reading it back through the supervisor view and verifies audio through a cache hit and matching digest. There is no direct D1 administration access.

The route is `/api/workflow?op=OP&id=UUID`. Omit id for config and run. Start with GET config to receive an HttpOnly, Secure, SameSite=Strict cookie. POST requests require same origin, application/json and X-Field 1.

| Method | Operation | Contract |
| --- | --- | --- |
| GET | config | Workspace initialization, active run and coarse provider availability |
| POST | run | UUID key, mode live/synthetic/manual, lang hi-IN/te-IN, kind demo/upload/microphone/text, consent true, permission non-sensitive-v1 for custom live inputs, optional mixed or english detection, base64 PCM WAV audio or text |
| POST | step | Submit current step number. At step 5 repeat original input for digest verification. Advance one bounded group of operations |
| GET | status, events | Private checkpoint and current Worker view |
| POST | input | Exact crop and symptoms quotes at an input pause |
| POST | retry | Up to two user retries per stage after 2 and 4 seconds |
| POST | cancel | Stop subsequent work. Does not reverse a completed upstream operation |
| GET | report | Resolved case and execution evidence |
| POST | audio | Read and verify the case audio cache after completion |
| POST | reset | End Worker session, erase cases and clear checkpoint |

Polling advances through POST step. GET does not trigger paid work. The client reopens status after reload. Custom input must be resubmitted if interrupted before sync. The encrypted checkpoint contains the upstream session, step, timings, retry history and hashes. It is limited to a single browser cookie. D1 stores case events and generated audio, not every orchestration event. There is no background queue, distributed runner lease, globally atomic cancellation or cross-device recovery. Stale cookie replay and concurrent Vercel instances remain limitations. Worker state transitions, case IDs, audio binding, per-case locks and optimistic revisions provide additional protection.

[Owned Worker verification](evaluation/OWNED_WORKER.md) · [Deployment](DEPLOYMENT.md) · [Limitations](LIMITATIONS.md)

## Guided Journey

Open **Try Guided Journey** from the home page or visit [the simulator](https://krishivoice-vercel.vercel.app/simulation). Workflow Lab remains at `/workflow-runner`. A browser session holds one runner workspace. Finish or explicitly reset an existing run before changing modes.

1. Start with **No-credit demo**. Play the rice journey, pause at the evidence, then step through assignment, simulated approval, acknowledgement and resolution. A checkpoint may contain several atomic events. Pace changes the wait between requests. Pause allows an in-flight request to finish.
2. Try the seven additional English text scenarios. The missing crop, nearby observations and fictional soil sheet require a supported choice. The soil sheet is an authored example without laboratory results or OCR. Offline capture stores the fictional draft locally and simulates interruption. Actual recording and offline sync use the desk.
3. Choose **Historical evidence** to inspect four archived operations for each of eleven report languages. No fresh audio is generated. **Replay saved steps** reuses frames from the current page. Reload retrieves the latest checkpoint and does not recreate previous screen snapshots.
4. **Live API demo** requires consent, a connection and shared allowance. It uses synthetic regional speech with simulated decisions. Use the player for the approved original in the report language. Reference translations may change meaning and are withheld from the farmer view. English audio uploads use Workflow Lab.
5. **Manual live** links to the separate sandbox and staff sign-in. Demonstration roles are simulated. The evidence panel is for reviewers and is not a farmer access boundary.

### Verification scope

[Phase 3 public Edge evidence](evaluation/phase3-public.json) covers four no-credit runs and a live Hindi synthetic recording with a resolved case, report and matching audio after reload. The translation triggered identifier and uncertainty warnings. The allowance decreased by ₹0.730, a reservation rather than a billing statement.

The guided candidate is tested by `evaluation/guided-browser.mjs` against the local coordinator, Worker and SQLite with mocked Sarvam endpoints. This covers desktop and mobile viewports, gates, pause, cancel, offline draft reload, archived playback and repeat without extra provider calls. [Phase 4 public Edge results](evaluation/phase4-public.json) at 470515f include a 390 px no-credit run and a 1440 px live Telugu run. Both reached resolution, replayed without further reservations and reloaded the same run ID. The live case used synthetic speech, four successful provider operations and ₹0.230 in reservations. Muted playback ended after 1.365 seconds. This check does not establish pronunciation or case-specific content. One earlier startup timed out before Play and another test process stalled. Neither started a live case.

The workspace candidate refreshes the allowance from the coordinator, distinguishes generic acknowledgements from observation readbacks and provides a slow-connection message. These changes still need a public check. The staff entry screen does not provision keys. Authenticated field validation, real farmer delivery and human language review remain separate from this simulation.

## Real-input checks

At f2e746b, open [Workspace](https://krishivoice-vercel.vercel.app/workspace) and choose **Live Sandbox**. Read the consent and retention notice. Use non-sensitive observations only. Select the report language before typing or recording. Review the source and correct missing details before confirmation. In this sandbox the same visitor switches roles. In the staff pilot the server checks the assigned identity.

[Public evidence](evaluation/phase5-public.json) records the following separate runs.

* Typed English millet observation. The source was preserved. 105B, Mayura and Bulbul returned HTTP 200. Translation remained a reference. The approved English original played for 2.645 seconds and the case was resolved after acknowledgement. The shared allowance decreased by ₹0.430.
* Previously generated English millet speech. The draft ID survived an offline reload. Automatic delivery after reconnect produced a matching received case and two HTTP 200 receipts. The page request observer did not count background requests. The outbox emptied and the allowance decreased by ₹0.162.

The deployed phase 6 release adds focused clarification prompts, staff incident confirmation, reviewed translation playback for authorized staff cases and direct deployment checks for both entry routes. Text entered offline stays in the open form only. Audio drafts use IndexedDB. The typed browser regression runs against local mocks by default. The virtual microphone regression uses synthetic input. Neither is human-speech evidence.

The [Phase 6 public check](evaluation/phase6-public.json) used an Edge virtual microphone with synthetic audio. One offline recording survived reload and synchronized after reconnect. A separate typed report passed missing-field checks, Prism review, assignment, simulated approval, reference translation, original audio playback, acknowledgement, resolution and reload. The document-linked case tested a fictional soil sheet. The additional Phase 7 validation rules are [candidate changes](SARVAM_INTEGRATIONS.md#what-changed-on-the-candidate).
