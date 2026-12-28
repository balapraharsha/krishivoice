# KV01–KV05 release verification

Application commit 48f0e7d builds on 4d38756. The comparison audit was run on 2020b92, which has the same application code as 4d38756. This release preserves the visual system, changes the outbox error state and updates the service worker cache. Refresh an old desk before continuing a review.

|Issue|Earlier failure|New invariant and retest|
|---|---|---|
|KV01|An old form approved a later review|The expert must submit the current reviewed cycle and previous message number. Old, missing and mismatched pairs return 409 without adding a version. A new approval succeeds. The recorded version carries the cycle.|
|KV02|Unversioned acknowledgement accepted|The farmer must acknowledge the current approved message using its exact integer version. Missing, stale, null, string and future numbers fail.|
|KV03|Broken speech remained cached|Validate base64 and mono PCM WAV structure on write and read. Evict invalid hits. Invalid provider data returns 502 and is never cached. A subsequent valid response plays and can be reused. This does not check spoken meaning or guarantee intelligibility.|
|KV04|Failed case insertion repeated transcription|A separate database journal reserves the ID and binds worker, scope, language, settings and recording. A saved transcript survives failed case insertion. Replay of the same input completes once with original capture time. Changed audio is refused. An unresolved journal after a result write failure blocks blind retries.|
|KV05|Damaged recordings silently disappeared|The outbox displays a damaged draft warning, blocks sync and requires confirmation for deletion. Local Edge confirmed that the adjacent valid recording survived removal and reload. Public Edge also exercised the warning and removal using disposable browser storage.|

## Reproduction and limits

Run `node --test worker.test.mjs evaluation/*.test.mjs`, `python -B -m unittest -q`, `node build.mjs` and `node --check dist/server/index.js`. The five named tests are in worker.test.mjs. Existing successful clients and test fixtures now send the required version fields. The browser harness evaluation/browser.mjs also exercises recovery. It needs Playwright Core, Edge and KV_BROWSER_DIR as in the original browser tests. No live Sarvam billing is required.

The journal is not a universal exactly-once billing guarantee. Network loss before a usable provider result, reset, session loss, expiry or a new report ID can still require reconciliation. Journal rows are removed after successful insertion or demo reset/logout. Expired rows are eligible for opportunistic cleanup after 24 hours. The test used a forced SQLite insert abort with a mocked provider. No induced production failures or production load tests.

The representative application journey ran offline capture, browser restart, dropped receipt after commit, retry, correction, assignment, verification, approval, spoken feedback, acknowledgement, reload, reopening and exported history in local Edge. The Worker was real and provider replies were fixtures. An initial browser retest caught a parser-version mix-up in the approval form, corrected before release. The public checks used synthetic examples, saved media and intercepted offline requests. No fresh provider, field or human-language validation is implied.

## Evidence

All 110 regression tests passed (96 Node and 14 Python). The Worker build and syntax checks passed. The frozen scoring replays were unchanged. Python emitted a TestClient deprecation warning.

The [baseline](../audit/baseline.csv) and [rerun](../audit/ADVERSARIAL_TEST_MATRIX.csv) cover the same 240 check rows. **216 → 222 met expectations, 24 → 18 unmet.** Six checks changed from failure to pass and none regressed. These are check counts, not independent user scenarios. IDs probes-66, probes-68, delivery-10, delivery-11, extra-70 and E1 correspond to KV01 through KV05 in order. Inputs for legitimate actions now carry required versions. The capture timestamp varies by run. The stale and missing-version expectations remain 409. Recovery checks now read the browser log. No failure was waived.

Unmet expectations remain for interruption before Stop & Save (one), forwarded report provenance (one), romanized aliases (seven), source negation flags (eight) and Kannada translation negation drift (one). Maintain a supervised synthetic demonstration. No claim of general field readiness or official certification.

|Gate|Result|
|---|---|
|1 Lifecycle|Public sample and [mocked provider journey](../audit/journey.log) passed. No new live provider journey.|
|2 Integrations|Eleven historical uses, seven native. No new credentials or calls.|
|3 Media|32 saved clips and mocked cache recovery passed.|
|4 Offline|Restart, simulated retry, quota warning and quarantine passed. Stopping before save remains important.|
|5 Isolation|Independent public contexts, logout and local role regression tests passed.|
|6 Operations|Public exports and assignment passed. Forwarded provenance still open.|
|7 Safety|All five targeted defects passed. Negation limitations remain.|
|8 Critical clearance|No new critical failure observed. No production certification.|
|9 Regression|[Node](../audit/node.txt), [Python](../audit/python.txt) and offline scoring passed.|
|10 Layout|21 page and viewport checks, 56 state widths and keyboard traversal exercised. No visual redesign.|
|11 Evidence|[418-row reconciliation](../audit/requirements.csv), [local benchmark](../audit/PERFORMANCE_BENCHMARK.md) and [browser recovery](../audit/recovery.log). Prior roadmap claims remain distinct from independent verification.|
|12 Deployment|13 public assets matched, public flow reached reopen. Backend source 4ead272, deployment appgdep_6b326585fdf08191945f5326cdef45b8 and Vercel dpl_5j7NjuZZyPGC1dBSnVfShZ2AaEbA.|

Local replay from the repo root with Node 24 uses node audit/probes.mjs, node audit/extra.mjs, node audit/delivery.mjs, node audit/lifecycle.mjs and node audit/load.mjs. Run in a disposable checkout because these overwrite JSON outputs. Browser evidence used Edge with playwright-core in a sibling kv-browser-test directory. Fresh public UI tests included no provider spending. See [public sample](../audit/flow4.log), [keyboard](../audit/keyboard.log), [layouts](../audit/d4.log), [mobile destinations](../audit/cta.log) and [asset comparison](../audit/verifyBrand.log).
