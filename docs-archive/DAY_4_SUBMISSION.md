# Day 4 submission kit · Codorithm

**KrishiVoice · From Field Voice to Field Action.**

Sarvam AI Year-End Hackathon 2026 · Open Initiative · Drafts only

## Leaderboard update

We shipped a revised public judge sandbox for KrishiVoice. A field worker can save an observation offline, check quoted evidence and follow the case through inspection, expert approval, farmer acknowledgement and reopening. The workspace now prioritizes overdue reports and filters by territory. All 65 regression tests passed locally. The lab links eleven Sarvam workflows, including one persisted Samvaad simulator case, a reviewed Hindi-to-Telugu dub and a controlled Cowork report. We tested ten languages with synthetic speech. Scores remain 28/30 familiar fields and 4/6 on two unseen reports. No field impact or leaderboard points claimed.

[Try the desk](https://krishivoice-vercel.vercel.app/desk.html) · [Open the lab](https://krishivoice-vercel.vercel.app/lab.html) · [Review source](https://github.com/balapraharsha/krishivoice)

## X drafts

1. A worker records a crop observation offline. What happens after a browser restart? KrishiVoice recovered the draft and kept it through a simulated outage. We tested the retry path in Edge with synthetic audio. https://krishivoice-vercel.vercel.app/
2. An assistant said a report was saved. The database disagreed. Three Samvaad runs returned HTTP 422 before the fourth conversation created one persistent case. The trace and fix are public. https://github.com/balapraharsha/krishivoice/blob/main/evaluation/samvaad-v4.md
3. Ten Indian languages, 30 playable clips. KrishiVoice extracted 28/30 fields on familiar synthetic reports and 4/6 on two unseen reports. Listen to the examples and inspect the mistakes. https://krishivoice-vercel.vercel.app/lab.html
4. Five reports on a map can include repeat visits to one farm. KrishiVoice counts distinct farms with matching crop and symptom evidence before suggesting inspection. A human decides what happens next. https://krishivoice-vercel.vercel.app/desk.html

## LinkedIn

What would make a field voice note useful to the next person on an agricultural team?

At Codorithm we built KrishiVoice around a case that keeps the original wording, corrections, assignment and approved response together. A supervisor can review a possible cluster, an expert can record an inconclusive finding, and the farmer role can reopen a resolved report.

One lesson came from the Samvaad simulator. Behavioral checks passed while three tool calls failed. We changed the contract and verified the fourth conversation by checking the persisted observations and audit events. The evidence lab also shows why familiar examples are insufficient. We saw 28/30 exact fields on ten development scripts and 4/6 on two unseen scripts.

These are synthetic engineering results. Our next step is a consented comparison with agricultural staff, measuring correction time and missing information. Explore the public demo at https://krishivoice-vercel.vercel.app/

## Discord

Codorithm’s Day 4 build is available at https://krishivoice-vercel.vercel.app/desk.html. Choose Hindi and Try synthetic case, then switch roles to inspect the handoffs. The lab includes 30 language clips and a two-clip dubbing comparison. Feedback on the supervisor queue and offline recovery would help. Please use invented data only.

## Presentation outline

1. A rice observation, the Guntur survey and the limits of that evidence.
2. Live recording path and offline draft recovery. Show a prepared case if connectivity fails.
3. Worker correction, distinct-farm inspection leads and the supervisor decision.
4. Expert review, approved text, acknowledgement and reopening.
5. Sarvam architecture. Separate native APIs, operator scripts, simulated calls and external workspaces.
6. Benchmarks, authentication boundaries, failures and the proposed pilot.

## Day 5 submission checklist

- [ ] Recheck the organizer portal for deadline, track, reuse disclosure, eligibility and accepted evidence formats.
- [ ] Check main, the green regression run, public links and audio in a fresh browser. Keep the recorded fallback available.
- [ ] Verify credit availability before any new billable demonstration. Use no real personal data.
- [ ] Record the [90-second walkthrough](../DEMO_SCRIPT.md) with clear labels for saved media, simulation and the judge role selector.
- [ ] Finish slides and captions. Ask a consenting native speaker to review the selected wording if available.
- [ ] Attach the repository, website, lab and final video. Include [prior work](../BASELINE.md), limitations and [validation](../DAY_4_VALIDATION_REPORT.md).
- [ ] Review the final claims and obtain authorization for submission and each external post. Save actual receipts. Do not self-award a status or points.
