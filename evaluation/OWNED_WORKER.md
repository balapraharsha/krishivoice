# Public release bdd8c4d

[GitHub Actions](https://github.com/balapraharsha/krishivoice/actions/runs/52342250077) passed regression and release. [Public receipts](owned-worker.json) include two transport failures on 0c012c2, then three sequentially verified resolutions on bdd8c4d. All human decisions were simulated. No human voice or agricultural outcome was evaluated.

| Input | Provider HTTP 200s | Duration | Reserved INR | Playback and reload |
|---|---:|---:|---:|---|
| Hindi synthetic speech | 4 | 25.079 s | 0.212 | Passed |
| Telugu synthetic speech | 4 | 22.867 s | 0.230 | Passed |
| English typed observation | 3 | 23.850 s | 0.198 | Passed |

D1 recorded 1.166 INR of cumulative reservations through the mobile retest including the transport failures, both offline syncs and an earlier English run whose reload timed out. This is not billed cost. The earlier English test did not save a receipt. Check health for current headroom. A concurrent [mobile desk test](phase1.json) hit 429 on list and switch. No response headers were captured for those errors. The [sequential retest](desk-retest.json) passed. Both widths logged a disconnected resource during intentional offline testing. Both retained the draft, then synced and cleared it after reconnection using a synthetic microphone source. The independent no-credit runner check passed JSON and text downloads and reload at 390 and 1440 px and had no console errors or overflow at six widths. Optional controls were not exhaustively tested.
