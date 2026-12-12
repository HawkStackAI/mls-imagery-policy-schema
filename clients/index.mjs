/** A read-only client. No listing information, photos or credentials required. */
export function parseLookup(rpc) {
  const text = rpc?.result?.content?.[0]?.text
  const marker = 'Policy answer (JSON):'
  if (rpc?.error || rpc?.result?.isError || typeof text !== 'string' || !text.includes(marker))
    throw new Error('No usable policy response')
  const data = JSON.parse(text.slice(text.lastIndexOf(marker) + marker.length))
  const r = data?.record
  if (!r?.board?.id && !data?.candidates?.length) throw new Error('Missing board or candidates')
  // Never display generated instructions for a disputed or unresolved record.
  const review = !r || r.status !== 'confirmed' || r.confirmation?.status !== 'confirmed'
    || Boolean(r.conflicts?.length) || !r.sources?.length || !r.requirements
  return {record:r ?? null, candidates:data.candidates ?? [], policy_snapshot_id:data.policy_snapshot_id ?? null,
    coverage_note:data.coverage_note ?? null, review}
}

export async function lookup(board) {
  if (typeof board !== 'string' || !board.trim() || board.length > 150) throw new TypeError('Expected one MLS name')
  const response = await fetch('https://relto.app/api/mcp', {
    method:'POST', redirect:'error', credentials:'omit', signal:AbortSignal.timeout(20000),
    headers:{'Content-Type':'application/json',Accept:'application/json, text/event-stream'},
    body:JSON.stringify({jsonrpc:'2.0',id:1,method:'tools/call',
      params:{name:'check_board_rule',arguments:{board_name:board.trim()}}})
  })
  if (!response.ok) throw new Error('RELTO HTTP '+response.status)
  return parseLookup(await response.json())
}

export { planExport } from './export.mjs'
