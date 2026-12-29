## Private reporting

Use private vulnerability reporting in the repository Security tab if enabled. Otherwise ask a maintainer for a private channel without posting exploit details or credentials. Include the affected revision, redacted reproduction and impact. Rotate suspected exposed credentials immediately.

# Workflow Lab

Use built-in examples or your own authorized recordings about invented observations. Exclude personal information, precise locations and sensitive farm data. Audio passes through Vercel to the Worker and Sarvam. The runner uses the original public judge Worker. It encrypts private session and checkpoint state with a separate Vercel secret. Do not share cookies or reports containing private data. A report URL alone grants no access. Simulated approval and acknowledgement never establish staff identity. Work stops at the first staff boundary in manual mode. Quota competition, replay of older cookies and interruption between a Worker commit and checkpoint receipt remain possible. See [limits and deletion](WORKFLOW_RUNNER.md).

# Live Sandbox security boundary

Live mode is for authorized, non-sensitive evaluation. Role switching is a simulation and cannot authenticate a professional. Contact-pattern checks are incomplete. The provider receives audio and documents before transcript or OCR review. No sensitive personal information, private farm records, exact coordinates or medical data. Use a private browser profile and clear downloads separately.

Live writes require a workspace hash, explicit consent marker for processing, same-origin browser checks and session cookie. Limits include 35 writes per minute per session, ten cases, eight chargeable calls and the existing shared ₹4.60 reservation counter across sessions. This counter is not a verified balance or external spending guarantee. Accounts can create new sessions. Confirm account billing controls before enabling public access.

Server access expires after 24 hours. Expired server records are cleaned in batches on new sessions. End session removes cases, audio and transcript data. Device drafts require deletion or synchronization before logout. Browser storage, provider retention, downloads and backups have separate lifetimes. Public D1 expiry and deletion await verification. See [live limitations](docs-archive/LIVE_SANDBOX.md).

# [Release closure](docs-archive/CLOSURE.md)

The server accepts only quoted observation fields from extraction. An exact reported-cause quote remains unverified. Expert decisions carry a closed observation code and cycle. Review notes, routing, inspection records, manual recommendations and translation drafts carry no decision authority. Farmer text and speech require agreement with the current expert version. Legacy messages without that metadata are withheld and need re-review or a new synthetic case. An operator can still approve wrong text or switch roles in this rehearsal. Never use it for treatment or real patient or farm data.

# Judge sandbox boundaries

Use invented observations only. The public Worker creates an anonymous session with a random Secure, HttpOnly, SameSite cookie. The cookie authenticates a 24-hour rehearsal session. A visitor may deliberately switch among four roles in that session. Every action checks the active role and current state on the server. Farmer responses omit raw transcripts and review notes. There is no production organization, identity proof or independent expert account. The demo cannot establish actual farmer acknowledgement.

Report IDs are scoped by session. D1 stores source audio, transcript, reviewed fields, history and approved audio. Reset deletes current-session case and voice rows and clears drafts on this device. Access expires after 24 hours. Cleanup of expired records is opportunistic on new visits. Local drafts persist until sync or deletion. Uploaded recordings and relevant text are processed by Sarvam. Never send personal details.

The Worker checks same-origin POSTs, caps request size, accepts only canonical mono 16 kHz PCM WAV up to 30 seconds, limits requests to 35 writes per minute per session, permits ten creation attempts and eight provider requests per session, and limits cumulative provider reservations across sessions. Reset does not refund quota. Session rotation is possible. A determined visitor could exhaust this demonstration allowance. Pre-production requirements include stronger identity, abuse monitoring, explicit consent, retention enforcement and qualified review of advice. Exact spans do not establish agronomic correctness.

GitHub Pages is a separate browser-only rehearsal. The FastAPI reference server is for loopback use only. Neither can access the hosted D1 database. Keep API keys out of frontend files, build artifacts and Git.

## Day 2 controls

The shared D1 reservation ceiling is ₹4.60 cumulative, including prior usage. Translation, advisory checks and voice clarifications use the same limits. The controlled evaluation has a separate local reservation ledger. Only run probes on an authorized account. No secrets belong in results or browser storage.

A translation warning blocks verbatim approval of a flagged expert draft. Pattern checks can miss instructions, false claims, unit errors, inflections and corrections that change meaning. Always review the source. A Prism decision cannot authorize assignment, approval or delivery. The voice answer is editable before confirmation. Uploaded speech and text are processed by Sarvam. Do not submit names, phone numbers, exact coordinates or other sensitive data.

## Day 3 additions
Use invented farm IDs and approximate synthetic locations only. Exports may contain unredacted case text, coordinates and history. Treat exports as sensitive and discard them after rehearsal. An imported page is untrusted even if the digest matches. The desk accepts only a digest-pinned synthetic PNG for Document AI. Custom synthetic forms require the isolated operator script. Use synthetic data outside Git, verify the provider job before retrying and never publish job links.

The assistant accepts only a case-matching response and a fixed focus enumeration. Rejection and explicit acceptance are separate from execution. Manual assignment remains possible. Neither provider output nor role switching establishes that a qualified person performed an inspection. Do not use the sandbox for real decisions. Account-level abuse protection, encrypted device storage and authenticated organizations are pending.

### Simulator access

An isolated worker can mint a 30-minute one-draft credential. Store the value only as a private Samvaad secret and clear the clipboard after copying. Only a digest is saved in D1. Reset or mint again to revoke. The token cannot approve advice, dispatch tasks or read other reports. Draft confirmation in the tool is a caller signal only. Confirm against the desk before relying on any spoken reference. Never run these demonstration tools on real farmer data.

Operator scripts store private job metadata in a sibling directory. Never commit signed URLs, subscriber keys, workspace identifiers, raw test dumps or job credentials. Publish only reviewed synthetic media and scrubbed artifacts.


The [v4 tool](evaluation/samvaad-v4.md) accepts a single post-readback submission. Both Boolean permissions come from the agent. Check the separate utterance before treating that assertion as verified. Use one fresh grant per synthetic conversation. See the [API contract](ARCHITECTURE.md#api-examples).


## Day 4 boundary

See [validation](docs-archive/SECURITY_VALIDATION.md) and [provisioning](ARCHITECTURE.md#day-4-access-modes). Judge logout removes cases, scoped access and session credentials. Local storage is browser-profile scoped. Use a dedicated profile and clear local data before handing a device to another operator. Never mix named staff and public judge data on one origin. The demo role selector is unavailable in provisioned mode.

## Remediation boundaries

The public deployment remains a synthetic judge sandbox. Production identities have not been provisioned. For isolated organization tests set KV_MODE to organization. KV_ACCOUNTS is a private JSON array of credential digests, actor, org and role. Use independent high-entropy credentials, unique actor IDs per organization, and provision recipient record IDs in records. Workers must also have available set to true and zones containing North, South or * to receive work. Only * covers unknown coordinates. The demo latitude split at 20° requires replacement for a real deployment. KV_SLA_HOURS is a private JSON object mapping organization IDs to integer hours from 1 through 720, default 24.

Assignment and review check the server-side principal. The organization-mode fixture covers expiry, cross-organization separation, recipient restrictions, availability and ownership loss after reassignment. Role switching remains judge-only. Do not reuse accounts across people. No SSO, independent identity proof, staff onboarding, automatic coverage handoff, granular deletion request workflow or compliance certification is implied.

Device timestamps are untrusted and never supply observation dates, routing or deadlines. IndexedDB is scoped to browser origin. Use a dedicated profile and clear drafts before sharing any device. Recording fingerprints are still sensitive metadata. Browser playback events and voice acknowledgement are recipient assertions, not delivery through a messaging provider. Local clinical and treatment vocabulary guards are incomplete. Keep all usage synthetic.
