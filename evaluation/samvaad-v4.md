# Samvaad conversation and intake evidence

## First three simulations

The Tests API returned [one completed v4 execution](samvaad-v4.json) and 11 dialogue entries. The Analytics transcript endpoint for the earlier interactions returned role, content, language and turn number only. The following tool details were transcribed from **Automated tests → Runs → Cotton leaf intake** in the signed-in editor. No tool credentials or session identifiers are published.

| Version | report_observation parameters shown | Response |
|---|---|---|
| 1 | action draft, lang hi-IN, consent true, cotton, spots on leaves, leaves, today | HTTP 422 |
| 2 | consent true, Cotton, Spots, Leaves, Today | HTTP 422 |
| 4 | Both Boolean flags and the Hindi observations below | HTTP 422 |

The first two prompts could only request a draft. In v2 the agent spoke part of the HTTP error as a reference. There was no returned case identifier. See [earlier spoken responses](voice-review.json). The v4 instructions require explicit permission to store data, readback, a separate affirmation and exactly one tool invocation before ending.

The synthetic caller agreed to storage, named cotton, then described leaf spots starting this morning over multiple turns. The assistant repeated all four facts. The caller answered “haan sir bilkul sahi hai sab confirm”. The tool panel displayed:

```json
{"confirmed":true,"consent":true,"crop":"कपास","part":"पत्तियाँ","symptoms":"पत्तियों पर छोटे-छोटे दाग","time":"आज सुबह से"}
```

The editor had fixed action `submit_confirmed` and language `hi-IN`. The panel shows dynamic arguments, not a raw HTTP capture. No historical request body, header or detailed validation error was available. A 422 on the current intake route is consistent with validation after authentication. Missing or expired grants would instead return 401 or 403. The earlier responses alone cannot prove which field failed.

## Isolated production contract replay

Before adapter correction, replaying the displayed object returned 422 “Unsupported tool”. Including both fixed fields with capitalized Boolean strings also returned 422. Including both fixed fields and JSON booleans returned 200. The updated Vercel adapter accepts the six required arguments or the complete eight-field request. It never supplies a missing consent or confirmation. Other action names retain their existing validation.

After deployment `dpl_FTGx3uSQ7fPQoBRub6RGV5rhkQUJ`, direct replay with a new grant returned 200 and a matching reference. False confirmation returned 422 with an empty case list. A retry returned the original receipt. Changing the crop returned 409. Two reads showed one record with source “कपास · पत्तियों पर छोटे-छोटे दाग · पत्तियाँ · आज सुबह से” and audit actions `draft`, `confirm`. The farmer-confirmed report stays in `received` for independent worker review.

This replay was separate from the simulation. No phone deployment. Local checks passed 43 JavaScript and 13 Python tests.


## Fourth simulation · verified persistence

After deploying the adapter, a separately authorized execution used the same committed v4 agent with a new single-case grant. The observer captured an empty worker queue before rotating the workspace secret. It only read that queue after rotation. No direct submissions were made in this session.

1. The synthetic caller agreed to recording (“haan haan theek hai aap record kar lijiye”), reported cotton leaf spots and declined location.
2. The agent restated crop, symptom, affected part and timing. The caller answered “haan haan bilkul sahi hai sab ab reference number bata dijiye”.
3. The Runs panel showed one `report_observation` call with `{"confirmed":true,"consent":true,"crop":"cotton","part":"पत्ते","symptoms":"पत्तों पर दाग","time":"आज से"}`.
4. The mapped response was “Draft received for human review. Reference [UUID redacted]”. The assistant asked for desk verification and did not read the UUID aloud. It did verbally acknowledge the save despite the conservative prompt.
5. [Backend and simulator evidence](samvaad-persistence.json) shows one matching case after another read, with farmer confirmation, both audit events and no worker approval. The observed source differs from the earlier direct replay. The monitor retained the count and matching source, not the raw case UUID, so no independent character-by-character comparison of the receipt ID was made.

The grant binds one worker session to one server-generated case ID for 30 minutes or 20 requests. It is a capability for a single synthetic conversation, not an authenticated farmer identity. The human workflow must still independently confirm, assign and review the case. This verifies the simulator path only. Exact simulator credit deductions were not returned.
