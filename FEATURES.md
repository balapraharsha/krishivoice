# Field guide
| Job | Where | Boundary |
|---|---|---|
| Record and upload | Worker → capture | 30 s, manual sync, synthetic input only |
| Correct a report | Draft → field details | 13 proposed fields. Unknown is allowed except crop and symptoms |
| Review paperwork | Worker → inspection document | [Offline operator preparation and live provider test](DOCUMENT_AI_EVALUATION.md) |
| Inspect nearby observations | Supervisor → geographic intelligence | [Anchor neighborhoods](GEOSPATIAL_INTELLIGENCE.md) |
| Prioritize | Daily briefing → plan inspection | Human acceptance and separate execution |
| Review a finding | Expert → review notes | Verified, rejected or inconclusive |
| Hear the reply | Farmer → play voice | Approved text only, then acknowledgement |
| Close or reopen | Supervisor or farmer | In-app acknowledgement only |
| Export | Non-farmer case controls | JSON includes history. CSV includes facts. Print uses browser layout |

The [integration lab](https://krishivoice-vercel.vercel.app/lab.html) works from stored evidence. See [access limits](SECURITY.md).
