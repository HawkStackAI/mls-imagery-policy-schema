// Run once per schedule. The caller saves stdout as a new baseline only after review.
import {boards} from './kit.mjs'
import {lookup} from '../clients/index.mjs'
import {readFileSync} from 'node:fs'
const prior=process.argv[2]?JSON.parse(readFileSync(process.argv[2],'utf8')):null
const snapshots={},alerts=[]
for (const [id,name] of boards) {
  try {
    const r=await lookup(name)
    if (r.review || r.record?.board?.id!==id || !r.policy_snapshot_id?.startsWith('mls-policy/'+id+'/') ||
        r.record.exceptions?.length || r.record.supersededBy || r.candidates?.length) throw Error()
    snapshots[id]=r.policy_snapshot_id
    if (prior && snapshots[id]!==prior.snapshots[id]) alerts.push({id,status:'changed or new'})
  } catch {
    snapshots[id]=null
    alerts.push({id,status:'review unavailable or unresolved record'})
  }
}
if(prior) for(const id of Object.keys(prior.snapshots)) if(!boards.has(id)) alerts.push({id,status:'removed from watch list'})
console.log(JSON.stringify({checkedAt:new Date().toISOString(),snapshots,alerts},null,2))
if(alerts.length) process.exitCode=2
