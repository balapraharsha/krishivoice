# Local read benchmark

Run node audit/load.mjs from the audit clone. Each cell uses three simultaneous list rounds against the actual Worker, with minimal synthetic rows divided among independent users, bypassing the normal ten-case write ceiling for seeding. No HTTP transport, provider, network, cloud database or browser rendering. Synthetic minimal records exclude audio. Zero would mean no observed count mismatch, duplicate ID or response error. Lost counts compare cardinality only. RPS is aggregate. Latencies in ms use nearest rank. CPU is process time divided by elapsed time, can exceed one core. RSS samples process memory in MiB. DB time is mean standalone SQL fetch per user outside the timed run. Three samples at one user cannot establish tail reliability.

|n|users|p50|p95|p99|rps|errors|dup|lost|cpuPct|rssMB|dbMs|
|---|---|---|---|---|---|---|---|---|---|---|---|
|100|1|1.94|2.27|2.27|511|0|0|0|256|47|0.102|
|100|10|3.3|3.62|3.7|2975|0|0|0|149|50|0.024|
|100|25|4.14|4.57|4.71|5623|0|0|0|120|50|0.007|
|100|50|6.69|8.9|9.01|6348|0|0|0|199|55|0.007|
|100|100|11.78|18.42|18.62|6920|0|0|0|145|63|0.005|
|1000|1|5.53|6.44|6.44|174|0|0|0|87|62|0.723|
|1000|10|8.11|8.56|8.58|1236|0|0|0|66|60|0.155|
|1000|25|8.52|9.27|9.34|2929|0|0|0|121|61|0.04|
|1000|50|11.79|14.08|14.09|4044|0|0|0|127|62|0.021|
|1000|100|15.33|15.55|15.57|6654|0|0|0|104|67|0.016|
|10000|1|129.38|450.91|450.91|4|0|0|0|37|101|15.074|
|10000|10|245.57|420.81|421.11|36|0|0|0|42|107|4.028|
|10000|25|159.19|195.84|196.02|147|0|0|0|70|106|2.858|
|10000|50|151.76|160.4|160.72|321|0|0|0|90|140|0.59|
|10000|100|207.65|353.93|354.02|388|0|0|0|83|146|0.37|

543 list requests. No observed errors, duplicates or missing rows. Wider concurrency reduces per-session payload, so RPS cannot establish scaling. One user with 10,000 cases is a warning about unpaginated access. Ten mocked extraction recovery checks used immediate retries in the durations in audit/probes.json without real upstream wait. Two concurrent assignments and two concurrent approvals each produced one success. Baseline UUID burst and long history tests passed. Full upload storms, production polling, concurrent bulk export, real timeout duration, sustained saturation and sustained write recovery remain UNVERIFIED.
