const test=require('node:test')
const assert=require('node:assert/strict')
const Waves=require('../../waves.js')

test('late hazards lock only once and leave an escape from either wall',()=>{
 for(let stage=1;stage<=10;stage++)for(const x of [62,399,738]){
  const run={world:9,t:9,x,ids:[]}
  const event=Waves.strike(run,stage)
  if(stage!==8&&stage!==9){assert.equal(event,undefined);continue}
  assert.equal(event,'warn')
  const {centers}=run.hazard
  assert.equal(centers.length,stage===8?1:2)
  assert.equal(centers[0],x)
  run.x=Waves.warning(centers).opening.x
  run.world=10.39
  assert.equal(Waves.strike(run,stage),undefined)
  run.world=10.41
  assert.equal(Waves.strike(run,stage),'miss')
  assert.equal(Waves.strike(run,stage),undefined)
  run.t=run.world=58
  assert.equal(Waves.strike(run,stage),undefined)
 }
})

test('stripe edges are safe, the magnet extends only the graze window',()=>{
 for(const [offset,expected] of [[44,'hit'],[45,'graze'],[86,'graze'],[87,'miss'],[117,'miss']]){
  for(const ids of [[],['magnet']]){
   const r={world:9,t:9,x:400,ids}
   Waves.strike(r,8)
   r.world=r.hazard.next
   r.x+=offset
   assert.equal(Waves.strike(r,8),ids.length&&offset===87?'graze':expected)
  }
 }
})
