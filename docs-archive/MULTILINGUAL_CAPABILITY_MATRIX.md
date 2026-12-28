# Language capabilities

C complete within named fixture scope, P partial, U unverified, N not implemented. Each cell ID is the row ID plus locale. One reference phrase each, no human-speaker trials. Script check means a rendered label at 360 px, not native-reader approval. Hindi microphone restart is separately verified in E5. The audio recording row requires speech in the specified language.

|Capability|Telugu te-IN|Hindi hi-IN|Tamil ta-IN|Kannada kn-IN|Malayalam ml-IN|Marathi mr-IN|Bengali bn-IN|Gujarati gu-IN|Punjabi pa-IN|Odia od-IN|Scope or gap|
|---|---|---|---|---|---|---|---|---|---|---|---|
|03-01 Language selection|C|C|C|C|C|C|C|C|C|C|Ten selector changes and corrected synthetic confirmations in Edge|
|03-02 Interface localization|P|P|P|P|P|P|P|P|P|P|Confirmation labels added. Role and navigation copy still partly English|
|03-03 Automatic language detection where supported|P|P|P|P|P|P|P|P|P|P|Opt-in unknown mode. Mock response only, no ten-language live detection|
|03-04 Audio recording|U|U|U|U|U|U|U|U|U|U|Shared microphone path. No ten-language human recordings|
|03-05 Audio upload|U|U|U|U|U|U|U|U|U|U|Shared uploader, no ten-language upload trials|
|03-06 Speech transcription|C|C|C|C|C|C|C|C|C|C|Frozen provider output only|
|03-07 Code-mixed speech handling|P|P|P|P|P|P|P|P|P|P|Optional codemix mode and mixed response contract only|
|03-08 Agricultural terminology normalization|P|P|P|P|P|P|P|P|P|P|Curated vocabulary, no native expert review|
|03-09 Structured extraction|C 3/3|C 3/3|C 3/3|C 3/3|C 3/3|C 3/3|C 2/3|C 2/3|C 3/3|C 3/3|Historical exact fields before correction|
|03-10 Evidence preservation|C|C|C|C|C|C|C|C|C|C|Historical retained quote replay|
|03-11 Clarification questions|C|C|C|C|C|C|C|C|C|C|Deterministic missing-context prompts|
|03-12 Native-language report confirmation|C|C|C|C|C|C|C|C|C|C|All thirteen localized labels and a severity correction confirmed per locale in Edge|
|03-13 Translation|C|C|C|C|C|C|C|C|C|C|English report references only. Approved-version references tested with mocks|
|03-14 Spoken report readback|C|C|C|C|C|C|C|C|C|C|Saved worker readback|
|03-15 Expert-approved spoken update|C|C|C|C|C|C|C|C|C|C|Saved farmer response. Hindi additionally exercised through browser control with local audio|
|03-16 Complete case workflow|C|C|C|C|C|C|C|C|C|C|Scripted fixture and recorded provider workflow, not a human session|
|03-17 Correct script rendering|P|P|P|P|P|P|P|P|P|P|Rendered controls at 360 px. Linguistic review outstanding|
|03-18 Language-specific evaluation evidence|C|C|C|C|C|C|C|C|C|C|Frozen scores reproduced. No new provider benchmark|

[Raw calls](../evaluation/day3.json) · [grade](../evaluation/day3-score.json) · [unseen](../evaluation/unseen-score.json). E3 exercised the selector and 30 saved clips plus the two instructional clips. E4 uses ten historical synthetic speech workflows through the Worker with a local database adapter. Confirmation facts are scripted corrections. Translation here is supervisor English reference only. Approved responses were supplied in-language, not a test of automatically translating all ten updates. Native names, prompts and guidance do not translate the entire UI. Mixed text and 50 supplied-span tests exercise validation only. Microphone and file paths are shared. No per-language human file, dialect or code-mixed speech pass inferred.
