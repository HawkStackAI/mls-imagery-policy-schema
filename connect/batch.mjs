// Consume local, normalized job records. No vendor URL, contact or image leaves this machine.
import {readFileSync} from 'node:fs'
import {lookup} from '../clients/index.mjs'
import {boards,checklist,handoff,digest} from './kit.mjs'
const jobs=JSON.parse(readFileSync(process.argv[2] || 'connect/jobs.json','utf8'))
if (!Array.isArray(jobs) || jobs.length===0 || jobs.length>10000) throw Error('Provide 1 to 10000 jobs')
const cache=new Map(),seen=new Set()
function cached(name) {
  if (!cache.has(name)) cache.set(name,lookup(name))
  return cache.get(name)
}
const queue=jobs.map(({vendor,job,board,onImage,original})=>{
  const {key}=handoff(vendor,job)
  if (seen.has(key) || !boards.has(board) || typeof onImage!=='boolean'||typeof original!=='boolean')
    throw Error('Duplicate job, unknown board or missing flags')
  seen.add(key)
  return {key,board,onImage,original}
})
for (const {key,board,onImage,original} of queue) {
  const result=await checklist(board,{onImage,original},cached)
  const event={key,board,onImage,original,checkedAt:new Date().toISOString(),result}
  console.log(JSON.stringify({...event,sha256:digest(event)}))
  if (result.route!=='check_listing') process.exitCode=2
}
