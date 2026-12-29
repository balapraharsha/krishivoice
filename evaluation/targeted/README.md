# Remaining validation audit · 29 December 2026

Application 59b7f86 · public [Workflow Lab](https://krishivoice-vercel.vercel.app/workflow-runner) · three isolated browser sessions · no production account changes.

## Observed live workflow

| Language and fingerprint | Saaras | 105B | Mayura | Bulbul | Total | Audio | Reserved |
|---|---:|---:|---:|---:|---:|---:|---:|
| [Hindi · 69d98ec1c2f385fd](target-live-hi-IN.json) | 1223 | 1360 | 1821 | 1146 | 18.034 s | 3.072 s | ₹0.389 |
| [Telugu · 69060353d6a0f9d7](target-live-te-IN.json) | 1239 | 1228 | 807 | 1271 | 17.357 s | 3.840 s | ₹0.425 |
| [English · fd5b7c76e2a821d9](target-live-en-IN.json) | 626 | 751 | 817 | 2045 | 18.338 s | 1.963 s | ₹0.364 |

Endpoint times are provider elapsed milliseconds. All 12 provider receipts show HTTP 200. Total seconds are runner-reported durations. Fingerprints are the first 16 hex digits of SHA-256 of the private run IDs. JSON includes returned transcript, fields, approved message, translation, timings, token usage where supplied and audio digest. It excludes cookies, raw run IDs and media. Top-level HTTP pairs describe coordinator requests. Events record stage state and Worker action/status separately.

Three fresh live-mode transactions used previously tested synthetic inputs. Hindi and Telugu used the built-in rice recordings (kind demo identifies the input, mode live identifies execution). English uploaded a generated millet recording. Vocabulary hints were off. No fallback. No claims about unseen speech. Each completed 25 stages, 19 completed and six simulated at steps 11, 14, 15, 17, 22 and 23. A simulated actor invoked real state transitions. The order included confirm, assign, verify, approve, translate, voice, acknowledge and resolve. All returned a case-specific update, played audio to completion, downloaded a matching report and recovered the same resolved ID and audio digest on reload. D1 evidence is application readback via the coordinator and final list action, without privileged SQL inspection.

The Hindi English-language review copy read “Report cited: Paddy leaves yellowed.” The guard raised a symptom-change warning. Preserve this for blinded judgement. English produced a Hindi review copy. Telugu produced English. All three audio outputs used the approved original language. No automatic translation release or independently verified expert judgement occurred.

The hosted ledger fell from ₹18.331 to ₹17.153. Sum of reservations ₹1.178. Earlier ₹0.855 hosted checks plus a conservative ₹1 allowance for direct synthesis bring combined planning usage to ₹3.033 of ₹5. With the direct allowance separately deducted, ₹16.153 remains on that conservative basis, above the ₹12 judge target at observation. The shared quota is not locked. These are application reservations, not an invoice or audited provider balance.

## Closure matrix

| Requirement | Classification | Evidence and next action |
|---|---|---|
| Public live processing, D1 checkpoint and playback | Verified and closed | Three bounded cases above, no claim beyond these samples |
| Human approval and pilot operation in production | Requires owner action | Confirm staff identities and organizations privately, pre-provision grants, authorize controlled activation and rollback. Keep disabled until then |
| Staff controls on migrated SQLite | Verified and closed | [Pilot test](../pilot.test.mjs) runs Worker code with mock extraction. Five independent sessions, four roles and two tenants. Wrong key and worker impersonation 403, early expert approval 409, supervisor approval 403, cross-tenant grant refused, revoke hides report, disable invalidates login and rotation invalidates prior session. Checks ordered grant, revoke, disable and rotate audit events |
| Android install, standalone, microphone, battery and termination | Blocked by external dependency | No physical target visible. Run [device sheet](android.md) with separate authorized upload allowance |
| Human WER, terminology, accents, noise, mixing, missing fields | Blocked by external dependency | 0/30 collected. Recruit adults and follow [consent and sampling protocol](protocol.md) |
| Translation and audio comprehension | Partially verified | Generation and playback observed. Hindi warning unresolved. Collect anonymous listening and back-translation ratings |
| Independent language and agricultural judgement | Blocked by external dependency | Two native readers per target language, two qualified crop reviewers and adjudication. Use [review form](review.csv) |
| Original 18-case benchmark | Blocked by external dependency | No original file identified in accessible Git paths, history or local filename searches. Supply original artifact plus reference labels and provenance for comparable scoring |
| New replacement benchmark | Verified and closed | [54 distinct cases](replacement-54.csv), [frozen outputs](scores.json). 30 quoted and 24 withheld. Separate from model accuracy |
| Optional Document AI, Prism and Dictate | Partially verified | Earlier live checks plus current documentation review. These are outside the mandatory workflow. No new optional calls |
| Token Factory comparison, Voice Agents, dubbing | Deferred with justification | [Integration review](integrations.md). API capabilities exist. No demonstrated need for an extra model, new simulator allocation or separately authorized media |
| Cowork | Blocked by external dependency | Authorized workspace connector and supported invocation contract needed. Historical operator export only |
| Historical free-text assertions | Failed | Two retained mismatches in [prior replay](../closure/FINAL_REGRESSION_REPORT.md). Do not reinstate unrestricted free text. No new legacy score |

## Before and after

| Measure | Previous evidence | New evidence |
|---|---|---|
| Current-build live verification for this three-language audit | Prior guided checks had zero provider receipts | 3/3 live cases with 12/12 provider responses and 3/3 readbacks |
| Replacement receipt policy | 18/18 on earlier substitute data | 54/54 on a separate new set. No comparable accuracy delta |
| Regression suite | 283 Node + 14 Python | 286 Node + 14 Python including three new checks |
| Human cohort | 0 recordings | 0 recordings. No WER, fidelity or comprehension estimate |
| Independent score | Previously reported 82/100 | No new independent grade |

## Reproduce without spending

Use Node 24 from the repository root. Run `node evaluation/targeted/score.mjs` and `node --test evaluation/pilot.test.mjs evaluation/targeted/validate.test.mjs`. These check stored outputs, eligibility logic and local database permissions. The receipt scorer exits nonzero on any mismatch. It constructs crop plus sign from each row, applies the condition, then checks quoted text under 120 characters or a fallback. It is a separately designed, implementation-aware policy test. The labels were set before scoring, with no external authorship or language validation. No model inference is used. The prior 18 cases and extraction sets were left untouched.

For the 30-recording study, see the [blank input](private-input.example.json) and [slot plan](sampling-plan.csv). Never commit populated data. [Full regression commands](../../README.md#tests).
