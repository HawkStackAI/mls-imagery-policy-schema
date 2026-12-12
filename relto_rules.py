"""Read-only MLS policy lookup. Sends only a board name."""
import json
from urllib.request import HTTPRedirectHandler, Request, build_opener


class _NoRedirect(HTTPRedirectHandler):
    def redirect_request(self, *args, **kwargs):
        return None


def parse_lookup(rpc):
    result = rpc.get("result") or {}
    if rpc.get("error") or result.get("isError") or not result.get("content"):
        raise ValueError("No usable policy response")
    _, marker, raw = result["content"][0]["text"].rpartition("Policy answer (JSON):")
    if not marker:
        raise ValueError("Missing policy data")
    data = json.loads(raw)
    record = data.get("record") or {}
    if not (record.get("board") or {}).get("id") and not data.get("candidates"):
        raise ValueError("Missing board or candidates")
    review = (record.get("status") != "confirmed"
              or (record.get("confirmation") or {}).get("status") != "confirmed"
              or bool(record.get("conflicts")) or not record.get("sources")
              or not record.get("requirements"))
    return dict(record=record or None, review=review, candidates=data.get("candidates") or [],
                coverage_note=data.get("coverage_note"), policy_snapshot_id=data.get("policy_snapshot_id"))


def lookup(board):
    if not isinstance(board, str) or not board.strip() or len(board) > 150:
        raise ValueError("Expected one MLS name")
    body = {"jsonrpc": "2.0", "id": 1, "method": "tools/call",
            "params": {"name": "check_board_rule", "arguments": {"board_name": board.strip()}}}
    req = Request("https://relto.app/api/mcp", json.dumps(body).encode(),
                  {"Content-Type": "application/json", "Accept": "application/json, text/event-stream"})
    with build_opener(_NoRedirect()).open(req, timeout=20) as response:
        return parse_lookup(json.load(response))
