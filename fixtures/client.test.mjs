import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync, readdirSync} from 'node:fs'
import {parseLookup, lookup} from '../clients/index.mjs'
const wrap = record => ({result:{content:[{text:'Policy answer (JSON):'+JSON.stringify({record})}]}})
for (const dir of ['samples','fixtures']) {
  for (const file of readdirSync(dir).filter(f=>f.endsWith('.json'))) {
    test(file,()=>{
      const record=JSON.parse(readFileSync(dir+'/'+file))
      const result=parseLookup(wrap(record))
      assert.deepEqual(result.record,record)
      assert.equal(result.review,dir==='fixtures')
      record.confirmation={status:'unknown'}
      assert.equal(parseLookup(wrap(record)).review,true)
    })
  }
}
test('malformed replies and empty inputs fail closed',async()=>{
  assert.throws(()=>parseLookup({result:{isError:true}}))
  assert.throws(()=>parseLookup(wrap(null)))
  await assert.rejects(lookup(' '))
})

import {planExport} from '../clients/index.mjs'
const read = name => JSON.parse(readFileSync(name+'.json'))
const draft = {onImage:true,original:false}
test('a photo label is an error on Bright but a missing original is an error on CRMLS',()=>{
  const bright=read('samples/bright-mls')
  const result=planExport(bright,bright.board.id,draft)
  assert.equal(result.route,'fix')
  assert.ok(result.steps.includes('Private remarks'))
  assert.match(result.reasons.join(' '),/Remove text/)
  const cr=read('samples/crmls')
  assert.deepEqual(planExport(cr,cr.board.id,{onImage:false,original:false}).reasons,['Original photo missing'])
  assert.equal(planExport(cr,cr.board.id,{onImage:false,original:true}).route,'check_listing')
})
test('uncertainty and destination mismatches suppress generated instructions',()=>{
  for (const id of ['sabor-conflicting','example-unknown','crmls-superseded','invalid-record']) {
    const r=read('fixtures/'+id)
    assert.deepEqual(planExport(r,r.board.id,draft).steps,[])
  }
  const r=read('samples/bright-mls')
  assert.deepEqual(planExport(r,'wrong-board',draft).steps,[])
  r.confirmation.status='unknown'
  assert.deepEqual(planExport(r,r.board.id,draft).steps,[])
})
test('keeps board-specific placement detail and unknown requirements',()=>{
  const r=read('samples/beaches-mls')
  const p=planExport(r,r.board.id,{onImage:false,original:true})
  assert.ok(p.steps.includes(r.requirements.placementDetail))
  assert.equal(p.route,'review')
})

test('HAR furniture staging uses the description even without a watermark',()=>{
  const result=planExport(read('samples/har'),'har',{onImage:false,original:false})
  assert.equal(result.route,'check_listing')
  assert.ok(result.steps.includes('Photo description'))
  assert.ok(!result.steps.includes('On the photo'))
})
