# Inspection import

A single project-authored [cotton form](../docs/inspection.png) was rendered to a one-page PDF in memory. Sarvam [Document AI Parse](https://docs.sarvam.ai/doc-ai/getting-started/quickstart-api) returned HTTP 201, completed on the first status poll and supplied a download URL with HTTP 200. Elapsed time through retrieval was 5,984 ms. The [Markdown result](../docs/inspection.json) preserved the crop, symptom, location, date and pending-inspection wording. This is a smoke test. There are no measured handwriting, multipage or Indian-script OCR results.

**Review without spending** — In a synthetic worker draft open Inspection document → Load saved OCR. Verify the page, correct the three extracted fields and confirm only a matching report. Reusing the same digest in that case returns 409. Open the attachment to inspect the original text. JSON export includes the reviewed fields. The source image is available for the built-in fixture only.

**Operator workflow** — Install Pillow, requests and python-dotenv in a private environment. After checking available free credit, configure SARVAM_API_KEY privately. Run `python evaluation/parse.py --synthetic PATH` on a synthetic single-frame JPEG or PNG under 5 megapixels outside the checkout. It sends a one-page PDF, polls at most 20 times and writes JSON alongside the input. Import that JSON from the worker panel. If a request fails, check the provider job before retrying. Each new job may consume credit. The fixture generator uses Arial on Windows.

The operator script supports custom synthetic images. The extended desk accepts the single approved sample directly. Browser import accepts small JSON, not arbitrary PDFs. Fields are parsed from English labels. Client hashes are untrusted deduplication hints, not proof of provenance. The application does not create standalone document cases or verify digital signatures. [Review screen](../evidence/inspection.png).

## Direct field desk verification

A fresh Edge profile used the [deployed desk](https://krishivoice-vercel.vercel.app/desk.html) to upload the approved PNG. The server matched SHA-256, submitted it to Sarvam Parse and held the job ID against the case. The browser received pending in 1,827 ms. The subsequent status and [JSON results](https://docs.sarvam.ai/doc-ai/parse/response-format) request took 1,099 ms, excluding the three-second polling wait. Page one contained Cotton, Leaf spots, Demo farm A and 26 December 2026. The worker edited the symptom to “Leaf spots observed” and attached the evidence. After reload both supervisor and expert saw one page. [Actual review screenshot](../evidence/direct-ocr.png).

Only the exact approved fixture can incur hosted OCR charges. The saved OCR button reads the earlier operator result without contacting Sarvam. The hash protects the upload route, not the authenticity of separately imported JSON.
