// Pure, offline checklist for validated policy records. Never approves publication.
const placements = new Map([
  ['on_image', 'On the photo'], ['adjacent_to_image', 'Beside the photo'],
  ['public_remarks', 'Public remarks'], ['private_remarks', 'Private remarks'],
  ['photo_description', 'Photo description'],
  ['link_url_or_qr_to_original', 'Link or QR code to the original']
])
const text = value => typeof value === 'string' && value.trim() !== ''

export function planExport(record, boardId, draft = {}) {
  const stop = (reason, details = []) => ({route:'review', reasons:[reason, ...details], steps:[]})
  if (!text(boardId) || record?.board?.id !== boardId) return stop('Verify destination MLS')
  if (record.status === 'superseded') return stop('Retrieve the current record', [record.supersededBy].filter(text))
  const conflicts = Array.isArray(record.conflicts) ? record.conflicts.filter(text) : []
  if (record.status === 'conflicting' || conflicts.length) return stop('Resolve conflicting sources', conflicts)
  if (record.status !== 'confirmed' || record.confirmation?.status !== 'confirmed') {
    return stop('No confirmed rule for this destination')
  }
  if (record.schemaVersion !== '0.1.0' || !Array.isArray(record.sources) || !record.sources.length ||
      record.sources.some(s => !text(s?.citation)) || record.exceptions?.length ||
      record.supersededBy || (record.conflicts != null && !Array.isArray(record.conflicts))) {
    return stop('Review policy version, exceptions and sources')
  }
  const r = record.requirements
  if (!r || ![true,false].includes(r.disclosureRequired) || !Array.isArray(r.placement) ||
      !['unknown','permitted','prohibited'].includes(r.onImageText) ||
      ![true,false,'unknown'].includes(r.originalImageRequired) ||
      r.placement.some(p => !placements.has(p)) ||
      r.disclosureRequired !== Boolean(r.placement.length) ||
      (r.placement.includes('on_image') && r.onImageText === 'prohibited')) {
    return stop('Resolve missing or inconsistent instructions')
  }
  if (!draft || typeof draft.onImage !== 'boolean' || typeof draft.original !== 'boolean') {
    return stop('Declare whether the draft has on-image text and an original photo')
  }
  const fixes = [], questions = []
  if (draft.onImage && r.onImageText === 'prohibited') fixes.push('Remove text from the photo')
  if (!draft.onImage && r.placement.includes('on_image')) fixes.push('On-image disclosure missing')
  if (draft.onImage && r.onImageText === 'unknown') questions.push('Confirm permission for on-image text')
  if (r.originalImageRequired === true && !draft.original) fixes.push('Original photo missing')
  if (r.originalImageRequired === 'unknown') questions.push('Confirm the original-photo requirement')
  const steps = r.placement.map(p => placements.get(p))
  if (text(r.placementDetail)) steps.push(r.placementDetail)
  if (r.onImageText === 'prohibited') steps.push('Do not place disclosure text on the photo')
  if (r.originalImageRequired === true) steps.push('Include the original photo')
  return {
    route: fixes.length ? 'fix' : questions.length ? 'review' : 'check_listing',
    reasons: [...fixes, ...questions], steps
  }
}
