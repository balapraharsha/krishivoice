# Local read benchmark

Run node audit/load.mjs from the audit clone. Each cell uses three simultaneous list rounds against the actual Worker, with minimal synthetic rows divided among independent users, bypassing the normal ten-case write ceiling for seeding. No HTTP transport, provider, network, cloud database or browser rendering. Synthetic minimal records exclude audio. Zero would mean no observed count mismatch, duplicate ID or response error. Lost counts compare cardinality only. RPS is aggregate. Latencies in ms use nearest rank. CPU is process time divided by elapsed time, can exceed one core. RSS samples process memory in MiB. DB time is mean standalone SQL fetch per user outside the timed run. Three samples at one user cannot establish tail reliability.

|n|users|p50|p95|p99|rps|errors|dup|lost|cpuPct|rssMB|dbMs|
|---|---|---|---|---|---|---|---|---|---|---|---|
|100|1|1.98|5.48|5.48|307|0|0|0|317|52|0.244|
|100|10|3.11|5.6|5.83|2412|0|0|0|121|55|0.058|
|100|25|4.3|5.4|5.53|5068|0|0|0|318|55|0.011|
|100|50|7.41|9.1|9.19|5978|0|0|0|191|58|0.006|
|100|100|13.66|18.34|18.48|6540|0|0|0|102|65|0.005|
|1000|1|8.63|9.89|9.89|127|0|0|0|63|63|0.741|
|1000|10|7.04|9.16|9.24|1295|0|0|0|134|62|0.089|
|1000|25|10.81|11.52|11.52|2348|0|0|0|97|63|0.057|
|1000|50|20|23.06|23.08|2573|0|0|0|81|63|0.038|
|1000|100|13.72|16.19|16.21|6829|0|0|0|107|68|0.02|
|10000|1|96.05|108.26|108.26|11|0|0|0|102|102|13.332|
|10000|10|74.46|110.66|110.73|115|0|0|0|84|109|1.859|
|10000|25|149.73|262.64|262.79|139|0|0|0|64|107|0.52|
|10000|50|150.04|151.95|152.04|365|0|0|0|69|141|0.634|
|10000|100|97.22|98.44|98.49|1068|0|0|0|100|148|0.298|

543 list requests. No observed errors, duplicates or missing rows. Wider concurrency reduces per-session payload, so RPS cannot establish scaling. One user with 10,000 cases is a warning about unpaginated access. Ten mocked extraction recovery checks used immediate retries in the durations in audit/probes.json without real upstream wait. Two concurrent assignments and two concurrent approvals each produced one success. Baseline UUID burst and long history tests passed. Full upload storms, production polling, concurrent bulk export, real timeout duration, sustained saturation and sustained write recovery remain UNVERIFIED.
