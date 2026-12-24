const test=require('node:test')
const assert=require('node:assert/strict')
const Route=require('../../route.js')

function at(m,x,y){
 const p=Route.trail(m)
 assert.ok(Math.hypot(p.x-x,p.y-y)<1e-6,`expected (${x},${y}), got (${p.x},${p.y})`)
}

for(const [from,to,x,y] of [[9,10,153,43],[9,8,153,43],[6,7,177,109],[7,6,70,111]]){
 test(`companion trails by 24 road units from stage ${from} to ${to}`,()=>{
  const m=Route.create(from,to)
  // After 24 units the companion should be exactly at the departure marker.
  Route.step(m,24/98)
  at(m,x,y)
 })
}

test('companion stays at the road endpoints until there is room to trail',()=>{
 for(const [from,to,x,y] of [[1,2,42,181],[11,10,365,101]]){
  const m=Route.create(from,to)
  at(m,x,y)
  Route.step(m,.1)
  at(m,x,y)
 }
})

test('companion stays on the map for every stage pair, including skips',()=>{
 for(let from=1;from<=11;from++)for(let to=1;to<=11;to++){
  function check(m){
   const {x,y}=Route.trail(m)
   const context=`${from} to ${to} at ${m.d}: (${x},${y})`
   assert.ok(Number.isFinite(x)&&x>=0&&x<400,context)
   assert.ok(Number.isFinite(y)&&y>=0&&y<225,context)
  }
  const m=Route.create(from,to)
  check(m)
  while(!Route.step(m,.1))check(m)
  check(m)
  const skipped=Route.create(from,to)
  Route.skip(skipped)
  check(skipped)
 }
})
