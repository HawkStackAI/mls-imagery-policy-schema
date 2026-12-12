# MLS photo rules API for virtual staging developers

Look up a board before exporting listing images. No account or key is needed for this public lookup. Only the MLS name goes to RELTO. Keep the listing and images in your system.

## One request with curl

```sh
curl -fsS https://relto.app/api/mcp \
  -H 'Content-Type: application/json' \
  -H 'Accept: application/json, text/event-stream' \
  -d '{"jsonrpc":"2.0","id":1,"method":"tools/call","params":{"name":"check_board_rule","arguments":{"board_name":"Canopy MLS"}}}'
```

## JavaScript SDK and CLI

Node.js 20 or newer, using the GitHub source archive directly.

```sh
npm install https://codeload.github.com/HawkStackAI/mls-imagery-policy-schema/tar.gz/refs/heads/main
npx --no-install relto-rules "Canopy MLS"
```

```js
import { lookup } from "relto-mls-rules"
const result = await lookup("Bright MLS")
console.log(result.review, result.policy_snapshot_id, result.record?.board)
```

The CLI emits JSON. Exit codes are 0 for a returned record passing the initial status check, 2 for review, and 1 for a failed request or invalid input.

## Python MLS policy library

Python 3.9 or newer. Install directly from GitHub.

```sh
python -m pip install https://codeload.github.com/HawkStackAI/mls-imagery-policy-schema/zip/refs/heads/main
python -c "from relto_rules import lookup; a = lookup('Canopy MLS'); print(a['review'], a['policy_snapshot_id'])"
```

For reproducible installs replace refs/heads/main in either archive URL with a reviewed commit SHA. These are direct source installs. No package registry account is involved.

## MCP server and AI coding agents

Use Streamable HTTP at https://relto.app/api/mcp and select check_board_rule. For VS Code, merge the servers entry in [mcp.json](../examples/mcp.json) into .vscode/mcp.json without replacing existing servers. For other clients see [connection instructions](https://relto.app/developers/mcp).

```sh
npx skills add HawkStackAI/mls-imagery-policy-schema --skill relto-mls-rules
```

## n8n automation and Postman

Import the [n8n workflow](../examples/n8n.json), edit board_name in the request body, and execute manually. Or import the [Postman collection](../examples/relto.postman_collection.json) and edit the board variable. The JSON-RPC result contains a text block with a Policy answer (JSON) section. Check for a JSON-RPC error and result.isError even on HTTP 200.

## Before publication

1. Match the returned board to the actual listing destination. Stop on missing coverage, errors or an ambiguous choice.
2. Treat review=true as a stop. review=false is an initial status check only. Validate the record against [the schema](../schema/policy-record.schema.json) before using the [reference decision logic](../examples/consume_policy.py). Preserve unknowns and disclosure placement details. Check source dates, image-text restrictions and whether an original is required.
3. Store the snapshot ID with the export. Recheck when the listing destination changes. Neither a snapshot nor a successful lookup establishes listing compliance or staff confirmation.
4. For a manual image check, [open the free checker](https://relto.app/mls-photo-rules-check-free?utm_source=github&utm_medium=developer). See [board coverage](https://relto.app/mls-compliance/coverage) for the supported subset.

No retries are scheduled automatically. On a rate limit or unavailable service, queue for later review. These clients read the current JSON block in the MCP response. If that shape changes, they may require an update.

## Test locally

From the repository root run npm test, python -m unittest fixtures/test_clients.py and python fixtures/run_fixtures.py. Tests use archived fixtures and make no network requests.

## Draft export checklist

[Try eight archived examples in your browser](https://hawkstackai.github.io/relto/). Start with Bright MLS, toggle the photo label, then switch to CRMLS and toggle the original. Download a sample decision as JSON to test your integration.

With the JavaScript package installed above, pass a current, schema-validated policy and the destination ID from your listing system. Keep the draft flags local. A destination mismatch or unresolved policy routes to review.

```js
import { planExport } from "relto-mls-rules"

export function inspectDraft(lookupResult, destinationId, draft, validateRecord) {
  if (lookupResult.review || !lookupResult.record || !validateRecord(lookupResult.record)) {
    return {route: "review", reasons: ["Verify board and policy"], steps: []}
  }
  return planExport(lookupResult.record, destinationId, draft)
}
// Example inputs for Bright MLS
// destinationId = "bright-mls"
// draft = {onImage: true, original: false}
```

Use a boolean validator for [the policy schema](../schema/policy-record.schema.json). Display all reasons and steps. For `fix`, correct the draft and rerun. For `review`, resolve uncertainty with the MLS or fetch a replacement for a superseded record. For `check_listing`, verify the remaining placement, wording, sources and effective date before release. The helper does not examine images, read listing fields or approve publication.
