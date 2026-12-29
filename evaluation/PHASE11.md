# Setup verification · 29 December 2026

A fresh clone from GitHub at dc20f84 used Windows, Node 24.13.0, Python 3.11 in a new virtual environment and a separate playwright-core 1.55.0 installation with Edge.

- Starting node scripts/local-stack.mjs returned a loopback address. Home, simulation, health and showcase returned HTTP 200. The process was then stopped.
- All 247 Node tests and 14 Python tests passed on that checkout. The reference suite emitted a Starlette warning about the httpx test client. Node warned that its SQLite API was experimental.
- The stack and language browser suites passed with mock providers. No production credentials were required.
- Clean staging succeeded. Six deployed transparency files matched the clean staged files after line-ending normalization.
- The first Phase 10 deployment smoke check returned 404 on /architecture. [Independent public checks](phase10-public.json) later passed for all four pages at two widths. The precise cause of the initial response was not established.
- Phase 11 adds one test for transient and persistent deployment mismatches. The local candidate passed 248 Node tests.

The [public screenshots](../evidence/phase10) show archived evidence. The public browser checks reserved no additional credit.
