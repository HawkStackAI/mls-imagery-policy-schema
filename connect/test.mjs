import {strict as assert} from 'node:assert'
import {createHmac} from 'node:crypto'
import {readFileSync} from 'node:fs'
import {webhook,handoff,applyDesign,checklist,compare,digest} from './kit.mjs'
const url='https://example.org/virtual.jpg'
for (const [name,data] of [
  ['vsai',{event_type:'done',variation_type:'staging',variation_id:'var_1',render_id:'rnd_1',result:{url}}],
  ['aryeo',{object:'ACTIVITY',id:'event-1',name:'LISTING_DELIVERED',resource:{object:'LISTING',id:'listing-1'}}]
]) {
  const raw=Buffer.from(JSON.stringify(data)),secret='test only'
  const sign=b=>createHmac('sha256',secret).update(b).digest('hex')
  const ev=webhook(name,raw,sign(raw),secret)
  assert.equal(ev.phase,name==='aryeo'?'after-delivery':'before-export')
  assert(!JSON.stringify(ev).includes(url))
  assert.throws(()=>webhook(name,raw,sign(raw),''))
  assert.throws(()=>webhook(name,Buffer.concat([raw,Buffer.from(' ')]),sign(raw),secret))
  assert.throws(()=>webhook(name,Buffer.from('{}'),sign('{}'),secret))
}
assert.throws(()=>applyDesign('1',{Status:'in_progress'}))
assert.equal(applyDesign('1',{Status:'completed',ResultImageURL:url}).key,'apply:1')
for (const vendor of ['boxbrownie','styldod','reimaginehome','virtual-staging-solutions','hdphotohub','spiro','tonomo'])
  assert.equal(handoff(vendor,'export1').job,'export1')
const record=JSON.parse(readFileSync(new URL('../samples/crmls.json',import.meta.url)))
const query=async(...args)=>{
  assert.deepEqual(args,['CRMLS'])
  return {record,policy_snapshot_id:'mls-policy/crmls/demo',review:false}
}
const draft={onImage:false,original:true}
const result=await checklist('crmls',draft,query)
assert(result.draftText)
assert.equal((await checklist('crmls',{...draft,original:false},query)).route,'fix')
assert.equal(compare(result,result),'same snapshot')
assert.equal(compare(result,{...result,snapshot:'updated'}),'review changed policy')
assert.equal(digest(result).length,64)
for (const bad of [null,{...record,status:'unknown'},{...record,board:{id:'other'}},{...record,conflicts:['review']},{...record,status:'superseded'}]) {
  const x=await checklist('crmls',draft,async()=>({...await query('CRMLS'),record:bad}))
  assert.equal(x.route,'review')
  assert.equal(x.draftText,null)
}
assert.equal((await checklist('crmls',draft,async()=>{throw Error()})).route,'review')
console.log('Adapter and review checks passed')
import {styldod} from './kit.mjs'
const order={orderID:'12',event:'order.completed',data:{order_status:'completed',image_list:[{image_status:'completed',output_url:url}]}}
assert.equal(styldod(order,'12').job,'12')
assert.throws(()=>styldod(order,'13'))
order.data.image_list.push({image_status:'error'})
assert.throws(()=>styldod(order,'12'))
