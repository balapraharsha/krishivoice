# Phase 1 production and Phase 2 candidate

## Production 57cada9

[Deployment](https://github.com/balapraharsha/krishivoice/actions/runs/52382659705) · [Budget split](https://github.com/balapraharsha/krishivoice/actions/runs/52384269947) · [Language receipts](public-languages.json)

Fresh Edge contexts used ten synthetic regional recordings and one English synthetic upload. The four calls per case were Saaras, 105B, Mayura and Bulbul. All 44 responses returned HTTP 200. All eleven cases resolved, advanced the generated audio player, downloaded matching report IDs and survived reload. These tests used simulated decision makers. The approved source receipt was spoken. Mayura provided a reference translation only.

| Language | Workflow ms | Reserved ₹ |
|---|---:|---:|
| Bengali | 15698 | 0.254 |
| English | 15025 | 0.260 |
| Gujarati | 16079 | 0.212 |
| Hindi | 17741 | 0.212 |
| Kannada | 16316 | 0.254 |
| Malayalam | 15412 | 0.254 |
| Marathi | 15026 | 0.212 |
| Odia | 13888 | 0.224 |
| Punjabi | 16411 | 0.206 |
| Tamil | 15358 | 0.264 |
| Telugu | 15294 | 0.230 |

Four separate no-credit runs completed from the home page. Widths 320, 390, 768 and 1440 px took 9.163, 9.116, 9.049 and 8.848 seconds respectively. No provider receipts appeared.

### Free credit accounting

The extra ₹20 was split into ₹18 for the public ledger and ₹2 reserved for isolated comparisons. Hosted limits moved from 2000/5000 to 22000/25000 milli-INR, then to 20000/23000 before the comparisons. Shared availability moved from ₹0.144 to ₹20.144, then ₹17.562 after the eleven workflows, then ₹15.562 after isolating ₹2. Public test reservations totalled ₹2.582. Separate tests conservatively reserved ₹1.800. These are reservations, not billing statements. No paid top-up was made.

## Phase 2 branch

- KV-05 uses whole confirmed quotations and bounded language templates. The eleven public inputs matched in local replay. Unknown, uncertain or unsupported content receives a generic receipt. New wording needs native review and post-merge Bulbul verification.
- KV-06/07/08 used the original [fault scenarios](faults-phase2.json) with loopback and Windows path adjustments. The 60 records include deliberate failures and recovery attempts. No terminal failure left pending stages. Four extraction retries completed with one STT call each. A failed database write may require a new extraction. Retry is suppressed for permanent HTTP errors.
- KV-14/15/19/25 address localized accessible names, timeline labels, shell cache ownership and offline review state. KV-16 retains regional units. [Guard results](guard-evaluation.json) reflect tuning on the audit set. They are not a held-out field estimate.
- KV-21 used [Saaras keyterms](https://docs.sarvam.ai/api/api-guides-tutorials/speech-to-text/how-to/keyterms) on ten saved clips. All ten outputs matched the unprompted production transcripts exactly. The option is off by default, restricted to the rice benchmark. No demonstrated accuracy gain.
- [Prism](https://docs.sarvam.ai/api-reference/decisions/systemone) returned probabilities on 64 [synthetic inputs](prism-review-inputs.json). Rules required review for all 64, including missing context and rejected evidence. Prism chose clarification on 57 and routine on seven. No additional escalations were found. This set cannot measure precision or queue improvement. Only existing reviewed scores break exact priority and deadline ties. [Comparison results](sarvam-comparison.json) use milliseconds and milli-INR.

The Phase 2 tests used the Worker with SQLite and mocked providers unless explicitly described above. They do not demonstrate human speech quality, qualified review or real farmer delivery.
