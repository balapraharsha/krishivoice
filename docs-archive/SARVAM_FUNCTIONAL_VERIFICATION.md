# [Release closure](CLOSURE.md)

Eleven extended sandbox workflows now have execution evidence. Four advisory routes and twenty translations were exercised live. The historical limitations below describe earlier releases.

# Sarvam functional verification

## Sprint outcome

Eleven recorded product workflows remain available for review. Nine meet the stricter criteria. Prism now retains the model route, original source and local reasons for contradiction, unsupported correction, missing or uncertain evidence. Mayura now retains actor, target, version, drafts and approval linkage. A translated reference never replaces the approved message. [Worker tests](../worker.test.mjs) used controlled responses. Both requirements remain partial pending live evidence. No new provider charge was authorized or consumed.

Saaras v4 [transcription options](https://docs.sarvam.ai/api-reference/speech-to-text/transcribe) support unknown language and codemix. The Workspace exposes both as optional choices, keeping the chosen language as fallback for unrecognized codes. Contract tests exercise a mixed Odia response and retry. This does not measure detection accuracy.

## Baseline evidence

E1 ran local contracts. E4 checked saved artifacts. No live inference was purchased or repeated. Historical provider evidence supports bounded exercises only. The Lab publishes saved results.

|Product / type|Implementation and access|Provider / persistence|Failure handling / test name|Evidence and boundary|
|---|---|---|---|---|
|105B · native|worker.mjs handle L267,395 · desk.html worker sync / supervisor brief / lab.html|v2/chat/completions → facts and focus|Malformed JSON retried or refused · Concurrent submissions|[artifact](../evaluation/day3.json) · 13 nullable strings, no real-farm benchmark|
|Token Factory · operator|evaluation/compare.mjs top-level · operator script / lab.html|v2/chat/completions gemma4 → two field comparisons|literal span filter, no recovery suite · no dedicated provider test|[artifact](../evaluation/compare.json) · Offline comparison only, no desk inference|
|Prism · native|worker.mjs handle L426 · desk.html supervisor review / lab.html|v2/systemone → review route|invalid choices rejected · Prism outage|[artifact](../evaluation/day3.json) · advisory routing, no general consistency score|
|Saaras · native|worker.mjs handle L249 · desk.html worker sync / lab.html|speech-to-text → source and audio|outbox retained · Outage releases|[artifact](../evaluation/day3.json) · v4, selected language|
|Bulbul · native|worker.mjs handle L452 · desk.html worker / farmer voice / lab.html|text-to-speech → kv_voice|text fallback · Farmer receives|[artifact](../evaluation/day3.json) · v3, no transport receipt|
|Dictate · native|worker.mjs handle L307 · desk.html worker dictate / lab.html|v2/dictate → inspection notes|degraded response refused · Dictate degraded|[artifact](../evidence/dictation.png) · four clips max, no inspection audio archive|
|Mayura · native|worker.mjs handle L435 · desk.html supervisor / expert translate / lab.html|translate → translations|quantity flags and refusal · Translation error|[artifact](../evaluation/day3.json) · English reference tested across ten, approved update translation coverage incomplete|
|Document AI · native|worker.mjs handle L333 · desk.html worker parsePage / lab.html|doc-ai/v1/job/parse → page job and extracted text|resume with job ID · Document job|[artifact](../evidence/direct-ocr.png) · single English PNG under 220001 bytes, base64 below 300000 characters|
|Voice Agents · simulator|worker.mjs handle L60 / evaluation/samvaad.py · worker grant + simulator / lab.html|/api/intake → received + draft and confirm events|403, 409 and 422 · Samvaad readback|[artifact](../evaluation/samvaad-persistence.json) · single Hindi simulator receipt, no telephone|
|Content Studio · operator|evaluation/dub.py main · operator + Lab studio / lab.html|Dubbing jobs → approved WAV pair|job status checks · no automated job retry test|[artifact](../evaluation/dubbing.json) · one Hindi to Telugu example only|
|Cowork · operator|evaluation/operations.py main · operator + Lab operations / lab.html|Managed Agents and Cowork → four references and report|manual rejection of premature closure · Manual recommendations|[artifact](../evaluation/operations.json) · operator exchange, no automatic scheduling|

See [simulator trace](../evaluation/samvaad-v4.md), [Cowork record](../evaluation/cowork.md), [OCR evaluation](DOCUMENT_AI_EVALUATION.md) and [API register](../SARVAM_INTEGRATIONS.md). The simulator submitted one atomic confirmed draft. Worker confirmation is separate. Three prior 422 attempts cannot count as cases. No organizer approval inferred.
