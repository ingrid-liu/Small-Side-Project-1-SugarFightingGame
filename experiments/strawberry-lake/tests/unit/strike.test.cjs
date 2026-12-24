const test=require('node:test')
const assert=require('node:assert/strict')
const Waves=require('../../waves.js')

test('late hazards lock only once and leave an escape from either wall',()=>{
 for(let stage=1;stage<=10;stage++)for(const x of [62,399,738]){
  const run={world:9,t:9,x,ids:[]}
  const event=Waves.strike(run,stage)
  if(stage<8){assert.equal(event,undefined);continue}
  assert.equal(event,'warn')
  const {centers}=run.hazard
  assert.equal(centers.length,stage===9?2:1)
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

test('seven crowns finish before the boss arrives and never enter a drill',()=>{
 const run={x:420,ids:[]}
 const locks=[]
 for(let i=0;i<6000;i++){
  run.world=run.t=i/100
  if(Waves.strike(run,10)==='warn')locks.push(run.t)
  if(run.t>=27)assert.ok(!run.hazard&&!run.impact)
 }
 assert.deepEqual(locks,[4,7.5,11,14.5,18,21.5,25])
 assert.equal(Waves.strike({world:10,t:10,rehearsal:true},10),undefined)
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
