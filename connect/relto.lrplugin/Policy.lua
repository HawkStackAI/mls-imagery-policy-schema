local json = require 'json'
local M = {}
M.boards = {
  {title="Choose destination",value=""},
  {title="BeachesMLS",value="beachesmls"},
  {title="Bright MLS",value="bright-mls"},
  {title="Canopy MLS",value="canopy-mls"},
  {title="CRMLS",value="crmls"},
  {title="HAR",value="har"}
}
function M.request(id)
  for _,b in ipairs(M.boards) do
    if id ~= "" and b.value == id then
      return json.encode({jsonrpc="2.0",id=1,method="tools/call",
        params={name="check_board_rule",arguments={board_name=b.title}}})
    end
  end
end
local function empty(t) return t == nil or (type(t)=="table" and next(t)==nil) end
local function decision(raw,id,label,original)
  local rpc=json.decode(raw)
  assert(not rpc.error and not rpc.result.isError)
  local payload=rpc.result.content[1].text:match("Policy answer %(JSON%):%s*(.+)")
  local answer=json.decode(payload)
  local r=answer.record
  assert(M.request(id) and r.board.id==id and empty(answer.candidates))
  assert(r.status=="confirmed" and r.confirmation.status=="confirmed" and r.schemaVersion=="0.1.0")
  assert(empty(r.exceptions) and empty(r.conflicts) and not r.supersededBy)
  assert(type(answer.policy_snapshot_id)=="string" and r.sources[1].citation)
  local q=r.requirements
  assert(type(q.disclosureRequired)=="boolean" and q.disclosureRequired==(#q.placement>0))
  assert(q.onImageText=="permitted" or q.onImageText=="prohibited" or q.onImageText=="unknown")
  assert(type(q.originalImageRequired)=="boolean" or q.originalImageRequired=="unknown")
  local out={r.board.name,"Confirm the listing and current policy before publishing."}
  local names={on_image="On the image", adjacent_to_image="Adjacent to image",
    public_remarks="Public remarks",private_remarks="Private remarks",
    photo_description="Photo description",link_url_or_qr_to_original="Link or QR code to original"}
  for _,p in ipairs(q.placement) do
    assert(names[p])
    table.insert(out,"Disclosure • "..names[p])
    if p=="on_image" then
      assert(q.onImageText~="prohibited")
      if not label then table.insert(out,"Missing on-image disclosure") end
    end
  end
  if q.placementDetail then table.insert(out,q.placementDetail) end
  if q.onImageText=="prohibited" then
    table.insert(out,label and "Remove disclosure text from the photo" or "Keep text off the photo")
  elseif label and q.onImageText=="unknown" then table.insert(out,"Check permission for image text") end
  if q.originalImageRequired=="unknown" then table.insert(out,"Verify the original-photo requirement")
  elseif q.originalImageRequired then table.insert(out,original and "Include original" or "Original missing") end
  for _,s in ipairs(r.sources) do table.insert(out,s.citation) end
  table.insert(out,"Effective date • "..((r.effectiveDate or {}).date or "unknown"))
  table.insert(out,answer.policy_snapshot_id)
  return table.concat(out,"\n")
end
function M.read(...)
  local ok,msg=pcall(decision,...)
  if ok then return msg end
  return "Review required. No usable confirmed record for this destination."
end
return M
