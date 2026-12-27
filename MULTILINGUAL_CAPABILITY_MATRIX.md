# Language capabilities

C complete within named fixture scope, P partial, U unverified, N not implemented. Each cell ID is the row ID plus locale. One reference phrase each, no human-speaker trials. Script check means a rendered label at 360 px, not native-reader approval. Hindi microphone restart is separately verified in E5. The audio recording row requires speech in the specified language.

|Capability|Telugu te-IN|Hindi hi-IN|Tamil ta-IN|Kannada kn-IN|Malayalam ml-IN|Marathi mr-IN|Bengali bn-IN|Gujarati gu-IN|Punjabi pa-IN|Odia od-IN|Scope or gap|
|---|---|---|---|---|---|---|---|---|---|---|---|
|03-01 Language selection|C|C|C|C|C|C|C|C|C|C|E3 / E4|
|03-02 Interface localization|P|P|P|P|P|P|P|P|P|P|English role, field labels and review controls remain|
|03-03 Automatic language detection where supported|N|N|N|N|N|N|N|N|N|N|language_code is forced to the selected value|
|03-04 Audio recording|U|U|U|U|U|U|U|U|U|U|Mic recovery tested once, not ten spoken inputs|
|03-05 Audio upload|U|U|U|U|U|U|U|U|U|U|No per-language upload/restart checks|
|03-06 Speech transcription|C|C|C|C|C|C|C|C|C|C|E3 / E4|
|03-07 Code-mixed speech handling|P|P|P|P|P|P|P|P|P|P|Code-mixed text replay only. No mixed speech result|
|03-08 Agricultural terminology normalization|P|P|P|P|P|P|P|P|P|P|Small hand-coded alias set without expert assessment|
|03-09 Structured extraction|C 3/3|C 3/3|C 3/3|C 3/3|C 3/3|C 3/3|C 2/3|C 2/3|C 3/3|C 3/3|E3 / E4|
|03-10 Evidence preservation|C|C|C|C|C|C|C|C|C|C|E3 / E4|
|03-11 Clarification questions|C|C|C|C|C|C|C|C|C|C|E3 / E4|
|03-12 Native-language report confirmation|P|P|P|P|P|P|P|P|P|P|Localized buttons and audio, English field editing labels|
|03-13 Translation|C|C|C|C|C|C|C|C|C|C|Supervisor English only, not all approved responses|
|03-14 Spoken report readback|C|C|C|C|C|C|C|C|C|C|E3 / E4|
|03-15 Expert-approved spoken update|C|C|C|C|C|C|C|C|C|C|E3 / E4|
|03-16 Complete case workflow|C|C|C|C|C|C|C|C|C|C|E3 / E4|
|03-17 Correct script rendering|P|P|P|P|P|P|P|P|P|P|Ten labels fit 360 px, conjuncts and reader comprehension not reviewed|
|03-18 Language-specific evaluation evidence|C|C|C|C|C|C|C|C|C|C|E3 / E4|

[Raw calls](evaluation/day3.json) · [grade](evaluation/day3-score.json) · [unseen](evaluation/unseen-score.json). E3 exercised the selector and 30 saved clips plus the two instructional clips. E4 uses ten historical synthetic speech workflows through the Worker with a local database adapter. Confirmation facts are scripted corrections. Translation here is supervisor English reference only. Approved responses were supplied in-language, not a test of automatically translating all ten updates. Native names, prompts and guidance do not translate the entire UI. Mixed text and 50 supplied-span tests exercise validation only. Microphone and file paths are shared. No per-language human file, dialect or code-mixed speech pass inferred.
