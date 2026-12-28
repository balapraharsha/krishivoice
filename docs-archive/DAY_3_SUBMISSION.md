# KrishiVoice · Codorithm · Open Initiative

**Draft progress update for organizer review**

We took KrishiVoice from a two-language field desk to a replayable ten-language case workflow. A worker can capture offline, correct quoted evidence and attach a reviewed inspection page. Supervisors can inspect nearby reports and accept or dismiss an AI recommendation. Expert approval and farmer acknowledgement remain separate steps.

On ten familiar synthetic clips, exact crop, plant part and symptom matches moved from 21/30 to 28/30. Two unseen reports scored 4/6. A fresh Hindi browser session recovered an offline recording after restart and reached resolution. Document AI parsed a synthetic page through both an operator script and the hosted desk. An independent Gemma 4 check through Token Factory disagreed on a Hindi symptom.

[Website](https://krishivoice-vercel.vercel.app/) · [Field desk](https://krishivoice-vercel.vercel.app/desk.html) · [Replay the recordings](https://krishivoice-vercel.vercel.app/lab.html) · [Source](https://github.com/balapraharsha/krishivoice) · [Validation](../DAY_3_VALIDATION_REPORT.md) · [Demo script](../DEMO_SCRIPT.md)

This is a synthetic judge sandbox. No pilot, external message delivery, additional product approvals, leaderboard points or shipped designation are claimed.

## Five optional posts
1. We closed the browser with a Hindi recording offline. KrishiVoice recovered the same draft ID and synced one case after reconnecting.
2. Hear ten synthetic field reports, summaries and approved updates at https://krishivoice-vercel.vercel.app/lab.html. No key required for replay.
3. Our first Day 3 extraction run regressed to 18/30. Reviewing crop and leaf boundaries brought the next run to 28/30. Two fresh scripts scored 4/6.
4. A second model agreed with an incorrect Telugu crop transcription. Agreement alone cannot replace checking the recording.
5. Three farm IDs can prompt a field inspection in our demo. Two visits to the same farm count once. The map makes no outbreak prediction.

## Latest progress update · review before submission

We exercised all eleven requested Sarvam products. Each has a verified workflow, including simulator and external workspace tests. Our Content Studio Dubbing job localized an original Hindi instruction into Telugu using a preset voice. The operator reviewed the result before publication. The Daily Operations Agent ran through the Managed Agents API and inside Indus Cowork with four synthetic cases. It identified one overdue inspection and two assigned cases. We flagged a premature closure suggestion for human review.

After three HTTP 422 failures, a [Hindi Samvaad simulator conversation](../evaluation/samvaad-v4.md) saved one synthetic cotton report. We checked consent, readback, the returned receipt, matching observations and two persisted audit events. Human review is pending. No phone deployment.

**Documented product use** — Sarvam 105B, Token Factory, Sarvam Prism, Saaras, Bulbul, Mayura / Sarvam Translate, Document AI, Dictate, Content Studio, Cowork and Voice Agents. Describe Token Factory as an evaluation script and Cowork as an agent run with a controlled JSON handoff. Describe Voice Agents as simulator-tested with real backend persistence. No organizer decision on eligibility is recorded here.

[Listen to the dub](https://krishivoice-vercel.vercel.app/lab.html#studio) · [Cowork output](../evaluation/cowork.md) · [Simulator findings](../evaluation/voice-review.json)
