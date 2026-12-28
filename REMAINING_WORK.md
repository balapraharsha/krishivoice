# Open requirements after the sprint

[Historical priorities and estimates](REQUIREMENTS_GAP_ANALYSIS.md) are baseline only. [Current evidence](SPRINT_VERIFICATION.md).

## Original roadmap · 74

|ID|Priority|Requirement|Status|Remaining boundary|
|---|---|---|---|---|
|20-10|P0|Confirm official track|BLOCKED|Organizer ruling not supplied|
|20-11|P0|Confirm prior-work eligibility|BLOCKED|No organizer receipt|
|20-14|P0|Submit before deadline|UNVERIFIED|No final receipt|
|13-01|P1|Authentication|PARTIAL|Optional pre-provisioned keys tested locally, public desk is a judge session|
|13-22|P1|Sensitive-data minimization|PARTIAL|Audio, location and transcript retained, no verified minimization policy|
|19-08|P1|Block unverified symptom-to-diagnosis promotion|PARTIAL|Separate observation-only decision and lexical safeguards. Free-text reviewers can still use unrecognized diagnostic language. Require domain review before unrestricted use.|
|20-07|P1|Record final end-to-end demo|NOT IMPLEMENTED|Script only|
|20-08|P1|Complete presentation|PARTIAL|Outline only|
|02-03|P2|Prism · review route|PARTIAL|Prism local routing and deterministic consistency reasons tested. No new live assessment.|
|02-07|P2|Mayura · translations|PARTIAL|Versioned references and editable translations tested with mocks. No ten-language live run.|
|03-02|P2|Interface localization|PARTIAL|English role, field labels and review controls remain|
|03-03|P2|Automatic language detection where supported|PARTIAL|Saaras unknown mode now opt-in, response and fallback implemented. Live detection not verified.|
|03-07|P2|Code-mixed speech handling|PARTIAL|Optional codemix request tested locally. No human mixed speech test.|
|03-08|P2|Agricultural terminology normalization|PARTIAL|Small hand-coded alias set without expert assessment|
|04-06|P2|Observation dates|PARTIAL|Free time string and optional observed map date only|
|04-09|P2|Quantities and units|PARTIAL|Area and unit fields only, no general quantities|
|04-10|P2|Farmer-reported severity|UNVERIFIED|Severity scoring tested, no per-language severity extraction benchmark|
|04-12|P2|First-hand versus forwarded observations|PARTIAL|Origin string and forwarded text probe, no independent first-hand classification test|
|07-13|P2|Field worker territories|PARTIAL|Server roster uses configurable zone memberships. North and South are synthetic latitude zones.|
|07-14|P2|Pending inspection visualization|NOT IMPLEMENTED|Session markers now label assigned inspections. No dedicated pending-only filter or independent field test.|
|07-15|P2|Expert-verified findings|PARTIAL|Scenario and status logic only, no verified field evidence|
|07-17|P2|Urgency indicators|NOT IMPLEMENTED|Priority reason rendered on session markers. No independent high-severity browser fixture.|
|07-19|P2|Missing coordinate handling|PARTIAL|Missing coordinates excluded, no dedicated missing-location map layer|
|08-09|P2|Follow-up task recommendations|PARTIAL|Focus and manually imported tasks only|
|08-12|P2|Approved farmer update preparation|PARTIAL|Human-authored response, no grounded draft generator|
|12-01|P2|Field representative|PARTIAL|Worker can record and inspect, no worker assignment inbox|
|12-02|P2|Supervisor|PARTIAL|Agenda and assignment but no workload or escalation engine|
|12-03|P2|Agronomist|PARTIAL|Expert decisions use shared judge roles, no verified agronomist identity|
|12-04|P2|Farmer|PARTIAL|Farmer gets approved text and status, intake needs worker or simulator|
|13-17|P2|Background retries|NOT IMPLEMENTED|No durable retry worker|
|13-20|P2|Credential hygiene|PARTIAL|Sample and tracked scan only. No rotation validation|
|13-26|P2|Rollback capability|PARTIAL|Release tags, no restore drill|
|13-27|P2|Separation of judge data and real records|PARTIAL|Synthetic instructions and mode switch, no real tenant trial|
|14-01|P2|50 multilingual extraction scenarios|PARTIAL|12 unique speech inputs, 50 supplied-span replays do not test model extraction|
|14-15|P2|Unsupported field generation rate|PARTIAL|0 ungrounded retained spans. Discarded raw model proposals are not counted|
|14-18|P2|Latency distribution|PARTIAL|Medians and raw samples, no tail report|
|14-19|P2|Duplicate creation rate|UNVERIFIED|One concurrent pair, no aggregate duplicate metric|
|14-20|P2|Offline recovery rate|UNVERIFIED|One restart, no multi-run rate|
|14-21|P2|Authorization violations|UNVERIFIED|Negative tests without a violation-rate denominator|
|14-22|P2|Cost per completed case|PARTIAL|Reservations only, no billing reconciliation|
|14-23|P2|Human approval enforcement|PARTIAL|Guards tested but no aggregate enforcement metric|
|19-05|P2|Per-field extraction model version|PARTIAL|Each confirmed revision includes the model alias and parser identifier. Provider snapshot revision unavailable.|
|19-07|P2|Authorized expert-reviewed vocabulary|PARTIAL|Hand-coded terms only. No expert sign-off|
|19-11|P2|Deduplicate repeat reports|PARTIAL|Repeated reports still visible. Distinct-farm counts exclude repeat farm IDs|
|19-13|P2|Identify remaining unverified cluster evidence|PARTIAL|Verified count only, no outstanding evidence list|
|19-16|P2|Dashboard bound to actual outputs|PARTIAL|Day 2 results snapshot, hardcoded Lab bars. No dynamic scorecard|
|19-17|P2|Median full processing latency|PARTIAL|Endpoint medians only|
|19-20|P2|Verify free allowance before new live tests|UNVERIFIED|No current account balance check. No new spend|
|19-26|P2|Verified intervention|PARTIAL|Expert decision and optional note, no proof of real inspection|
|19-27|P2|Silence transcription challenge|UNVERIFIED|No silence-scored result|
|19-28|P2|Noise transcription challenge|UNVERIFIED|No noise-scored result|
|19-29|P2|100 or more meaningful scenarios|PARTIAL|No deduplicated 100-scenario result|
|19-80|P2|Approve localized update translation|PARTIAL|Translation records retain reference version. Delivery stays restricted to original approved text.|
|20-01|P2|Freeze final scope|UNVERIFIED|No final signed scope freeze|
|20-02|P2|Close high-impact defects|PARTIAL|Printing and dispatch addressed. Safety and participant evidence remain open.|
|20-03|P2|Clean public installation|PARTIAL|Build on clone, dependencies reused|
|20-05|P2|Verify all product and language claims|PARTIAL|Evidence replay only, no fresh external calls|
|20-06|P2|Finalize documentation|PARTIAL|Print boundary outstanding|
|20-09|P2|Audit history for unauthorized data|PARTIAL|Secret scan and sample inspection do not establish all rights|
|20-12|P2|Five-day genuine commit streak|PARTIAL|Four author dates in baseline|
|20-13|P2|Publish Day 5 posts|UNVERIFIED|No publication receipts|
|20-18|P2|25 qualifying posts|UNVERIFIED|No 25 receipts|
|20-22|P2|Day 1 · Five milestone posts published|UNVERIFIED|Draft ≠ public receipt|
|20-23|P2|Day 1 · Deployment evidence|PARTIAL|Historic reports only. Current alias independently tested|
|20-26|P2|Day 2 · Five milestone posts published|UNVERIFIED|Draft ≠ public receipt|
|20-27|P2|Day 2 · Deployment evidence|PARTIAL|Historic reports only. Current alias independently tested|
|20-30|P2|Day 3 · Five milestone posts published|UNVERIFIED|Draft ≠ public receipt|
|20-31|P2|Day 3 · Deployment evidence|PARTIAL|Historic reports only. Current alias independently tested|
|20-34|P2|Day 4 · Five milestone posts published|UNVERIFIED|Draft ≠ public receipt|
|20-35|P2|Day 4 · Deployment evidence|PARTIAL|Historic reports only. Current alias independently tested|
|16-06|P3|Matched manual versus KrishiVoice reporting test|NOT IMPLEMENTED|No matching behaviour found in the audited tree|
|16-07|P3|Actual reporting duration measurements|NOT IMPLEMENTED|No matching behaviour found in the audited tree|
|16-08|P3|Correction and rework measurements|NOT IMPLEMENTED|No matching behaviour found in the audited tree|
|16-10|P3|Agricultural organization pilot|DEFERRED|Outside the judge release. No implementation evidence|

## Additional audit criteria · 115

|ID|Priority|Requirement|Status|Remaining boundary|
|---|---|---|---|---|
|19-74|P0|Registered intake eligibility|BLOCKED|No registration record available to auditor. This does not mean ineligible|
|05-12|P1|Original observation timestamps|NOT IMPLEMENTED|Recording start and file import survive retries. User-observed date remains separate.|
|13-23|P1|Consent management|PARTIAL|Consent dialogs and guided confirmations, no separate retained consent ledger for recordings|
|13-24|P1|Data deletion|PARTIAL|Judge reset and expiry, no granular erasure log|
|03-04|P2|Audio recording|UNVERIFIED|Mic recovery tested once, not ten spoken inputs|
|03-05|P2|Audio upload|UNVERIFIED|No per-language upload/restart checks|
|03-17|P2|Correct script rendering|PARTIAL|Ten labels fit 360 px, conjuncts and reader comprehension not reviewed|
|04-07|P2|Observation duration|PARTIAL|Duration shares untyped time|
|04-11|P2|Farmer-reported suspected cause|NOT IMPLEMENTED|No suspected-cause key|
|04-15|P2|Location precision|PARTIAL|Text precision and separate GPS radius, no reconciliation|
|05-04|P2|Local case drafts|PARTIAL|Audio envelope only, no offline editable structured report|
|05-06|P2|Synchronization status|PARTIAL|Outbox, receipt and error shown. No per-item durable attempt state|
|05-09|P2|Background synchronization where supported|NOT IMPLEMENTED|Manual foreground sync only|
|05-19|P2|Storage failure handling|PARTIAL|Abort and open errors surfaced. No quota exhaustion or recovery evidence|
|05-20|P2|Service-worker update behavior|UNVERIFIED|Install and skipWaiting exist. No upgrade with pending draft tested|
|06-05|P2|Candidate review|PARTIAL|Candidate is a client-side label. No review state or event|
|06-07|P2|Field inspection|PARTIAL|Inspection is an attachment rather than a tracked state|
|06-12|P2|Delivery pending|NOT IMPLEMENTED|No delivery queue|
|06-13|P2|Delivered|PARTIAL|Available in desk only, no delivery proof|
|06-14|P2|Delivery failed|NOT IMPLEMENTED|No failed delivery event|
|06-16|P2|Follow-up due|PARTIAL|Due time scored but no follow-up state|
|06-18|P2|Reopened|PARTIAL|Reopen returns to confirmed with history, no distinct reopened state|
|07-21|P2|Underlying case drill-down|UNVERIFIED|Case anchors exist but filter-hidden target not verified|
|08-06|P2|Territory awareness|PARTIAL|Zone labels not assignment constraints|
|08-11|P2|Expert review queue|PARTIAL|Assigned list without expert-specific ownership|
|09-02|P2|Image upload|PARTIAL|One digest-allowlisted PNG|
|09-06|P2|Original document preview|PARTIAL|Known sample only, imported JSON has no original preview|
|09-07|P2|Structured agricultural extraction|PARTIAL|Template fields, no general multilingual extraction|
|09-08|P2|Page-level evidence references|PARTIAL|Page fixed at 1, no multipage citations|
|09-09|P2|Missing-field detection|UNVERIFIED|Unknown labels, no missing-field fixture run|
|09-13|P2|Persistent document storage|PARTIAL|Extracted text and hash only. Original bytes not archived|
|09-15|P2|New case draft creation|NOT IMPLEMENTED|Requires existing case|
|09-18|P2|Deletion and retention behavior|PARTIAL|Session cleanup, no per-document deletion or retention controls|
|09-19|P2|Authorized document access|PARTIAL|Session-scoped text but imported document provenance is caller-supplied|
|10-05|P2|Clarification|UNVERIFIED|No saved incomplete-answer dialogue followed by recovery|
|10-11|P2|Human escalation|PARTIAL|Grant sets helpRequested, dispatch not established|
|11-08|P2|Delivery status|PARTIAL|Available and acknowledged only|
|11-09|P2|Failure visibility|PARTIAL|Sync and speech errors surfaced. No delivery failure state|
|11-10|P2|Follow-up reminders|PARTIAL|Overdue list only, no scheduled reminders|
|11-15|P2|Content review and approval|PARTIAL|Source review and owner approval, no per-export approval binding|
|13-02|P2|Secure sessions|UNVERIFIED|Cookie handling present, no full production session audit|
|13-08|P2|Verified actor identity|PARTIAL|Configured actor labels, no independent identity proof|
|13-10|P2|Secure media access|PARTIAL|Scoped audio access, local drafts share device origin|
|13-11|P2|Secure document access|PARTIAL|Scoped text, no private original file store|
|13-18|P2|Input validation|PARTIAL|Per-action checks, no complete malformed input suite|
|15-03|P2|Professional navigation|PARTIAL|Main destinations work. No full navigation or assistive UX review|
|15-09|P2|Submission receipts|PARTIAL|ID and evidence checked, no standalone receipt export|
|15-14|P2|Action assistant|PARTIAL|Focus recommendation only|
|15-19|P2|Accessible forms|PARTIAL|Axe initial states only. Dynamic forms not certified|
|15-20|P2|Keyboard navigation|PARTIAL|Tab and Enter checked, no complete keyboard workflow|
|15-22|P2|Loading states|PARTIAL|Working text, no full loading-state inventory|
|15-25|P2|Proper Indian-script rendering|PARTIAL|Localized labels fit, no native-reader review|
|17-01|P2|Functional deliverables|PARTIAL|See day-specific gaps|
|17-07|P2|Social media materials|PARTIAL|Drafts only. No publication receipts|
|17-08|P2|Demo videos|PARTIAL|Script, no final recording|
|17-09|P2|Presentation preparation|PARTIAL|Outline only|
|17-12|P2|Remaining Day 5 requirements|PARTIAL|Final checklist remains open|
|18-01|P2|README matches implemented functionality|UNVERIFIED|Print defect repaired, checklist claims reviewed. External correspondence not independently certified.|
|18-02|P2|Architecture diagrams match the actual system|UNVERIFIED|Diagrams reviewed as documentation, no automated topology comparison|
|18-03|P2|Feature lists distinguish completed and planned items|PARTIAL|Print defect repaired. Historical guide remains scoped to older screenshots.|
|18-04|P2|Setup instructions reproduce the application|PARTIAL|Fresh clone build and tests using provisioned Python environment, no pristine dependency install|
|18-06|P2|All documentation links work|PARTIAL|Internal path checks only. External URLs and fragments not exhaustively verified|
|18-11|P2|Deployment matches the documented commit|PARTIAL|12 selected files match. Full backend revision not attested|
|18-13|P2|License and contributor information are accurate|PARTIAL|MIT text present, no independent rights or contributor verification|
|19-21|P2|Physical Android recovery|UNVERIFIED|Only desktop Edge emulation|
|19-22|P2|Offline AI inference|NOT IMPLEMENTED|Capture only. Not a roadmap commitment|
|19-23|P2|Farmer submission|PARTIAL|Worker-assisted or simulator only|
|19-24|P2|Farmer receipt|PARTIAL|Case ID and status, no separate farmer receipt|
|19-30|P2|Variety extraction|UNVERIFIED|Variety string key, no positive variety extraction trial|
|19-31|P2|Location text extraction|PARTIAL|Location is exercised in the supplied-span and clarification tests, no multi-site benchmark|
|19-36|P2|Generate case summaries|PARTIAL|Templated report and controlled Cowork digest only|
|19-37|P2|Delivery comprehension|PARTIAL|Acknowledgement does not establish understanding|
|19-38|P2|Inspection scheduling|PARTIAL|Due timestamp only|
|19-39|P2|Independent rollback exercise|UNVERIFIED|Tags present, no restore performed|
|19-40|P2|Secure authorized judge access to live calls|PARTIAL|Server budget gates, no fresh credit-consuming probe|
|19-63|P2|Background retry of provider jobs|NOT IMPLEMENTED|Manual continuation only|
|19-64|P2|Test code-mixed speech|UNVERIFIED|Text replay only|
|19-71|P2|Document source authorization|PARTIAL|Allowlisted sample, no per-import license proof|
|19-72|P2|Supervisor briefing refresh on case changes|UNVERIFIED|No stale-briefing challenge|
|19-75|P2|Present competitor and partner comparison|PARTIAL|Blueprint market research, no comparative pilot|
|19-77|P2|Retain SMS-compatible text export|PARTIAL|Structured files only|
|19-78|P2|Field reporting time and rework comparison|NOT IMPLEMENTED|No paired baseline|
|19-79|P2|Document evidence by source page|PARTIAL|Single hardcoded page|
|20-15|P2|Organizer Shipped status|UNVERIFIED|No ruling|
|20-16|P2|Product feedback submission|UNVERIFIED|Drafts do not prove sending|
|20-17|P2|Project review points|UNVERIFIED|No score receipt|
|20-19|P2|Final captions|NOT IMPLEMENTED|No caption file located|
|09-01|P3|PDF upload|NOT IMPLEMENTED|Only sample PNG, no PDF intake|
|10-13|P3|Production telephone deployment status|DEFERRED|Simulator only. No provisioned telephone service|
|11-18|P3|Actual WhatsApp integration|DEFERRED|No approved WhatsApp adapter or test number|
|11-19|P3|Official webhook verification|DEFERRED|No callback route|
|11-20|P3|WhatsApp delivery receipts|DEFERRED|No delivery events|
|11-21|P3|SMS integration or export if originally planned|NOT IMPLEMENTED|CSV and JSON only, no SMS handoff|
|16-01|P3|Interviews with field representatives|NOT IMPLEMENTED|No matching behaviour found in the audited tree|
|16-02|P3|Farmer interviews|NOT IMPLEMENTED|No matching behaviour found in the audited tree|
|16-03|P3|Agricultural expert consultation|NOT IMPLEMENTED|No matching behaviour found in the audited tree|
|16-04|P3|Consented native-speaker recordings|NOT IMPLEMENTED|No matching behaviour found in the audited tree|
|16-05|P3|Observation of an existing agricultural workflow|NOT IMPLEMENTED|No matching behaviour found in the audited tree|
|16-09|P3|Farmer comprehension testing|NOT IMPLEMENTED|No matching behaviour found in the audited tree|
|16-11|P3|Expert verification of geographic cluster relevance|NOT IMPLEMENTED|No matching behaviour found in the audited tree|
|16-12|P3|Actual operational cost measurements|NOT IMPLEMENTED|No matching behaviour found in the audited tree|
|19-32|P3|Encrypt device drafts|DEFERRED|Origin IndexedDB only|
|19-33|P3|Per-organization budget|DEFERRED|No separate tenant billing policy|
|19-41|P3|generic chatbot|DEFERRED|Explicit scope exclusion. Keep excluded|
|19-42|P3|unvalidated diagnosis|DEFERRED|Explicit scope exclusion. Keep excluded|
|19-43|P3|autonomous pesticide advice|DEFERRED|Explicit scope exclusion. Keep excluded|
|19-44|P3|fake national dashboard|DEFERRED|Explicit scope exclusion. Keep excluded|
|19-45|P3|blockchain|DEFERRED|Explicit scope exclusion. Keep excluded|
|19-46|P3|unnecessary IoT|DEFERRED|Explicit scope exclusion. Keep excluded|
|19-47|P3|unconnected AI demos|DEFERRED|Explicit scope exclusion. Keep excluded|
|19-48|P3|marketplace|DEFERRED|Explicit scope exclusion. Keep excluded|
|19-49|P3|product sales|DEFERRED|Explicit scope exclusion. Keep excluded|
|19-50|P3|national weather|DEFERRED|Explicit scope exclusion. Keep excluded|
|19-51|P3|large CRM|DEFERRED|Explicit scope exclusion. Keep excluded|
|19-76|P3|Active messaging consent and opt-out|DEFERRED|No production channel|
