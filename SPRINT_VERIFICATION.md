# Remediation evidence

The audit baseline is [647e0a1](https://github.com/balapraharsha/krishivoice/commit/647e0a1) against 84ea531. The local printing and time changes are f09a706. The Worker and browser implementation are 23a0c2f. The [completion ledger](FEATURE_COMPLETION_REPORT.md) uses the same requirement IDs.

## Mandatory acceptance

| ID | Original cause | Result |
|---|---|---|
| 03-12 | English-only input name array | Native labels for all 13 facts, unknowns and correction context. Ten locale selections, corrected severity and confirmed synthetic cases passed in Edge. Volunteer language review remains pending. |
| 11-06 | Isolated playback and endpoint tests | Approved Hindi fixture played through the farmer control, cached replay made no extra speech request, opened and playback events were distinct. Stale and premature requests refused. |
| 19-08 | Text guards can miss disease wording | **Partial**. Literal evidence, no diagnosis schema and patterns in ten scripts reduce risk. Free-form text has no general clinical truth validator. Retain human review and avoid claims of complete protection. |
| 19-66 | Unqualified case finding and weak advisory decision | Verification explicitly concerns reported observations. Local conflict, uncertainty, missing data and unsupported corrections can require clarification despite a routine provider choice. A finding never sets a diagnosis. |
| 19-68 | Shared demo owners with no worker assignment checks | Provisioned staff test exercised two eligible workers plus unavailable, wrong zone and foreign identities. Reassignment removed the former worker's read and write access. |
| 19-70 | Only a button receipt | Optional recorded response with preview, manual confirmation and scoped version check. Fixture microphone exercised the full journey. Silence, unconfirmed response and replay refused. No voice identity, intent or understanding inferred. |

## Reproduction

Use Node 24 and the Python dependencies in requirements.txt. From the root run

```sh
node --test worker.test.mjs evaluation/domain.test.mjs evaluation/ops.test.mjs evaluation/field-policy.test.mjs
python -B -m unittest -q
node build.mjs
node --check dist/server/index.js
node evaluation/grade.mjs
node evaluation/grade.mjs --held
node evaluation/vocabulary.mjs
```

86 Node and 14 Python passed, zero final failures. Browser tests are additional. With Microsoft Edge and playwright-core installed locally or in a package directory indicated by KV_BROWSER_DIR, run `node evaluation/browser.mjs` and `node evaluation/offline.cjs`. The former intercepts requests in a fresh browser context and uses an in-memory Worker and recorded speech. The latter uses loopback port 49673, fixture microphone, a new temporary profile and simulated receipts. No provider requests. Browser profile cleanup is left to the local temp directory policy.

Initial harness failures were corrected. A repeated acknowledgement is a state conflict (409), not an authorization error. The confirmation selector originally counted five geographic fields as well. The first rapid role-switch test raced a pending write. Waiting for the busy state to clear fixed the test. A mobile navigation probe initially targeted the hidden desktop link.

## Scenario accounting

These are selected reproducible paths, not the number of test functions. Historical model results were replayed. Network errors and high load were simulated. The existing unseen two-report set remains separate and unchanged. The frozen 15 geographic inputs are in evaluation/field-policy.test.mjs. No new model benchmark was inferred from supplied-span tests.

|Category|Credited / target|Counting rule|
|---|---|---|
|Extraction|12 / 50|10 repeated synthetic utterances and two unseen utterances. The 50 supplied-span permutations and 8 vocabulary examples are separate validator exercises.|
|Grounding|20 / 20|17 baseline challenges plus new asserted disease in Indic text, unsupported corrected fact, and routine Prism result overridden by missing context. Multiple equivalent wording variants count once.|
|Spatial|15 / 15|15 named fixed-lead inputs, including time boundary, precision, alias, negation, missing and rejected evidence. No additional credit for route assertions.|
|Lifecycle and access|15 / 15|14 baseline journeys plus isolated expert rejection. Independent provisioning, acknowledgement and revocation also passed.|
|Offline and concurrency|10 / 10|Racing UUID, extraction retry, restart after offline capture, interrupted transfer, foreign receipt ID, missing evidence, local import and deletion, invalid offline media, logout during transcription, independent recording during duplicate burst.|
|Provider recovery|10 / 10|Six baseline failure paths plus non-JSON response, empty transcription, HTTP 415, and invalid transcript type, each followed by a successful mocked retry.|

82 of the 120 target slots have enumerated coverage, including the historical speech replays. No 100-scenario or real agricultural effectiveness claim. The concurrent burst generated two distinct cases for two IDs with eleven conflicting calls and zero extra cases. It does not establish long-run rates.

## Publication checks

- Sites Worker 88d5bb47b074839d0708905ee268aee38cd88d8c deployed with the existing D1 binding. A synthetic session retained the same case ID across the rollout. The session was then ended.
- [Vercel workspace](https://krishivoice-vercel.vercel.app/desk.html) deployment dpl_3EzVezQnXyXmEZAzPy3tyU6fV1NS. Twelve selected assets matched. This is a scoped comparison.
- Deployed synthetic Hindi case exercised saved OCR, confirmation, filtering, export, geographic grid, assignment, expert review, approval, acknowledgement, resolution, reload and reopen. Separate correction test persisted an edited document field. Another fresh session saw no case. Confirmed logout cleared access.
- Three routes at 360, 390, 768, 1024 and 1440 px fit. Six initial axe scans returned no violations. All 32 clips advanced in muted playback. Offline restart and retry passed with intercepted sync. No Android hardware, native-speaker review or accessibility certification.
- Stored scores remain 28/30 exact, 4/6 unseen and 16/16 curated normalizations. No new provider spend, calls to real farmers, posts or organizer submission.
