# Architectural design release

[Production](https://krishivoice-vercel.vercel.app/) · [Desktop](../evidence/showcase/home-1440.png) · [Mobile](../evidence/showcase/home-360.png) · [Baseline](DAY_4_VALIDATION_REPORT.md)

Vercel deployment `dpl_9nqM2doR7QWqFP6weoJTP7KyHrGG`. The rollback tag is `day4-805ef46`. Checks span the initial frontend deployment and the final screenshot and Lab copy refresh.

| Sandbox gate | Evidence |
|---|---|
| 1 Lifecycle | Prepared Hindi report, confirmation, assignment, inconclusive review, approved reply, acknowledgement, resolution, reload and reopening on Vercel. [History](../evidence/showcase/timeline.png) |
| 2 Integrations | 11 expandable [Lab](https://krishivoice-vercel.vercel.app/lab.html) entries checked against the [existing register](../SARVAM_INTEGRATIONS.md). Native, simulator and operator workflows retain their original scope. No new provider calls. |
| 3 Languages | 30 saved recordings in ten languages and two dubbing clips advanced during muted playback at 390 px. |
| 4 Recovery | Edge restart offline with fixture microphone retained the draft identifier. Intercepted 503 kept it and a matching simulated receipt cleared it. |
| 5 Isolation | Independent browser contexts showed a prepared case versus an empty desk. Confirmed logout returned to an empty desk. |
| 6 Operations | Saved OCR, crop filtering, CSV and JSON downloads, supervisor queue and synthetic geographic scenario exercised. |
| 7 Safeguards | Existing role, evidence, approval and transition checks rerun. [Scope](SECURITY_VALIDATION.md) |
| 8 Blockers | No critical regression observed within the synthetic judge sandbox. Organization rollout remains outside scope. |
| 9 Regression | 52 Node and 13 Python passed. Worker build and syntax check passed. |
| 10 Views | All three routes fit at 360, 390, 768, 1024 and 1440 CSS px. The 360 px review and OCR views also fit. |
| 11 Evidence | [New captures](../evidence/showcase/README.md), [evaluation](../EVALUATION.md) and [illustration disclosure](BRAND_GUIDELINES.md). |
| 12 Publication | Compared 12 deployed files with local content, normalizing text line endings. Keyboard activation reached the scroll walkthrough and all its images decoded. |

## Browser observations

One Edge session with reduced motion, service workers blocked for layout checks. Navigation load event times include network variability. First 360 px loads measured 1878 ms for home, 1760 ms for the desk and 674 ms for the Lab. Subsequent cached 1440 px loads measured 155, 158 and 226 ms respectively. First homepage resource transfers totaled about 395 KiB excluding the main document. These are single samples.

Axe reported zero violations on the six initial 360 and 1440 px views. Tab reached links on all routes. Automated checks and viewport emulation do not establish accessibility certification, native-speaker readability or physical-device performance. The walkthrough uses linked screenshots and a separate interactive rehearsal.
