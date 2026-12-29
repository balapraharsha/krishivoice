# Known limitations

Physical Android behavior and field outcomes remain unverified. The optional staff roster is separate from public simulation. [Evidence and timeline](hackathon/provenance.md)

## Evidence
- All recorded provider runs used synthetic speech or typed text. No consented human recording has been tested.
- No native speaker has reviewed prompts, translations or audio. No agronomist has reviewed the workflow or its safety rules.
- Extraction accuracy rests on 12 recordings and 36 fields. It is not a field accuracy estimate.
- There has been no farmer interview, pilot or field trial.

## Simulation
- The missing-crop, nearby and soil scenarios are scripted in the browser.
- Public modes simulate every person. The lab uses bounded observation receipts with a generic fallback. Native review is pending.
- "Case uniqueness and priority" in the lab confirms the case ID is unique in that session. It does not compare reports.
- Territory is a split at latitude 20° N. Geographic scenarios are synthetic.
- Nothing is sent to a farmer's phone. "Delivery" means the message is visible in the desk.

## Safety
- Workflow Lab messages can quote the reporter’s own words. A word list and model warnings screen those words, but unsafe wording can still get through.
- The release checks support expert review. They do not replace it. Unknown terms and obfuscations can still get through.
- The legacy screen caught 2 of 20 unsafe blind messages and incorrectly flagged 5 of 20 safe ones. The [server gate](evaluation/blind-approval-results.json) refused all 40 raw submissions. Eight earlier audit prompts were flagged. Other languages and paraphrases need independent checks.
- Regional units are retained verbatim. No acreage conversion is inferred.

## Availability
- The hosted desk and Workflow Lab limit new live case attempts to 12 per network (IP address) per UTC day. No-credit demos do not count toward this cap. The shared live allowance has no guaranteed judge reserve. The coordinator checks the entire run estimate before starting. Concurrent requests can compete for the remaining allowance.
- The isolated lab limit is 1,200 Worker requests per IP per minute. Sessions still share the provider allowance.
- Offline use covers recording, drafts and the rehearsal. The Workflow Lab does not load offline.

## Pilot access
- Accounts are issued by the operator. Adding a case to a farmer's allowlist requires changing a deployment secret and releasing again.
- Login codes do not verify professional qualifications.

## Cost
- Displayed costs are estimates from list prices or reservations, excluding taxes. They are not invoices.

## Extraction reservation
[Sarvam list prices](https://www.sarvam.ai/api-pricing) on 29 December 2026 were ₹10 per million uncached input tokens and ₹25 per million output tokens. At 1,000 output tokens, 25 milli-rupees go to output. A 40 milli-rupee reservation would leave room for just 1,500 input tokens. The transcript alone can reach 1,200 UTF-16 units (3,600 UTF-8 bytes of Indic text). The request builder drops optional repeated enums when the schema, prompt, five flags and decoded source exceed 6,500 bytes together. It never clips the source. At one token per byte plus 1,000 framing tokens the estimate is 75 + 25 = 100 milli-rupees. Both reservation and preflight keep 100. This is a conservative planning assumption. Provider-internal serialization and token overhead have no verified absolute bound here.

[December review branch scope and evidence](evaluation/closure/EXTERNALLY_BLOCKED_REQUIREMENTS.md)
