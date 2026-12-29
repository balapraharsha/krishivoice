## Documentation-only pushes

Regression still runs on documentation pushes. A known diff limited to root Markdown, hackathon material, .gitignore and the regression workflow skips release. Missing comparison history defaults to release on main. Manual dispatch still deploys. Compare health to the last deployed application commit, not necessarily the documentation tip.

# Worker cutover and verification

The release workflow in .github/workflows/regression.yml checks Python, Node, saved evaluation scores, the Worker bundle, the tracked frontend assets and a Wrangler dry run. A successful regression job alone says nothing about the public release. Check the separate release job and the application version at https://krishivoice-vercel.vercel.app/api/health.

## Configuration

Use repository secrets CLOUDFLARE_ACCOUNT_ID, CLOUDFLARE_API_TOKEN (account Workers Scripts Edit and D1 Edit), VERCEL_ORG_ID, VERCEL_PROJECT_ID, VERCEL_TOKEN, SARVAM_API_KEY, KV_STAFF (a JSON array of private pilot account digests) and separate random KV_PROXY_SECRET and KV_RUNNER_SECRET values. Enable workers.dev on the target account. Use repository variables KV_DAILY_MILLI and KV_HARD_MILLI in thousandths of a rupee. Omitted values disable new reservations. Keep paid billing disabled upstream. Reservations include failed calls and are estimates, not invoice data.

Run **Actions → Regression → Run workflow → main** or use `gh workflow run regression.yml --ref main`. The workflow uses the existing Vercel project, stages only tracked docs and vercel files, deploys the krishivoice-api Worker, applies numbered migrations to krishivoice-field and verifies both origins against the exact Git SHA. D1 migrations precede the Worker upload. A fresh D1 does not import old Sites data, session cookies or spending records. Keep the old deployment intact. Finish any active private cases before cutover. An old runner cookie may require starting a fresh session. Do not retry an unconfirmed upload automatically.

## Checks

- Use Node 24. In a clean checkout run `node scripts/stage.mjs`, `node --test worker.test.mjs evaluation/*.test.mjs` and `python -B -m unittest -q` with requirements installed.
- With playwright-core and Edge available, run `node scripts/browser-check.mjs` for a local SQLite rehearsal or append `live` for the public no-credit check. This checks six widths, 25 stages, two downloads and reload. Only the local harness forces 429. Screenshots go to dist.
- Use a separate private window for a consented live input. Inspect the provider receipts, D1 checkpoint, audio, reload and final status. A Worker 200 alone does not prove provider execution.
- If a release fails, inspect the failing step before rerunning. A backend upload and a frontend deployment are separate operations. Verify both versions. To roll back, revert the failing change on main through the same workflow. Never drop D1 to reset a budget.

### Public page checks

Run `node scripts/check-pages.mjs` with the browser dependency from the [local setup](README.md#run-locally). Set KV_SHOTS to an existing private output directory to save screenshots and pages.json. The script compares public reports to the local archive and makes no provider calls.

The release job compares the deployed scripts, transparency routes and their assets to staged files after normalizing line endings. Missing or stale files get three further checks after 5, 10 and 20 seconds. A persistent mismatch fails the job. Inspect the exact URL and deployment SHA before retrying. Smoke checks run after publication and do not roll back traffic.

## Baseline

See [browser timings](evaluation/phase0.json) and [isolated quota probe](evaluation/phase0-quota.json). Both widths reached synthetic resolution on the manual and rehearsal desks. The legacy live desk returned 503. Offline capture survived reload but sync returned 429 and retained the draft. A separate fresh session with zero prior writes and no cases returned the legacy Worker budget error without Retry-After. The legacy online flag only tested whether any allowance remained. The probe required 32 milli-INR. The precise historic counter and original failed run are unavailable. This is a reproduction, not a recovered trace of the earlier run.

## Provider contracts checked

- [Saaras](https://docs.sarvam.ai/api-reference/speech-to-text/transcribe) uses a multipart WAV up to 30 seconds with saaras:v4, transcribe or codemix. [Dictate](https://docs.sarvam.ai/api-reference/dictate/clip) takes the clip and language_code as form fields.
- [Chat](https://docs.sarvam.ai/api-reference/chat/chat-completions-v2) uses sarvam-105b with quoted fields. [Prism](https://docs.sarvam.ai/api-reference/decisions/systemone) uses state, questions and choice criteria for an advisory review only.
- [Translate](https://docs.sarvam.ai/api-reference/text/translate-text) uses mayura:v1 and formal mode. [Bulbul](https://docs.sarvam.ai/api-reference/text-to-speech/convert) uses bulbul:v3 with shubh and the approved message.
- [Document AI](https://docs.sarvam.ai/doc-ai/getting-started/quickstart-api) uses a single PNG, md output and status/results reads. Contract review does not establish a fresh live pass. External simulator, dubbing, Cowork and operator evaluation remain separate workflows.

## Role pilot

Use a separate random 32-byte hex login code per actor. Store only the SHA-256 digest of the lowercase hex string, as lowercase hex, in the KV_STAFF JSON array. Each entry needs org, actor, role and digest. Workers also have available and zones. Farmers have records, an explicit allowlist of assigned case IDs. A new farmer has no access until the operator assigns specific cases. Change or revoke digests through Actions. Never include credentials or account exports in Git.

The role links open staff sign-in. A role selection does not grant authorization. Each sign-in lasts an hour. Sign-out revokes the session and leaves shared records. This pilot does not verify professional qualifications. The public Workflow Lab and live sandbox retain simulated role switching. Do not use personal data.

Audio expires after 24 hours with hourly cleanup in batches of 100 due cases. The case record and original transcript are separate. The scheduler is tested against local SQLite. Confirm a scheduled execution before promising a deletion deadline. In the live desk, reset deletes that session's cases and drafts. In the pilot, shared records are retained. Local drafts stay until sync or explicit removal. Each opted-in recording can sync for one hour in its original workspace. Chrome can wake the service worker with the tab closed. Reopen the desk if background delivery is unavailable or deferred by the OS. It backs off during workspace checks and pauses on uncertain submission outcomes.

For future delivery, collect separate opt-in, register a WhatsApp Business sender and approve a utility template. Bind the recipient to a signed approved version and track acknowledgements separately from delivery. [Twilio pricing](https://www.twilio.com/en-us/whatsapp/pricing) lists USD 0.005 per message plus applicable Meta fees. One thousand outbound notifications therefore start at USD 5 before template fees, replies and taxes. No messaging provider is connected.


[December review branch scope and evidence](evaluation/closure/SECURITY_AND_SAFETY_REPORT.md)
