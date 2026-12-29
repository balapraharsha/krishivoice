# KrishiVoice historical self-assessment · 29 December 2026

[Official rules and live leaderboard](https://www.sarvam.ai/year-end-hackathon) · [Phase 12 deployment](https://github.com/balapraharsha/krishivoice/actions/runs/52447030454) · [Public tests](PHASE12.md)

## What is being scored

The organizer assigns up to ten points per category. The independent assessment below doubles the total to express it out of 100. These are evidence-based estimates by the development assistant, without an independent user panel. They are separate from the organizer's public project score and final jury decision. The leaderboard contributes 10% to final judging. The judges' review contributes 90%. The public rules do not specify a conversion from raw leaderboard points to that 10%.

The baseline is the [Phase 0 browser audit](phase0.json) before the backend cutover, with [8d7b55d](https://github.com/balapraharsha/krishivoice/tree/8d7b55d) as the source reference. This compares two public product experiences. It does not recreate the earliest private prototype. The improved release is [0f184e2](https://github.com/balapraharsha/krishivoice/tree/0f184e2). Phase 12 receipts cover its parent a1cf74a. The intervening product changes affect simulator semantics and contrast.

| Official category | Before | Now | Basis and remaining deduction |
|---|---:|---:|---|
| Does it work? | 5 | 9 | The baseline rehearsal resolved but live startup returned 503 and reconnect returned 429 at both widths. Three live speech journeys and a typed case now resolve. One offline draft synced exactly once. Real field conditions remain untested. |
| Sarvam depth | 7 | 9 | The earlier provider pipeline already existed. Current public receipts cover transcription, grounded extraction, translation, speech and a document job. External operator tools and a simulated agent do not run on each case. |
| Usefulness | 6 | 8 | Offline capture now connects to an assigned case, approved reply and acknowledgement. No measured farmer outcome or extension-service adoption has been supplied. |
| Originality | 7 | 8 | The original voice-to-case workflow already went beyond transcription. Source checks, a versioned farmer message and inspectable handoffs add value. The underlying case-management pattern is familiar. |
| Polish | 6 | 9 | The original live entry failed alongside working rehearsal controls. The guided path, public evidence, language switching, setup and improved contrast make review easier. Full screen-reader testing and native copy review remain open. |
| **Estimated project score** | **31/50** | **43/50** | **62 → 86 out of 100** |

Each category uses whole points. Five indicates a usable partial path, seven a working demonstration with material gaps, nine repeatable end-to-end evidence with limited gaps. Ten requires evidence for the intended users. A higher target is not evidence.

## Independent engineering assessment

Five equally weighted dimensions, each out of 20. Points reflect demonstrated behavior and test scope. This rubric is internal.

| Dimension | Before | Now | Evidence and risk |
|---|---:|---:|---|
| Correctness and state | 12 | 18 | [Workflow tests](workflow.test.mjs) cover duplicate requests, recovery and approval ordering. No multi-organization field trial. |
| Reliability and operations | 8 | 18 | Metered D1, stale reset rejection, deployment checks and verified recovery. Limited production load evidence and no induced live outage. |
| Authorization and privacy | 11 | 17 | Four independent logins rejected escalation and expired after logout. Pilot account provisioning and farmer access remain manual. |
| AI safety and quality | 13 | 17 | Source-preserving controls and review gates. [Five raw extraction misses](../EVALUATION.md) on 38 repeated examples and Hindi and Telugu reference warnings constrain confidence. |
| Testing and maintenance | 14 | 18 | 248 Node and 14 Python tests, separate mock and live evidence, clean setup and browser checks. Physical-device and assistive technology coverage remain limited. |
| **Total** | **58** | **88** | No bonus for feature count. |

The strongest next evidence would be a consented worker-to-farmer pilot, independent native review of the flagged translations and offline recovery on a physical low-end Android phone. Re-score only after observing outcomes.

## Public accessibility verification

On 29 December the public health endpoint returned 0f184e2, database OK and 3,043 milli-rupees remaining. Edge located exactly one accessible group named Stakeholder at each width. White foreground text was checked separately from the underlying image. The [read-only check](contrast-browser.mjs) hides text temporarily, samples the composited interior behind it and uses the brightest sampled pixel for the minimum contrast estimate.

| Viewport | Minimum sampled contrast | Capture |
|---|---:|---|
| 390 px | 7.46 to 1 | [Mobile](../evidence/phase13/intro-390.png) |
| 768 px | 7.53 to 1 | [Tablet](../evidence/phase13/intro-768.png) |
| 1440 px | 7.43 to 1 | [Desktop](../evidence/phase13/intro-1440.png) |

Run `node evaluation/contrast-browser.mjs` on Windows with Edge and KV_BROWSER_DIR pointing to a separate directory containing playwright-core and sharp. KV_SHOTS optionally selects an existing screenshot folder. No new Sarvam job was run. These measurements apply to the simulator introduction and do not establish whole-site WCAG compliance.

## Leaderboard reconciliation

The official leaderboard showed an update time of 08:44 IST on 29 December. Search for Codorithm and open the points dialog for Bala Praharsha. The observed entry was Building with **321 points**. The project component was **46/50**, equivalent to 92/100 on that component alone. The organizer did not display a five-category breakdown. The listing predates the latest deployment.

| Component | Already credited |
|---|---:|
| Building | 30 |
| Eleven products | 70 |
| Four build days | 20 |
| Ten Indian languages, live URL, video and README | 45 |
| Project assessment | 46 |
| 25 approved posts | 100 |
| Feedback | 10 |
| **Total** | **321** |

All five days have public main commits verified through GitHub by IST calendar date. Examples are [25 Dec](https://github.com/balapraharsha/krishivoice/commit/d133cbd), [26 Dec](https://github.com/balapraharsha/krishivoice/commit/19be59a), [27 Dec](https://github.com/balapraharsha/krishivoice/commit/930569e), [28 Dec](https://github.com/balapraharsha/krishivoice/commit/99646a4) and [29 Dec](https://github.com/balapraharsha/krishivoice/commit/0f184e2). The fifth day adds 5 and the full streak bonus adds 15 if recognized. That is **20 supported but unconfirmed additional points**, for 341 if everything else stays unchanged.

The README rewrite, accessibility changes and repeat tests earn no separate automatic points. Do not count another video, duplicate product awards, a discretionary project increase or a second team member's score. Shipped requires final submission. A future change from Building to Shipped would replace 30 with 50. That change is excluded from today's evidence-backed increase.

The organizer's progress and social update window closes at midnight IST as 30 December begins. The final submission is separate. No form, progress update or social post was submitted by this assessment.
