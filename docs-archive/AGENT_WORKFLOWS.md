# KrishiVoice field and operations agents

## Farmer Reporting Agent

The Hindi [Samvaad](https://indus.sarvam.ai/samvaad) single-state agent has a consent greeting and an HTTP tool named `report_observation`. Its job is to collect invented crop, symptoms, part and timing, honor a location refusal, read facts back and request confirmation. Return only a genuine reference. Escalate uncertain cases. Never diagnose, recommend treatments or claim a save on failure.

The [Tests API](https://docs.sarvam.ai/api-reference/tests/runs/run-test-case) uses X-API-Key and workspace IDs. The [official MCP server](https://docs.sarvam.ai/voice-agents/mcp) is an alternative authoring interface using interactive OAuth. The actual build used Samvaad's editor plus its REST APIs. No campaign, paid telephone number, autonomous field assignment or outbound message was involved.

### Reproduce with synthetic inputs only

1. Open Worker → Guided report → Simulator tool access in the [desk](https://krishivoice-vercel.vercel.app/desk.html). Create a new token. Keep this session open. The private capability expires in 30 minutes, permits 20 requests and binds a single draft. Creating another token or resetting the session revokes it.
2. Put the token in Samvaad's private secret store. Use header `X-KV-Grant` via API Key auth. Never put credentials in the prompt, URL or source control. The existing demonstration secret expires and must be rotated before another test.
3. Configure POST `https://krishivoice-vercel.vercel.app/api/intake` using JSON. From v4 the Hindi tool fixes action to submit_confirmed and lang to hi-IN. Require separate Boolean consent and confirmed fields, plus crop, symptoms, part and time. Wait for explicit confirmation after readback. Each conversation must use a fresh grant. Map `reference` from the response. Exact string true is normalized by the Vercel proxy for the draft editor. The server rejects missing consent and a nonempty location without separate permission.
4. Save the agent version. In a private environment provide SAMVAAD_API_KEY, SAMVAAD_ORG_ID, SAMVAAD_WORKSPACE_ID and the actual SAMVAAD_APP_ID from the builder URL. Run `python evaluation/samvaad.py check` then `suite`. After checking test credit, run `python evaluation/samvaad.py run VERSION` once. Use `status` to retrieve the result. Never repeat a run to poll. Keep private execution artifacts outside Git. Refresh the original worker session and independently verify persistence.

| Action | Required values | Boundary |
|---|---|---|
| draft | lang, consent, crop, symptoms | One draft. Same payload returns same ID |
| confirm | reference, confirmed true | Records the readback flag only |
| status | reference | Returns state and flags only |
| escalate | reference | Requests human help without dispatch |

The latter three are available to a trusted caller and tested separately. The original agent only had draft access. The v4 tool uses a single submit_confirmed call to create a received case with both draft and farmer confirmation events in one write. The grant binds the ID, so the model never needs to remember or repeat a UUID. The tool attests to consent. Independent verification requires comparing the dialogue with the worker session. [Execution evidence](../evaluation/samvaad-v4.md). No action can approve advice. Human worker confirmation remains mandatory. The worker session is a judge sandbox without verified identity.

## Daily Operations Agent

The [Managed Agents API](https://docs.sarvam.ai/managed-agents/quickstart) accepted a private draft, settings, version and deployment. The same named agent appeared in the signed-in Indus Cowork selector. A separate Cowork chat received the four-row [JSON export](../evaluation/operations.json) and generated the [reviewed briefing](../evaluation/cowork.md). Compare the [API response](../evaluation/operations-report.md). The two paths share one agent and count once.

In the desk choose a supervisor's synthetic case → Operations → Export synthetic queue. This omits text, exact locations, names, media and phone data. North/South labels are a demo heuristic. In Cowork select the Daily Operations Agent and provide authorized JSON. Review every ID. The desk accepts a matching task from a human, not a model-issued state transition. No standing connector or scheduled export is enabled. Cowork supports knowledge and connectors, but this test deliberately transfers only an anonymized snapshot.

For a separate authorized workspace, configure SARVAM_API_KEY privately and run `python evaluation/operations.py create`, then `deploy` and `report` with an optional export path. The adapter limits model calls and output and writes the report outside Git. The agent cannot act on records.

## Communication studio

[Content Studio](https://docs.sarvam.ai/creative/studio-overview) uses the [Dubbing API](https://docs.sarvam.ai/creative/api/dubbing/overview). The official Python SDK has a dubbing client with upload and status helpers. The [operator script](../evaluation/dub.py) implements REST directly with requests. Both scripts use python-dotenv. For an authorized fresh job use `create`, `source` and `start` in sequence. Inspect the preset and duration before starting. Use `poll` to resume. The job creates private signed URLs. Restrict access to the sibling work directory and never commit its contents.

One original synthetic Hindi instruction was dubbed to Telugu with one speaker and the Ishita preset. Cloning and editor mode were disabled. Upload uses HTTPS PUT with no subscription key. Only a completed audio export is downloaded. The user reviewed both clips and explicitly approved publication. Future jobs do not publish automatically. Compare the [recorded event log](../evaluation/dubbing.json) and [approved playback](https://krishivoice-vercel.vercel.app/lab.html#studio).
