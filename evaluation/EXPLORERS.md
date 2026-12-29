# Guided review and explorer checks

Code candidate 1fd82a6, based on ffc77d7. Screenshots below show a local Edge session with a mock-provider banner. Archived records are separate from new runs. No Sarvam credits were requested for these checks.

## How to review

1. Start the local stack from the repository root with Node 24 and `node scripts/local-stack.mjs`. Use the printed URL. For an empty workspace open a new browser context.
2. Go to /simulation. Choose Learn step by step. Listen to the fixture, start intake, then run the bundled extraction. Expand 05 and 07. Inspect the missing fields. Enter exact crop and symptom quotes, apply them, then confirm. Use Previous to revisit existing evidence. Choose the missing-crop scenario in a fresh session to try clarification.
3. Inspect the assignment, simulated review and proposed wording. Acknowledge and resolve. Download JSON. For an automatic walkthrough select Guided auto play and Play full journey. Pause between requests or while one is in flight. Skip advances the current explanation. Quick technical run skips presentation waits. Reset deletes the current workspace after confirmation.
4. Select /architecture. Use pointer, touch or keyboard to select a node and inspect its routes. Switch diagrams and download SVG. Open /sarvam to compare archived input and output. Select Prism to see a close routing decision. Copy the read-only product URL to inspect its JSON.

## Local checks

- 277 Node tests and 14 Python reference tests passed. Clean staging imported both Vercel handlers. The guided suite covered eight fictional scenarios, archived replay and mock live processing.
- [Explorer browser check](explorer-browser.mjs) ran at 320, 390 and 1440 px. All eleven panels matched their JSON routes. Four downloaded diagrams parsed as SVG. No overflow, console errors or automated axe violations were detected on the sampled screens. The local run used KV_AXE=1 with axe-core installed in KV_BROWSER_DIR. A physical mobile device and native screen reader were not tested.
- Two simultaneous step clicks advanced one checkpoint. Invalid quotes were rejected. Refresh recovered the case. Previous and Continue reused results during a mock speech and extraction run. Pausing during processing blocked navigation until the request settled. No duplicate provider calls occurred. Dashboard and report timings exclude any claim of exact server CPU time.
- This candidate has not been deployed. The public Vercel route rewrite, deployed navigation and external credentials have not been exercised with these changes.

## Screenshots

[Guided start](../evidence/explorers/learn1440.png) · [Input and output](../evidence/explorers/extraction1440.png) · [System](../evidence/explorers/system1440.png) · [Case lifecycle](../evidence/explorers/lifecycle1440.png) · [Offline sync](../evidence/explorers/offline1440.png) · [Service flow](../evidence/explorers/providers1440.png)

[Directory](../evidence/explorers/directory1440.png) · [Prism](../evidence/explorers/prism1440.png) · [API inspector](../evidence/explorers/inspector1440.png)

Mobile views of the [journey](../evidence/explorers/learn390.png), [architecture](../evidence/explorers/system390.png), [directory](../evidence/explorers/directory390.png) and [inspector](../evidence/explorers/inspector390.png).
