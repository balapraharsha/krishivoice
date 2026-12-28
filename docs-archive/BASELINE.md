# KrishiVoice contribution history

The private archive at `a989428` predates the hackathon work. Its React frontend included a recorder, dashboards, field reports and a pest map. Its FastAPI backend used SQLAlchemy and a PostgreSQL/Supabase configuration. It also contained CSV imports, Google speech integration, recommendations and advisory cards. These are historical capabilities, not a verified working build of the old product.

The audit found a canned transcription fallback, fixed recording coordinates and unverified observations entering analytics. The archive is retained privately because the original datasets have no established redistribution permission. The new public application does not load those records.

## Public release

| Public revision | What it records |
| --- | --- |
| [6d4a2e7](https://github.com/balapraharsha/krishivoice/commit/6d4a2e7f34acb64de03196081ca95c5abe809d3d) | Selected files from private revision `0967e23`, including the new case workflow, IndexedDB outbox, server-side Sarvam calls and SQLite reference |
| `20d1e8c` and `6cf19c0` | Selected regression tests and geographic grouping experiment from private revisions `2f81f1a` and `8f531ba` |
| [d4c6034](https://github.com/balapraharsha/krishivoice/commit/d4c6034afedb8ca5d29d3cc11ad80b9d82783553) | Browser-only rehearsal and opt-in live verification harness |
| [59b1a92](https://github.com/balapraharsha/krishivoice/commit/59b1a9202674ac82f5a229900b71786fa8344b36) | Hosted Worker, session checks, persistent case history, report locks and shared budget |

The three import commits preserve selected milestones. They do not represent additional days of development. [Evaluation](../EVALUATION.md) records what was actually tested. Organizer eligibility is a separate decision.
