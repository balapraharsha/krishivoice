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

The [integration lab](https://krishivoice-vercel.vercel.app/lab.html) works from stored evidence. See [access limits](../SECURITY.md).

## Inspection and external handoffs

- **Worker → Field inspection · Dictate** records one clip or accepts a selected audio file. Match the case language. Process, edit, save, reopen and attach. Preserve up to four clips as separate text entries. Audio is sent to Sarvam and not archived as inspection audio in D1.
- **Worker → Inspection document** accepts the provided synthetic form for live OCR. Review the output and correct the fields before attaching. Resume a pending job without paying for another submission.
- **Guided report** is a manual fallback. It collects consent, shows a text readback and returns a draft reference. It cannot converse, call a farmer or query an external agent.
- **Communication studio** prepares a fixed English onboarding or inspection script and intended language. An expert reviews the original before JSON export. An operator-run Dubbing API example is available in the lab. No automatic distribution.
- **Operations → external review** exports synthetic references, states, approximate territories and overdue flags. An operator can stage a matching returned task for acceptance or dismissal. Cowork was exercised with a controlled export. No automatic execution.


[Open the illustrated walkthrough](../evidence/showcase/README.md) · [Inspect the separate Samvaad simulator path](../evaluation/samvaad-v4.md) · [Return to the project](../README.md)


## Day 4 workspace

Use **Find a case** with a reference, crop or symptom. Filter by stage or territory. North and South use a demonstration latitude split at 20°, not administrative boundaries. The supervisor queue scores overdue follow-up +4, high reported severity +2 and escalation +1, then sorts by due date. Severity is a limited vocabulary signal. Review separately from verified findings.

The local map hides raw coordinates from marker descriptions. Expand **Filter by crop, location or time** to switch from examples to session records. The distinct-farm count identifies inspection leads. The verified subset is shown separately. The OCR view pairs the known sample page with fields on desktop and stacks them on mobile. **End session** revokes judge access and clears hosted demo records. Sync or explicitly delete unsent drafts first.
