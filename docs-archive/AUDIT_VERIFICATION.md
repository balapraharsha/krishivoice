# Release audit · 105B extraction update

Implementation 22b10c3 updates the source-constrained request and quote validation. [Raw and stored results](../EVALUATION.md) are measured separately from the 240-check matrix. No pass credit was added for rerunning a scenario.

[Live desk](https://krishivoice-vercel.vercel.app/desk.html) · [Previous matrix](../audit/p1-baseline.csv) · [Current matrix](../audit/ADVERSARIAL_TEST_MATRIX.csv) · [Reconciliation](../audit/reconcile.py)

The previous implementation 8254cc3 closed the original 18 failures against 55cda7f. **240/240 expectations met**, previously 222/240. All 18 failures changed to pass. These are check rows, including related assertions and repeated locale cases. They do not establish general agricultural accuracy.

|Previous failure|Count|Change and verification|
|---|---:|---|
|Forwarded report counted as corroboration|1|Shared policy excludes a flagged origin from both anchor and neighbor roles. The map still shows the report and explains its exclusion. An absent origin or a distinct farm label cannot establish firsthand provenance.|
|Romanized rice terms missed|7|Added nel, bhatta, nellu, bhaat, dangar, jhona and dhana to mention matching and map canonicalization. Regression checks cover case and embedded-word boundaries. These aliases are hints, not verified crop identities.|
|Negation missing from triage|8|Translation and triage now use the same normalized negative markers. Tamil, Kannada, Malayalam, Marathi, Bengali, Gujarati, Punjabi and Odia examples now request review. Literal source remains intact.|
|Kannada translation drift|1|Recognize ಇಲ್ಲ and test both directions of a polarity change plus an unchanged negative control. This is an advisory language check, not semantic certification.|
|Closing the browser before stopping recording|1|An AudioWorklet captures mono PCM locally. IndexedDB receives a playable WAV checkpoint every 400 ms using the same draft ID. Normal stop replaces the partial copy. Web Locks hide active drafts from other tabs where supported. Recovered clips require the same explicit sync action as ordinary drafts.|

## Recovery evidence

The original interruption harness recorded the draft count, but the reporting script had only failure and unverified branches. The expectation remains recoverable. The [browser regression](../audit/recovery.cjs) closes a persistent Edge session after 1.7 seconds with synthetic microphone input, restarts offline and requires exactly one partial draft. It decodes the WAV, checks for audible signal, plays muted to completion and verifies that removing a separate damaged draft preserves the intact one. Both local and [public-site runs](../audit/recovery.log) recovered 1.6 seconds. No provider calls are made by this regression. The quota warning and malformed-draft checks still run.

A checkpoint is a prefix, not an assurance of complete recovery. Abrupt closure before the first successful write, a suspended audio context, unavailable worklet, storage restrictions or quota exhaustion can still lose audio. Use Stop & Save and review any recovered partial recording. Storage remains local until explicit sync. The shell cache was bumped to v25 and includes capture.js.

## Reproduction

- [131 Node](../audit/node.txt) and [14 Python](../audit/python.txt) tests passed. The separate browser recovery run is outside that 145 total. The Python TestClient deprecation warning remains. The Worker built and passed syntax checking. Historical model scores replayed without changes.
- 201 synthetic local checks cover the application and provider doubles. Run node audit/probes.mjs, node audit/extra.mjs, node audit/delivery.mjs and node audit/lifecycle.mjs from a disposable checkout. The audit inputs and original assertions in those files were unchanged.
- [15 read workloads](../audit/PERFORMANCE_BENCHMARK.md) ran against local SQLite using node audit/load.mjs, with 543 list requests in all. No observed errors, duplicate IDs or count discrepancies. This is not a cloud capacity measurement.
- [21 page-width checks](../audit/d4.log) cover three public pages at seven widths. The three offline checks complete the denominator. Use node audit/recovery.cjs for the loopback reproduction or append --public for the existing site. Set KV_BROWSER_DIR to the directory containing node_modules/playwright-core and use Edge. The public logs are retained separately from the local mocked [case journey](../audit/journey.log).
- Run python audit/reconcile.py to compare saved observations against the frozen P1 expectations. It checks row identity, count and expected values, with a fresh capture timestamp compared exactly to its stored value and JSON null distinguished from an empty string. The script does not call providers. Reconciliation alone is not a fresh test run.
- Supplementary checks covered [15 deployed assets and session isolation](../audit/verifyBrand.log), [keyboard navigation](../audit/keyboard.log), [sample lifecycle](../audit/flow4.log), [saved media](../audit/audio4.log), [mobile links](../audit/cta.log), [offline retries](../audit/offline4.log) and [local correction and playback](../audit/localedge.log). These are outside the 240 rows.

Vercel deployment dpl_9ymB4bhpy5wtF3yBuCzoL6yJFUuU and backend deployment appgdep_6b327162f8288191a6ae23bb1e3b7b31 (hosting source ed62ec2) succeeded. The separate 38-call live text run used the confirmed ₹4 free-only allowance. Browser tests used synthetic samples and did not make additional billable calls. The [requirements ledger](../audit/requirements.csv) retains the original denominators. Continue to use the site only for a supervised synthetic demonstration.
