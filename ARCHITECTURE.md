# Architecture

## Runtime boundaries

| Entry point | Execution | Storage |
| --- | --- | --- |
| [Worker origin](https://krishivoice-field.balapraharshabsamrsr.chatgpt.site/) | Sites hosts the [Worker](worker.mjs) and its embedded browser assets | Cloudflare D1 |
| [Primary Vercel sandbox](https://krishivoice-vercel.vercel.app/) | Static client and same-origin API proxy to the primary sandbox | Same D1 service, separate browser session |
| [GitHub Pages](https://balapraharsha.github.io/krishivoice/) | [Synthetic rehearsal](docs/sandbox.js) without a server API | Browser local storage |
| Local development | [FastAPI](field.py) serves the same web client and a reference API | SQLite |

The [Vercel proxy](vercel/api/%5Bendpoint%5D.mjs) is deployed separately with the contents of docs/ served at the root. This repository contains the primary Worker and web client. [build.mjs](build.mjs) writes the embedded Worker to `dist/server/index.js`. The host supplies the `DB` binding and `SARVAM_API_KEY` secret. On first use the Worker initializes session, case, lock, voice and cost tables. Local setup requires no Cloudflare account.

## Recording lifecycle

1. After an online visit the [service worker](docs/sw.js) can serve cached assets. Recording requires a secure browser context and microphone permission.
2. On stop the [client](docs/app.js) decodes the recording into 16 kHz mono PCM WAV and saves the draft with a UUID in IndexedDB. A recording in progress has not yet been saved.
3. Manual sync posts the draft. The hosted API checks the session, role, input format and quota. It stores the successful transcript and source recording before requesting extraction. The client removes the draft after a successful response.
4. A retry can reuse the transcript. The pair of session and UUID identifies a case. A time-limited lock serializes sync and voice requests for that case. Revision checks prevent stale writes. A network failure before persistence can still cause another provider request.
5. Corrections are logged alongside the original quotes. The supervisor can request clarification or assign the demo agronomist. A decision and a separate approved message precede farmer playback. Reopening removes the current update and returns the case to supervisor review.

The [security notes](SECURITY.md) explain demo identity and retention. A draft is local to its origin and browser profile. Reusing a UUID in a different session does not recover the old case.

## Geographic experiment

[clusters.py](clusters.py) accepts farm identifiers, canonical crop and symptom labels, observation timestamps, coordinates, accuracy and review tier. Each eligible observation anchors a backward-looking neighborhood. Defaults are 72 hours, 2 km Haversine distance, at least three distinct farms and at most 100 m reported position error.

The algorithm keeps the latest qualifying observation per farm, separates reported and verified tiers and returns membership with a reason. Neighborhoods may overlap. The hosted form does not supply the required geospatial inputs. These candidates have no demonstrated predictive or biological validity.

## Day 2 data path

The Worker embeds the [registry](docs/locales.js) and [domain checks](domain.mjs) at build time. Each report stores its original source, an audio reference for recordings, optional literal spans with half-open UTF-16 offsets, normalized terms and field edits in the existing D1 JSON body. Legacy rows without these additions remain readable. No destructive migration was needed.

The schema adds variety, stage, part, precision, area, unit, origin and uncertain wording. Controlled aliases are project-authored and incomplete. Numeric and unit checks are conservative. Multiple reported areas trigger review. Exact quoting cannot prove correct attribution. Clarification speech is transcribed online and returned for editing. The final text is appended on confirmation. The second recording is not archived.

Mayura creates a separate draft or reference, never a state transition. Prism suggests routine review or clarification from the transcript and facts. Both are optional. All roles remain within one sandbox session. The local Python reference uses the older schema. The build command is node build.mjs and the Worker requires DB and SARVAM_API_KEY.
