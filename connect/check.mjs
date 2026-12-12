import {checklist,compare,digest} from './kit.mjs'
import {readFileSync} from 'node:fs'
const [board,label,original,prior]=process.argv.slice(2)
if (!board || ![label,original].every(s=>['yes','no'].includes(s))) {
  console.error('Usage: node connect/check.mjs BOARD_ID LABEL_yes/no ORIGINAL_yes/no [previous.json]')
  process.exitCode=1
} else {
  const draft={onImage:label==='yes',original:original==='yes'}
  const result=await checklist(board,draft)
  const change=prior?compare(JSON.parse(readFileSync(prior,'utf8')).result,result):null
  const log={checkedAt:new Date().toISOString(),draft,result,change}
  console.log(JSON.stringify({...log,sha256:digest(log)},null,2))
  if (result.route!=='check_listing' || (prior && change!=='same snapshot')) process.exitCode=2
}
