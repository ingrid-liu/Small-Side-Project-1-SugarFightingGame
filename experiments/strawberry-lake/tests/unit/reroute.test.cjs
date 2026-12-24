const test=require('node:test')
const assert=require('node:assert/strict')
const Route=require('../../route.js')

test('travel markers appear only on the selected road and disappear on arrival',()=>{
 const arrows=[]
 const g={save(){},restore(){},scale(){},translate(){},fillRect(x,y){
  if(this.fillStyle==='#ff5274')arrows.push([x,y])
 }}
 const m=Route.create(1,2)
 Route.draw(g,m,10)
 assert.ok(arrows.length>0&&arrows.every(([x])=>x>84&&x<284))
 arrows.length=0
 Route.skip(m)
 Route.draw(g,m,10)
 assert.equal(arrows.length,0)
})

for(const [start,original,target,direction] of [[5,10,2,-1],[5,1,8,1]]){
 test(`redirect to stage ${target} changes direction immediately and preserves progress`,()=>{
  const m=Route.create(start,original)
  Route.step(m,.75)
  const {d,time,walked}=m
  const goal=Route.create(start,target).goal
  Route.redirect(m,target)
  assert.equal(m.goal,goal)
  assert.equal(m.direction,direction)
  assert.equal(m.d,d)
  assert.equal(m.time,time)
  assert.equal(m.walked,walked)

  assert.equal(Route.step(m,1/60),false)
  assert.ok((m.d-d)*direction>0)
  assert.equal(Route.step(m,100),true)
  assert.equal(m.d,goal)
  assert.ok(Math.abs(m.walked-walked-Math.abs(goal-d))<1e-8)
  assert.equal(Route.step(m,1),true)
  assert.equal(m.d,goal)
 })

 test(`trail stays continuous on reversal and settles behind the walker at stage ${target}`,()=>{
  const m=Route.create(start,original)
  Route.step(m,.75)
  let previous={...Route.trail(m)}
  Route.redirect(m,target)
  assert.deepEqual(Route.trail(m),previous)

  for(let frame=0;frame<360;frame++){
   Route.step(m,1/60)
   const next=Route.trail(m)
   assert.ok(Math.hypot(next.x-previous.x,next.y-previous.y)<8,
    `trail jumped on frame ${frame}`)
   previous={...next}
  }
  const direct=Route.create(start,target)
  Route.step(direct,100)
  assert.equal(m.d,direct.goal)
  const expected=Route.trail(direct)
  assert.ok(Math.hypot(previous.x-expected.x,previous.y-expected.y)<.01)
 })
}
