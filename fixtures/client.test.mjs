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
