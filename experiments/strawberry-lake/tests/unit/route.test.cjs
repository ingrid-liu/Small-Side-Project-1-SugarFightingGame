const test=require('node:test')
const assert=require('node:assert/strict')
const Route=require('../../route.js')

const centers=[[84,362],[284,328],[470,362],[706,322],[572,224],
               [354,218],[140,222],[76,102],[306,86],[622,106],[730,202]]

test('only unlocked stops are selectable in canvas coordinates',()=>{
 centers.forEach(([x,y],i)=>{
  assert.equal(Route.pick(x,y,i),null)
  assert.equal(Route.pick(x+18,y,i+1),i+1)
  assert.equal(Route.pick(x,y,11),i+1)
  assert.equal(Route.pick(x,y+32,11),i+1)
  assert.equal(Route.pick(x+24,y+32,i),null)
  assert.equal(Route.pick(x+24,y+32,i+1),i+1)
  assert.equal(Route.pick(x,y+37,10),null)
 })
 assert.equal(Route.pick(0,0,10),null)
 assert.equal(Route.pick(84,400,10),null)
})

test('walking traverses every stop in either direction without overshooting',()=>{
 for(const direction of [1,-1]){
  const start=direction===1?1:11,end=12-start
  const m=Route.create(start,end)
  let expected=start
  for(let i=0;i<1200;i++){
   const done=Route.step(m,1/60)
   if(expected!==end+direction&&Math.abs(m.d-Route.create(expected,expected).d)<2)
    expected+=direction
   if(done)break
  }
  assert.equal(expected,end+direction)
  assert.equal(m.d,Route.create(end,end).d)
  assert.equal(Route.step(m,1),true)
 }
})

test('same-stage, skip and large steps finish immediately',()=>{
 assert.equal(Route.step(Route.create(4,4),0),true)
 const m=Route.create(8,2)
 assert.equal(Route.step(m,.1),false)
 Route.skip(m)
 assert.equal(Route.step(m,0),true)
 assert.equal(m.d,Route.create(2,2).d)
 const next=Route.create(2,8)
 assert.equal(Route.step(next,100),true)
 assert.equal(next.d,Route.create(8,8).d)
})

test('draw uses walking and idle poses, with boots above the selected marker',()=>{
 const poses=Array.from({length:11},(_,index)=>({index}))
 const frames=[],locations=[]
 let depth=0
 const g={
  save(){depth++},restore(){depth--},scale(){},fillRect(){},
  translate(x,y){locations.push([x,y])},
  drawImage(frame){frames.push(frame.index)}
 }
 const m=Route.create(1,2)
 for(const dt of [.01,.08,2]){
  Route.step(m,dt)
  Route.draw(g,m,2,poses)
 }
 assert.equal(depth,0)
 assert.ok(frames[0]<8&&frames[1]<8)
 assert.notEqual(frames[0],frames[1])
 assert.ok(frames[2]>=8)
 assert.deepEqual(locations[2],[284,308])
 assert.ok(locations[1][1]>locations[0][1],'the road curves down before climbing')
})
