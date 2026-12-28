# Consented speech evaluation

No human results have been collected. Use 2–4 adults willing to contribute at least five Hindi and five Telugu clips total. Ask separately about publication. A test agreement alone never permits public audio.

## Read this before recording

“I am an adult. I volunteer to record a fictional crop observation. I understand that Sarvam will receive my voice for transcription and extraction. KrishiVoice stores the report temporarily. I can decline or stop. Only anonymous scores may be shared. My voice and transcript may not be published. I understand that the team can delete its copy and cannot guarantee deletion of copies held under Sarvam’s separate retention policy.”

Confirm agreement in a language the speaker understands. Keep the consent record outside the repository. Offer withdrawal through the organizer before aggregation. Never record somebody who declines.

## Procedure

1. Use fictional situations. Exclude names, identifiable voices in the background, contact details, farm identifiers and coordinates. Ask for a crop and a visible sign. Vary speaking rate and include one number, one code-mixed clip and one noisy setting per language. Do not supply model-generated scripts.
2. Record 4–20 seconds. Keep local files outside Git. With the speaker, write the verbatim reference and freeze literal crop and symptom labels before inference. Use anonymous clip IDs. Record incomplete reports separately and test that they stop for clarification.
3. Check the authorized balance first. In the Live Sandbox, submit with permission. Save the uncorrected transcript and extracted quotes before editing. Enter an empty transcript and empty actual object for provider failure. Keep failures in the denominator. Delete the private session and local audio once checked.
4. Score a private JSON array with `node scripts/speech-score.mjs PATH`. Use objects like the synthetic example below. Do not reuse it as human data.

```json
[{"id":"S01","lang":"te-IN","consent":true,"reference":"వరి ఆకులు పసుపు","transcript":"వరి ఆకులు పసుపు","expected":{"crop":"వరి","symptoms":"ఆకులు పసుపు"},"actual":{"crop":"వరి","symptoms":"ఆకులు పసుపు"}}]
```

WER is word edits divided by total reference words after NFC normalization, case folding, punctuation removal and conversion of Devanagari and Telugu digits. Crop and symptom scores use exact normalized strings. Numeric cases compare ordered digit strings including decimal separators. Spoken number words require manual checking. Inspect every error with a native speaker. Publish only aggregate results and non-identifying failure categories.
