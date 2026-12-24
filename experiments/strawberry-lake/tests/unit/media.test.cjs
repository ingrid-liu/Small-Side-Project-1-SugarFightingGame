const {test}=require('node:test')
const assert=require('node:assert/strict')
const inventory=require('../../media.json')
const {review,mediaSource,embed}=require('../../media.cjs')

test('all private preview assets match their recorded files and targets',()=>{
 assert.equal(inventory.filter(row=>row.scope==='game').length,26)
 const point=inventory.find(row=>row.file==='point_get.flac')
 assert.equal(point.scope,'lab')
 assert.throws(()=>embed('AUDIO:point_get.flac',[point]),/Unregistered/)
 assert.match(embed('AUDIO:point_get.flac',[point],'lab'),/^data:audio\/flac;/)
 assert.ok(!inventory.some(row=>row.file==='get_coin.wav'))
 assert.ok(!inventory.some(row=>row.file==='game_over.wav'))
 for(const name of ['bgm.wav','berry_bounce.wav'])assert.ok(inventory.some(row=>row.file===name))
 assert.equal(inventory.filter(row=>row.scope==='mac').length,1)
 for(const row of inventory){
  assert.match(row.origin,/^[a-f0-9]{7,40}$/)
  assert.ok(mediaSource(row.file,row.scope).bytes.length)
 }
})
test('untracked, mismatched, duplicate and unused assets fail the build',()=>{
 const row=inventory.find(asset=>asset.file==='items.png')
 assert.throws(()=>embed('ASSET:other.png',[row]),/Unregistered/)
 assert.throws(()=>embed('AUDIO:items.png',[row]),/Incorrect media type/)
 assert.throws(()=>embed('ASSET:items.png',[row,row]),/duplicate/)
 assert.throws(()=>embed('ASSET:items.png',[{...row,sha256:'stale'}]),/changed/)
 assert.throws(()=>embed('',[row]),/Unused/)
 assert.throws(()=>mediaSource('H-Taro.png','game'),/Unregistered/)
})
test('source history alone does not constitute media approval',()=>{
 const row={file:'example.png',origin:'abc1234'}
 assert.deepEqual(review([row]),['example.png: missing credit','example.png: missing permission'])
 assert.deepEqual(review([{...row,credit:'Artist',permission:'   '}]),['example.png: missing permission'])
 assert.deepEqual(review([{...row,credit:'Artist',permission:'Record 123'}]),[])
})
