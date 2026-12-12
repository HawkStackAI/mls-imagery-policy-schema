# MLS photo checks for photographers and staging apps

[Downloads](https://hawkstackai.github.io/relto/connect/) · [Interactive examples](https://hawkstackai.github.io/relto/) · [Check a photo](https://relto.app/mls-photo-rules-check-free)

Independent beta integrations. No vendor endorsement. A live policy lookup sends the selected board name to RELTO. Photos, job identifiers and draft flags stay in your system. Hosting providers and automation platforms may log their own requests. [Privacy](https://relto.app/privacy)

## First run

Use Node 20+ from the source root or unpacked developer bundle. No npm install. Choose the actual destination from bright-mls, crmls, canopy-mls, beachesmls or har. The final two arguments indicate disclosure text on the image and inclusion of the original, in that order.

```sh
node connect/check.mjs bright-mls no yes
node connect/check.mjs crmls no no
node connect/batch.mjs connect/jobs.json > results.jsonl
node connect/watch.mjs > baseline.json
node connect/watch.mjs baseline.json > current.json
```

Exit 2 means stop for a fix or review. Other nonzero codes indicate failure. Exit 0 still requires a listing check. A draft sentence describes virtual staging only. Use it only for a genuinely staged photo, and verify wording, placement, original pairing, exceptions, citations and dates. No pixel analysis, signature, certificate or listing approval. The local SHA-256 covers the exact compact JSON before the digest field is added. Anyone with write access can recompute it. Store logs privately.

Schedule watch.mjs with your scheduler and keep the last reviewed baseline. A change, missing board or failed lookup exits 2. Do not replace the baseline on failure. A snapshot comparison detects changes in RELTO records and cannot detect an unpublished MLS revision.

## Event adapters

Use these in your existing authenticated worker after receiving a staging callback or polling your own job. Enforce request limits, job ownership and retry deduplication. Never pass raw customer events to RELTO. Resolve the destination and draft flags from your own order. Each variation needs its own check.

```js
import { webhook, checklist } from './connect/kit.mjs'

export async function reviewVariation(rawBuffer, signature, secret, findLocalDraft) {
  const event = webhook('vsai', rawBuffer, signature, secret)
  const draft = await findLocalDraft(event.job, event.key)
  if (!draft) throw Error('Unmatched variation')
  return { key: event.key, result: await checklist(draft.board, draft) }
}
```

| Source | Local input and timing |
| --- | --- |
| [Virtual Staging AI](https://docs.virtualstagingai.app/v2-api/webhooks) | Pass raw bytes, x-vsai-signature and configured secret to webhook('vsai', ...). Accept done staging variations. Verify the exact signed bytes against a sandbox delivery before rollout. |
| [Aryeo](https://docs.aryeo.com/docs/4-setting-up-webhooks) | Pass raw activity bytes, Signature and secret to webhook('aryeo', ...). LISTING_DELIVERED audits a past delivery. For prevention, call checklist before your own delivery command. |
| [Apply Design](https://docs.applydesign.io/diving-in/5ERdQ4YQd2esoXgHzo9kqU/endpoints/n9ac4tYhUDnLEcZF1P1WPM) | applyDesign(renderId, response) checks the authenticated render status response before handoff. |
| [Styldod](https://docs.styldod.com/) | styldod(event, expectedOrderId) takes a trusted completed order. Reconcile against your account first. Any failed image holds the order. |

These functions parse documented examples. They do not host webhooks or provision vendor accounts. Keep separate secrets. Store each returned key uniquely per account and mark it processed atomically with the review result. Never treat a discarded event as a successful check.

## Shared job import

Copy jobs.json and use your own opaque export tokens. Provide a fresh token per version. The batch file is an internal handoff format, not a direct connection. The example reads seven synthetic jobs, deduplicates requests by board and emits one local line per job.

- BoxBrownie, Styldod, REimagineHome and Virtual Staging Solutions users can run this after downloading edits and before releasing them.
- [HDPhotoHub](https://support.hdphotohub.com/hc/en-us/articles/52617107872532-Getting-Started-with-the-HDPhotoHub-API) users can create a row after matching site media to the order in their own system.
- [Spiro](https://support.spiro.media/en/articles/8434716-webhook-notifications) users can start a review task at Listing Created. Check again with actual export flags before delivery.
- [Tonomo](https://support.tonomo.io/articles/2145431199-zapier) users can connect an order status webhook to their own Zap. Deduplicate repeated status changes.

## Lightroom Classic and WordPress

Unzip the Lightroom archive and add the relto.lrplugin folder in Plug-in Manager. Choose Check virtual staging rules from the Library plug-in menu, or select the optional export checklist. Choose a destination and set both flags. This is a manual assistant. It never blocks export. Includes [rxi/json.lua v0.1.2](https://github.com/rxi/json.lua/tree/v0.1.2) under its included MIT license.

Upload the WordPress ZIP under Plugins, activate and add a shortcode block with [relto_rules board="bright-mls"]. The server queries RELTO when the shortcode renders. See the included readme for caching and service details.

## Automation

- Import n8n.json and run manually. The Canopy example deliberately omits the label and original. Expect fix. If changing the board, update both the HTTP body and the destination ID in the code node.
- Paste zapier.js in Code by Zapier. Map board, label and original to the same values as the CLI. Send all routes to a person before publication.
- Import make.json into a blank Make scenario and inspect the HTTP response before scheduling. This is a one-request blueprint. Validate the board, status and sources downstream.
- Import the Postman collection in examples for manual requests. The RapidAPI file describes one method only. Never expose a general MCP proxy through it. Restrict upstream methods and validate bodies before any listing.
- GitHub Actions users can run the composite action on a Linux runner with Node 20+. Pin the repository commit, set board, label and original as quoted strings and require successful execution. Do not supply secrets.

## Agent setup

Merge the matching file under agents into the client's existing MCP settings. Never replace unrelated configuration. Gemini CLI can also install the repository using its root extension manifest. Use a single installation per client. The public MCP endpoint is https://relto.app/api/mcp. For ChatGPT and Claude, use the remote connector flow when available. Only check_board_rule is needed. Disable unrelated tools. Avoid automatic approval. Ask for the source and snapshot for Bright MLS. An unrecognized destination must stop the check.

## Verification

Run node connect/test.mjs and npm test. Vendor sessions, desktop hosts, automation imports and marketplace approvals require separate verification. Keep test traffic separate from independent use.
