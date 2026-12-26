# KrishiVoice · Codorithm · Open Initiative

**Draft progress update for organizer review**

We took KrishiVoice from a two-language field desk to a replayable ten-language case workflow. A worker can capture offline, correct quoted evidence and attach a reviewed inspection page. Supervisors can inspect nearby reports and accept or dismiss an AI recommendation. Expert approval and farmer acknowledgement remain separate steps.

On ten familiar synthetic clips, exact crop, plant part and symptom matches moved from 21/30 to 28/30. Two unseen reports scored 4/6. A fresh Hindi browser session recovered an offline recording after restart and reached resolution. Document AI parsed one synthetic page through an operator script. An independent Gemma 4 check through Token Factory disagreed on a Hindi symptom.

[Website](https://krishivoice-vercel.vercel.app/) · [Field desk](https://krishivoice-vercel.vercel.app/desk.html) · [Replay the recordings](https://krishivoice-vercel.vercel.app/lab.html) · [Source](https://github.com/balapraharsha/krishivoice) · [Validation](DAY_3_VALIDATION_REPORT.md) · [Demo script](DEMO_SCRIPT.md)

This is a synthetic judge sandbox. No pilot, external message delivery, additional product approvals, leaderboard points or shipped designation are claimed.

## Five optional posts
1. We closed the browser with a Hindi recording offline. KrishiVoice recovered the same draft ID and synced one case after reconnecting.
2. Hear ten synthetic field reports, summaries and approved updates at https://krishivoice-vercel.vercel.app/lab.html. No key required for replay.
3. Our first Day 3 extraction run regressed to 18/30. Reviewing crop and leaf boundaries brought the next run to 28/30. Two fresh scripts scored 4/6.
4. A second model agreed with an incorrect Telugu crop transcription. Agreement alone cannot replace checking the recording.
5. Three farm IDs can prompt a field inspection in our demo. Two visits to the same farm count once. The map makes no outbreak prediction.

## Extended release update

KrishiVoice now has eight live-tested Sarvam product paths. We added a separate Dictate workflow for field inspections and moved the synthetic Document AI test into the public desk. The Hindi clip became a saved, reviewed inspection. The cotton form became editable evidence. Both appeared in the supervisor and expert views after reload.

[Inspection evidence](evidence/dictation.png) · [Document review](evidence/direct-ocr.png) · [Integration register](SARVAM_INTEGRATIONS.md)

**Product selections supported by this repository** — Sarvam 105B, Token Factory (Gemma 4 comparison), Sarvam Prism, Saaras, Bulbul, Mayura / Sarvam Translate, Document AI and Dictate. Select only where the corresponding option is available and the organizer accepts the documented use. Token Factory is an evaluation path. Leave Voice Agents, Content Studio and Cowork unselected. No submission has been sent.
