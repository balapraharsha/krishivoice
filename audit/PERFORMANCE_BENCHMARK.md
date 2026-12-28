# Local read benchmark

Run node audit/load.mjs from the audit clone. Each cell uses three simultaneous list rounds against the actual Worker, with minimal synthetic rows divided among independent users, bypassing the normal ten-case write ceiling for seeding. No HTTP transport, provider, network, cloud database or browser rendering. Synthetic minimal records exclude audio. Zero would mean no observed count mismatch, duplicate ID or response error. Lost counts compare cardinality only. RPS is aggregate. Latencies in ms use nearest rank. CPU is process time divided by elapsed time, can exceed one core. RSS samples process memory in MiB. DB time is mean standalone SQL fetch per user outside the timed run. Three samples at one user cannot establish tail reliability.

|n|users|p50|p95|p99|rps|errors|dup|lost|cpuPct|rssMB|dbMs|
|---|---|---|---|---|---|---|---|---|---|---|---|
|100|1|3.86|4.61|4.61|275|0|0|0|294|52|0.283|
|100|10|4.12|6.27|6.59|2118|0|0|0|106|54|0.025|
|100|25|7.02|7.79|8.03|3279|0|0|0|66|54|0.011|
|100|50|10.83|11.75|12.33|4418|0|0|0|91|57|0.007|
|100|100|20.8|23.46|24.03|4897|0|0|0|100|63|0.005|
|1000|1|10.82|10.93|10.93|98|0|0|0|101|63|3.434|
|1000|10|11.43|20.76|20.9|696|0|0|0|72|62|0.237|
|1000|25|11.72|11.89|11.98|2114|0|0|0|42|63|0.072|
|1000|50|15.36|17.48|17.5|3139|0|0|0|163|63|0.038|
|1000|100|19.86|20.34|20.39|4914|0|0|0|103|68|0.02|
|10000|1|79.27|119.04|119.04|11|0|0|0|114|101|14.934|
|10000|10|140.89|177.51|177.64|65|0|0|0|61|108|2.399|
|10000|25|106.96|109.66|109.77|247|0|0|0|92|107|0.792|
|10000|50|84.64|111.21|111.45|554|0|0|0|110|140|0.38|
|10000|100|133.19|144.8|145|801|0|0|0|100|147|0.182|

543 list requests. No observed errors, duplicates or missing rows. Wider concurrency reduces per-session payload, so RPS cannot establish scaling. One user with 10,000 cases is a warning about unpaginated access. Ten mocked extraction recovery checks used immediate retries in the durations in audit/probes.json without real upstream wait. Two concurrent assignments and two concurrent approvals each produced one success. Baseline UUID burst and long history tests passed. Full upload storms, production polling, concurrent bulk export, real timeout duration, sustained saturation and sustained write recovery remain UNVERIFIED.
