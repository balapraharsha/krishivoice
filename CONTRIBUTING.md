## Documentation changes

Keep historical results dated. Add reviewer assets under hackathon, never in the runtime bundle. Run the documentation tests and check the gallery from a clean checkout. Never publish a browser profile or private session.

# Contributing to KrishiVoice

Follow the [local setup](README.md#run-locally). Open a focused change with a reproducible example, expected outcome and tests. For visible changes, include a narrow and desktop capture using synthetic records.

- Run both regression suites and the Worker build. Use the Node SQLite adapter to test session isolation, invalid roles and duplicate submissions.
- For extraction work, run `node evaluation/score.mjs`, `node evaluation/grade.mjs` and `node evaluation/grade.mjs --held`. These rewrite score files from saved data. Inspect the diff. Keep development and unseen sets distinct.
- Never run live probes as a routine test. Obtain a budget and access first. Python operator scripts additionally require `python -m pip install requests`. Read [workspace boundaries](docs-archive/AGENT_WORKFLOWS.md).
- Keep recordings, farm coordinates, tokens, signed URLs and raw operator logs out of issues and commits. Report security issues privately to the maintainer.
- Before proposing a release, check [links, rendering and evidence](docs-archive/VALIDATION.md). [Architecture](ARCHITECTURE.md) explains why the local reference differs from the Worker.
