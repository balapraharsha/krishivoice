# Documentation release checks

[README](../README.md) · [Gallery](../evidence/showcase/README.md) · [Historical validation](DAY_3_VALIDATION_REPORT.md)

Application baseline **b45fd4c**. The release updates documentation, repository artwork, developer configuration and CI. It does not add provider executions. Earlier evidence retains its original scope.

| Check | Result | Boundary |
|---|---|---|
| Clean install | Cloned public main, Python 3.11.9 venv, pinned requirements, Uvicorn on loopback port 8180. Home, list and sample POST returned 200. SQLite created a received case. | FastAPI reference, no live key |
| Regression | 13 Python and 43 JavaScript tests passed. Node 24.13.0 built the Worker and checked its syntax. | Local run. [GitHub Actions](https://github.com/balapraharsha/krishivoice/actions) reports remote status separately |
| Score replay | Day 2 scored 21/30. Day 3 familiar scored 28/30. Two unseen scripts scored 4/6. No score file changed. | Replayed saved provider responses |
| Web application | Edge loaded all 30 language samples with positive duration. Prepared case reached resolution and survived reload. | Deployed Vercel sandbox. Saved OCR used for the new capture. [Direct Parse evidence](DOCUMENT_AI_EVALUATION.md) predates this pass |
| Artwork and layout | Inspected [banner](../evidence/showcase/banner.svg), [social preview](../evidence/showcase/social.png) and ten deployed views. Rendered Markdown at 375 and 1280 CSS pixels with working images and no page overflow. | Local Markdown preview with scrollable tables. Mobile emulation is not a physical phone test |
| Diagrams | All eight parsed and rendered to SVG using Mermaid in Edge. | One in the README and seven in [architecture](../ARCHITECTURE.md) |
| Evidence review | [Original Guntur abstract](https://indianjournals.com/article/ijfs-16-4-007), [product register](../SARVAM_INTEGRATIONS.md), [simulator readback](../evaluation/samvaad-v4.md) and [persistence record](../evaluation/samvaad-persistence.json) checked. | No native-speaker, organizer or field validation inferred |

The first external link pass returned HTTP 200 for 42 distinct public destinations after redirects. That checks reachability only. Restricted services may require sign-in. Relative Markdown links were checked against repository files. Credential review compares tracked files and Git history with private environment values and token patterns. This cannot exclude every possible disclosure.

See [contributor checks](../CONTRIBUTING.md) for reproduction. The [security model](../SECURITY.md) describes the remaining production limits.


[Day 4 validation](DAY_4_VALIDATION_REPORT.md) supersedes the regression count and browser measurements above. The baseline checks remain a historical record.
