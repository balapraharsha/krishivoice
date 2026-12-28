# KrishiVoice Workflow Lab

[Open the deployed runner](https://krishivoice-vercel.vercel.app/workflow-runner) and click **Run Complete Workflow**. The default Hindi recording is project-authorized synthetic speech. Choose Telugu for a different source and response. No reviewer credentials are required. Use invented, non-sensitive inputs only. No messages leave this private desk.

The live demonstration uses real services and simulated human decisions. It demonstrates a receipt, never a diagnosis, pesticide recommendation, verified visit or real intervention. The no-credit option must be selected explicitly when the original Worker has no credits. The Worker exposes only a coarse online flag, so a run may still stop when the next reservation exceeds the remaining balance.

## Reviewer guide

- Keep the tab open during execution. Expand the timeline to inspect Worker HTTP requests. A single sync operation bundles transcription and extraction. Its elapsed time overlaps both rows.
- In Live API Demonstration, listen to the original clip and generated regional-language receipt. Mayura produces an English review reference. The original Worker speaks the approved source text, so translated speech in a third language is unavailable.
- Upload or record authorized synthetic examples only. Choose 0.1–30 seconds, at most 4 MB before conversion to 16 kHz mono PCM. A mixed or incomplete report pauses for exact crop and symptom quotes. Reset and correct the observation if either is missing from the source.
- Synthetic Demo uses the original sample or typed guided intake in the format crop | symptoms. Database and state transitions still execute. Live typed 105B intake needs the unpublished Worker upgrade.
- Manual live stops at the first human checkpoint. Staff identities are unavailable on the original public judge Worker. Use the [existing desk](https://krishivoice-vercel.vercel.app/desk.html) for manual role rehearsal. The runner never promotes a public visitor to an authenticated expert.
- Download JSON or text after resolution. The private link requires the same browser cookie and expires within 23 hours. Each browser session owns one run. Reset and Run again delete the prior case. Download first.

## Architecture and API

The [Vercel function](vercel/api/workflow.mjs) calls the original Worker only. No new Worker, D1 migration, separate case engine or provider key was added. Worker session, case, history, transcript staging, quota, lock and voice tables retain their original semantics. The existing case ID doubles as the run ID. The API verifies a resolved case by reading it back through the supervisor view and verifies audio through a cache hit and matching digest. There is no direct D1 administration access.

The route is `/api/workflow?op=OP&id=UUID`. Omit id for config and run. Start with GET config to receive an HttpOnly, Secure, SameSite=Strict cookie. POST requests require same origin, application/json and X-Field 1.

| Method | Operation | Contract |
| --- | --- | --- |
| GET | config | Workspace initialization, active run and coarse provider availability |
| POST | run | UUID key, mode live/synthetic/manual, lang hi-IN/te-IN, kind demo/upload/microphone/text, consent true, optional mixed, base64 PCM WAV audio or synthetic text |
| POST | step | Submit current step number. At step 5 repeat original input for digest verification. Advance one bounded group of operations |
| GET | status, events | Private checkpoint and current Worker view |
| POST | input | Exact crop and symptoms quotes at an input pause |
| POST | retry | Up to two user retries per stage after 2 and 4 seconds |
| POST | cancel | Stop subsequent work. Does not reverse a completed upstream operation |
| GET | report | Resolved case and execution evidence |
| POST | audio | Read and verify the case audio cache after completion |
| POST | reset | End Worker session, erase cases and clear checkpoint |

Polling advances through POST step. GET does not trigger paid work. The client reopens status after reload. Custom input must be resubmitted if interrupted before sync. The encrypted checkpoint contains the upstream session, step, timings, retry history and hashes. It is limited to a single browser cookie. D1 stores case events and generated audio, not every orchestration event. There is no background queue, distributed runner lease, globally atomic cancellation or cross-device recovery. Stale cookie replay and concurrent Vercel instances remain limitations. Worker state transitions, case IDs, audio binding, per-case locks and optimistic revisions provide additional protection.

## Before and after

| Area | Original | Current |
| --- | --- | --- |
| One-click route | Absent | Deployed with 25 timeline rows and explicit execution types |
| Case workflow | Manual role switching | Existing transitions invoked on the server, simulated actors |
| Audio path | Worker sync and speech | Verified fresh speech, playback, cache readback and digest |
| Review checkpoints | Judge role simulation | Manual path pauses and cannot authorize staff |
| Recovery | Worker case history | Encrypted checkpoint plus original Worker readbacks |
| Provider telemetry | Opaque upstream | Worker HTTP timings and partial cost estimate. Raw provider metrics still unavailable |
| Product coverage | 11 historical paths | Four active live products. Document AI, Prism, Dictate, Token Factory, Voice Agents, Content Studio and Cowork remain optional and skipped |
| Custom and mixed input | Voice desk | Microphone, upload and clarification. Native English and natural code switching remain unverified on the runner |

## Public verification

[Sanitized execution reports](evaluation/workflow-public.json) record the original Worker responses and timeline. All live speech inputs are synthetic. Private Edge checks exercised navigation, the default control, download of both files, fresh audio playback, reload and access denial in another session. The first public trial exposed Cloudflare refreshing its own cookie. The handler now checks only the application cookie for session replacement.

| Execution | Duration | Worker sync / translate / first voice | Cost estimate excluding 105B |
| --- | ---: | --- | ---: |
| Hindi 4c11f18e-c46c-db8c-896c-171de14171e1 | 15.771 s | 2614 / 2860 / 1483 ms | ₹0.0813 |
| Telugu bbcf1bb7-a4a2-daea-97a8-deecc3b879f6 | 15.143 s | 3344 / 1474 / 1566 ms | ₹0.0963 |
| Synthetic 5f23cbad-d891-9a6d-cb45-66c8797bffba | 8.689 s | skipped | ₹0 |
| Hindi 35c4ac74-c344-792c-1340-e7224c9be771 | 15.212 s | 2656 / 1432 / 2264 ms | ₹0.0813 |

The last two runs used deployment dpl_HBftAwmc3sPpmk8f4rvnS8qpaUrM, including priority and retry reporting. The earlier pair used dpl_HbyuSKcQSNfZSBr4HxdSbkohy7Fg. Both Hindi audio digests differ. The final case played for about 1.024 seconds. All listed Worker calls returned HTTP 200. Provider status codes and tokens are not forwarded by this Worker. Estimates use rounded input seconds at ₹0.49/minute, translation at ₹2/1,000 characters and Bulbul at ₹3/1,000 characters ([rates](https://docs.sarvam.ai/api/getting-started/pricing)). These are not billing ledger totals. The original shared ₹4.60 reservation counter remains unchanged under the approved ₹5 ceiling. No new allocation was added. Public sessions can still compete for limited credits.

## Tests and deployment

Use Node 24. Run `node --test worker.test.mjs evaluation/*.test.mjs`, `python -B -m unittest test_field -q`, `node build.mjs` and `node --check dist/server/index.js`. The new suite uses the local Worker, SQLite and mocked provider responses. The two audit/journey.mjs runs with and without --live-mode cover manual desk behavior. For public verification install playwright-core in the sibling kv-browser-test directory and use installed Edge. Run `node audit/runner.mjs syn` without provider credits. Live checks require a separate confirmed budget and KV_AUTHORIZED_RUN=yes before hi or te.

Stage docs/ as public/, vercel/api/ as api/ and vercel/vercel.json at the root of the existing Vercel project. Keep public/policy.js available for the runner's shared priority function. Set KV_RUNNER_SECRET through the production secret manager with at least 32 random bytes. Rotating it invalidates checkpoints. The original Worker retains SARVAM_API_KEY and its quota controls. No Sites deployment was performed. The original project's management API still returned 404.
