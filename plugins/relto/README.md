# RELTO MLS photo rules

Look up a US listing board’s disclosure rules before exporting virtually staged photos. The plugin connects to RELTO’s public MCP service and includes instructions for handling unresolved records. No API key or photo upload is required for the policy lookup.

Install the plugin from HawkStackAI/mls-imagery-policy-schema, enable the server and ask “Where should I put a virtual staging disclosure for Canopy MLS?” Confirm that the answer cites the correct board and a primary source. For an unknown board, stop for review. The lookup cannot certify a listing or compare images.

In Claude Code use `/plugin install relto --marketplace HawkStackAI/mls-imagery-policy-schema`. In Codex run `codex plugin marketplace add HawkStackAI/mls-imagery-policy-schema` then `codex plugin add relto@relto-tools`.

## Data sent

Use check_board_rule with just a board name. RELTO receives the lookup and normal HTTP connection information. The server also exposes legacy job-reading tools. These are unnecessary for this workflow. Leave listing addresses, job identifiers, photographs and customer data out of the request.

[Privacy](https://relto.app/privacy) · [Developer guide](https://relto.app/developers/mcp) · [Report a problem](https://github.com/HawkStackAI/mls-imagery-policy-schema/issues)
