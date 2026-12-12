import {createHmac, timingSafeEqual, createHash} from 'node:crypto'
import {lookup,planExport} from '../clients/index.mjs'

export const boards = new Map(Object.entries({
  'bright-mls':'Bright MLS', crmls:'CRMLS', beachesmls:'BeachesMLS',
  'canopy-mls':'Canopy MLS', har:'HAR'
}))
const providers = new Set(['boxbrownie','styldod','reimaginehome','virtual-staging-solutions','hdphotohub','spiro','tonomo','other'])
const id = s => typeof s==='string' && /^[A-Za-z0-9_-]{1,128}$/.test(s)
const https = s => typeof s==='string' && /^https:\/\/[^/\s]+\//.test(s)
function signed(raw, signature, secret) {
  if (!Buffer.isBuffer(raw) || raw.length>1048576 || typeof secret!=='string' ||
      !secret.trim() || typeof signature!=='string' || !/^[a-f0-9]{64}$/i.test(signature) ||
      !timingSafeEqual(createHmac('sha256',secret).update(raw).digest(),Buffer.from(signature,'hex')))
    throw Error('Missing or invalid event signature')
  return JSON.parse(raw.toString('utf8'))
}
// Pass the unchanged request body and the signature from the named vendor.
// Only return local routing IDs. Never fetch a result URL or send it to RELTO.
export function webhook(vendor, raw, signature, secret) {
  const x=signed(raw,signature,secret)
  if (vendor==='vsai' && x.event_type==='done' && x.variation_type==='staging' &&
      id(x.render_id) && id(x.variation_id) && https(x.result?.url))
    return {phase:'before-export',job:x.render_id,key:'vsai:'+x.render_id+':'+x.variation_id}
  if (vendor==='aryeo' && x.object==='ACTIVITY' && x.name==='LISTING_DELIVERED' &&
      x.resource?.object==='LISTING' && id(x.resource.id) && id(x.id))
    return {phase:'after-delivery',job:x.resource.id,key:'aryeo:'+x.id}
  throw Error('Unsupported or incomplete activity')
}
export function applyDesign(renderId, response) {
  if (!id(renderId) || response?.Status!=='completed' || !https(response.ResultImageURL))
    throw Error('Completed render required')
  return {phase:'before-export',job:renderId,key:'apply:'+renderId}
}
// Shared import for completed exports. These are YOUR local fields, never vendor payloads.
export function handoff(vendor, job) {
  if (!providers.has(vendor) || !id(job)) throw Error('Expected source and local job token')
  return {phase:'before-export',job,key:vendor+':'+job}
}
export async function checklist(boardId,draft,query=lookup) {
  const stop=reason=>({route:'review',reasons:[reason],steps:[],draftText:null})
  if (!boards.has(boardId)) return stop('Select a supported destination')
  try {
    const a=await query(boards.get(boardId))
    const r=a.record
    if (!r || r.board?.id!==boardId || a.candidates?.length) return stop('Verify destination')
    const result=planExport(r,boardId,draft)
    if (a.review && result.steps.length) return stop('Verify source status')
    if (typeof a.policy_snapshot_id!=='string' || !a.policy_snapshot_id.startsWith('mls-policy/'+boardId+'/'))
      return stop('Verify policy snapshot')
    const allowed=!a.review && result.route==='check_listing' && r.requirements.disclosureRequired===true
    return {...result,boardId,snapshot:a.policy_snapshot_id,sources:r.sources,effectiveDate:r.effectiveDate,
      draftText:allowed?'This image has been virtually staged.':null}
  } catch {return stop('Lookup unavailable or malformed')}
}
export function compare(previous,current) {
  if (!previous?.snapshot || !current?.snapshot || !current.boardId || previous.boardId!==current.boardId)
    return 'review'
  return previous.snapshot===current.snapshot?'same snapshot':'review changed policy'
}
// Local audit digest for change detection only. No signature or certification.
export function digest(result) {
  return createHash('sha256').update(JSON.stringify(result)).digest('hex')
}

// Only call after matching the order to trusted account data. Never trust an inbound order ID alone.
export function styldod(event,expectedOrderId) {
  const images=event?.data?.image_list
  if (!id(expectedOrderId) || event?.event!=='order.completed' || event.orderID!==expectedOrderId ||
      event.data?.order_status!=='completed' || !Array.isArray(images) || !images.length ||
      !images.every(x=>x?.image_status==='completed' && https(x.output_url)))
    throw Error('Review incomplete or unmatched order')
  return {phase:'before-export',job:expectedOrderId,key:'styldod:'+expectedOrderId}
}
