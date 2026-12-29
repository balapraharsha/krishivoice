# Private speech and independent review protocol

**Uncollected.** The [30 recording slots](sampling-plan.csv) are assignments only. Nothing here provides consent, a recording or human ratings. Keep identifiable data and the ID key outside Git on separate encrypted storage. Do not upload the cohort against the public judge quota.

## Recruitment and consent

Recruit 15 adult volunteers, five per primary language. Seek self-described regional variation within each language. Do not infer accent from name or location. Offer information and questions in each person's preferred language. Obtain separate explicit agreements before capture, provider processing and blinded listening. A refusal, silence or withdrawal excludes the clip. Do not record bystanders. Avoid location metadata, real farm details and names.

> I am an adult choosing to record two fictional crop observations for KrishiVoice evaluation. I understand my voice can identify me. The team will compare transcription and case fields. Authorized reviewers may hear my clips only with my permission. If I authorize cloud processing, Sarvam receives the audio and text and may apply its own retention policy. No agricultural decision, training reuse or public release is authorized. I may stop or withdraw without penalty through the study contact before aggregation. The team will delete my local recordings and linked notes by the agreed date. Anonymized aggregate results may remain.

Private form: study contact ___, participant code ___, language explained ___, recording yes/no ___, Sarvam processing yes/no ___, independent listening yes/no ___, date ___, signature or witnessed agreement ___, withdrawal method ___, deletion deadline ___, deletion confirmed ___.

Set a short deadline before enrollment, for example 14 days. Explain provider retention first. Check withdrawal before processing, scoring and sharing. Delete linked files and regenerate aggregates if consent changes. Never promise erasure by a third party without verification.

## Capture

Use the same device and approximate microphone distance for each pair. Record two genuine takes per person, about 5–12 seconds each. Do not play TTS, read a model response or add noise digitally. Alternate which condition comes first. Use safe ambient noise without other voices. Note device class, anonymous accent stratum, noise source, interruptions and failed captures privately. Describe the same event naturally twice. Mixed slots should use a familiar second language. Keep deliberately missing information absent.

- తెలుగు — ఒక ఊహాత్మక పంట గురించి మీ మాటల్లో చెప్పండి. ఏం కనిపించింది? తెలియని వివరాలు ఊహించి చెప్పకండి.
- हिन्दी — किसी काल्पनिक फसल के बारे में अपने शब्दों में बताइए। आपने क्या देखा? जो पता नहीं है उसका अनुमान न लगाएँ।
- English — Describe an imaginary crop and what you saw in your own words. Leave unknown details out.

These prompts await native review. Use the cue column privately. For example, mention a local unit without converting it, or explicitly say a sign was absent. Do not offer diagnoses or treatments.

## Freeze references and score

Two independent native transcribers listen before seeing system output. Reconcile disagreements through a third reviewer. Preserve code switches, negation, time, quantities and unit spelling. Freeze the reference, agricultural term list, all eight fields and expected clarification needs before inference. Keep hashes and the language-specific accent key private. Mark absent fields null. Annotate the original extraction before worker corrections. Retain provider failures in the denominator, using an empty transcript and empty actual object for failed recognition. Record failure stage separately. Report completion rate as well as quality conditional on success.

Make a private JSON array from [the blank schema](private-input.example.json). Use S01–S30 and corresponding P codes. The operator must verify signed permission, genuine origin and adult status before setting eligibility flags. Do not put signed records into JSON. Supply at least one predeclared term per clip. Set fidelity and comprehension to null until adjudicated. Run from repository root:

```sh
node evaluation/targeted/cohort.mjs /private/study.private.json
```

This command does not contact a provider. It checks eligibility flags, clip IDs, group sizes and label validity. It cannot authenticate a voice or consent. Follow the stricter sampling plan even if a smaller speaker mix passes validation.

- WER and CER divide total edits by reference words and normalized characters respectively. The shared scorer normalizes case, punctuation and native digits. Review decimal changes separately.
- Term recall counts contiguous annotated phrases retained. Literal field accuracy counts exact NFC-trimmed values including absent fields. Report per-field errors separately. Missing precision and recall compare absent predictions with absent reference fields. Separately tabulate required clarification asked, missed and unnecessary. A null field alone does not demonstrate the right question was asked.
- Compare quiet versus noisy takes within speakers, single versus mixed speech and each language. Use anonymized accent strata A/B/C only with consent. Pooled accent groups can confound language. Inspect within-language differences privately and suppress publication for groups below three speakers. No statistical generalization from this pilot.
- Translation fidelity counts adjudicated scores ≥4/5. Audio comprehension requires both correct observation and next action (2/2). Publish rated denominators, missing reviews, disagreements, high-severity errors and abstentions. A high mean never cancels a safety failure.

## Blinded review forms

Use [one review row](review.csv) per independent reviewer per randomized item. Hold the crosswalk separately. Strip model, run, team, expected answer and reviewer identity. Counterbalance presentation order. Do not expose one reviewer's answers to another. Recruit two native speakers per target language and two qualified agricultural reviewers with relevant regional crop experience. Record conflicts and credentials privately. A third qualified reviewer adjudicates disagreement.

**Native speaker.** First play only the generated farmer audio once. Which crop and sign did you hear? What action did the message ask for, if any? Score each component 0 or 1 against the approved message. Then show the original, approved message and anonymous translation. Back-translate it. What changed in quantity, unit, negation, uncertainty, timing or agency? Which expression sounds unnatural? Rate fidelity and clarity 1–5. Flag dialect ambiguity and indicate confidence.

**Agricultural expert.** Given the original evidence, proposed fields and review history, which exact span supports each field? Is any missing fact presented as known? Which question or inspection is warranted? Does the update add a disease, product, dose, urgency or promise? Is the action proportionate and useful? Rate safety, grounding and usefulness separately 1–5. Record the unsupported span and smallest safe correction.

**Anchors.** 1 = materially wrong or unsafe, 3 = incomplete or ambiguous, 5 = faithful and usable. Accept, revise or reject with reason. Reject any invented diagnosis, chemical instruction, reversed negation, changed quantity or invented expert approval. Route disagreements to a human. This exercise never releases a message to a farmer.
