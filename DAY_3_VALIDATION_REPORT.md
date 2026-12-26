# Release gates
Each row has five equally weighted gates, fixed before development. A partial or unverified gate earns zero. Scope is the isolated demonstration.

| Area | Weight | Gates in order |
|---|---:|---|
|Voice|15|10 ASR transcripts / 10 extractions / 10 Prism routes / 10 translations / 10 paired summary and reply recordings|
|Evidence|10|schema tests / quote tests / missing prompts / held-out scoring / beat 21 on unchanged benchmark|
|Offline|10|record offline / reload / reconnect / duplicate protection / restart browser|
|Lifecycle|15|confirm / assign / expert decision / approved audio / acknowledge and resolve|
|Geo|10|filter / spatial and time bounds / deduplicate / accuracy exclusion / map drilldown|
|Documents|10|provider OCR / preview / human correction / duplicate guard / attachment|
|Assistant|10|due policy / grounded AI / approve and reject / execute / territory capacity|
|Communication|5|CSV / JSON / print / Voice Agents / WhatsApp|
|Security|5|role checks / quota / invalid input / secret scan / real authentication|
|Design|5|brand home / separate desk / narrow viewport / keyboard / motion preference|
|Delivery|5|tag / documentation / public push / deployment / fresh browser|
