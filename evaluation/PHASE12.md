# Phase 12 · 29 December 2026

[Deployment a1cf74a](https://github.com/balapraharsha/krishivoice/actions/runs/52445167090) · [Public evidence](phase12-public.json) · [Browser observations](phase12-layout.json) · [Screenshots](../evidence/phase12)

## Public application with live Sarvam calls

All input was fictional. The two Indian-language recordings were embedded synthetic samples. English used an uploaded synthetic WAV. A separate virtual microphone replayed synthetic speech. No real speakers, farmers or agronomists participated.

| Input | Result | Reserved |
|---|---|---:|
| Hindi rice | Resolved in 18.862 s | ₹0.730 |
| Telugu rice | Resolved in 20.419 s | ₹0.737 |
| English millet | Resolved in 19.402 s | ₹0.645 |
| English cotton and authored soil sheet | OCR attached and read back with pH 6.4 and sample date preserved | ₹0.700 |
| English typed millet | Consent gate, review, approval, translation, playback, acknowledgement and resolution. Reload matched. | ₹0.430 |
| English virtual microphone | Offline capture survived reload. One POST after reconnect, no draft left, waiting for confirmation. | ₹0.182 |

All three voice journeys completed 25 stages with simulated decisions. Each report ID matched its download. Muted playback reached the end with nonzero signal. The saved audio hash matched after reload. Hindi reference translation introduced “Report No.” and triggered an identifier warning. Both Hindi and Telugu references triggered uncertainty warnings. The spoken update used the original language. These tests establish software behavior only.

The six workflows recorded 19 provider receipts, including one Document AI job creation with HTTP 201 and 18 HTTP 200 responses. Polling and internal provider operations are not individually measured. Reservations totaled ₹3.424. The shared allowance went from ₹6.467 to ₹3.043. This is application accounting, not invoiced spend.

## Public checks without provider jobs

- Four independent pilot logins showed the assigned role, hid switching and rejected a role change with 403. The original assignment remained intact. Each logout returned the session to 401. These checks did not assign one real case across four people.
- Seven no-credit guided scenarios each completed 25 stages. Missing information, nearby reports and soil required a choice. Nearby reports were kept separate. The offline rehearsal desk independently reached resolution after manual role changes and retained the result on reload.
- A second browser session received 404 for the first session's run. Cancellation survived refresh. Hindi and Telugu archive playback paused, sought and finished.
- The public repository returned HTTP 200. Eleven README headings, three loaded images and the diagram frame were observed in a signed-out Edge session.

## Rendering and accessibility

The [layout script](release-browser.mjs) checks 16 routes or entry modes at 390, 768 and 1440 CSS pixels. All 48 screens returned 200 without horizontal overflow, captured page exceptions or HTTP errors. The contact sheets show the first viewport. The axe scan used WCAG 2.0 and 2.1 A and AA tags. Zero automatic violations does not imply accessibility certification. See the manual-review selectors in the browser observations. Keyboard checks sampled the first five Tab stops on four routes.

The candidate adds group semantics to the stakeholder label and strengthens the photo overlay. The local browser measured minimum white-text contrast above 7.4 to 1 across the sampled interior of the composited photo at all three widths. [Candidate screenshot](../evidence/phase12/local-intro.png). These changes await deployment. Native screen reader and physical Android checks remain open.

To repeat the read-only browser sweep, install playwright-core, sharp and axe-core in an external directory, set KV_BROWSER_DIR to that directory and KV_SHOTS to an empty output folder, then run `node evaluation/release-browser.mjs` with Edge on Windows. The live provider tests require separate spending authorization.

## Isolated regression tests

248 Node and 14 Python tests passed. The stack, guided, typed and language Edge suites passed using local SQLite and mocked providers. Tests exercised role separation, early approval denial, stale and duplicate submissions, missing fields, HTTP 429 deadlines, provider failures, database write failure, checkpoint recovery and cancellation. No production outage was induced. No local live-provider run was needed.

No new human speech, external delivery, phone calls or operator-only Sarvam runs were included. This release does not establish field accuracy or human approval quality.
