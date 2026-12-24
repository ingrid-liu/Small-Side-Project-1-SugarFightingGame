'use strict'
const test=require('node:test')
const assert=require('node:assert/strict')
const Mochi=require('../../mochi.js')

test('Mochi trots across, settles beside Taro and keeps wagging',()=>{
 const p=Mochi.create(400)
 const start=p.x
 Mochi.step(p,.05,738,[])
 assert.ok(p.running&&p.x>start&&p.x<738)
 Mochi.step(p,1,738,[])
 assert.ok(p.x<738&&p.x>620)
 Mochi.step(p,2,62,[])
 assert.ok(p.x>62&&p.x<180)
 const wag=p.wag
 Mochi.step(p,.1,62,[])
 assert.equal(p.running,false)
 assert.ok(p.wag>wag)
})

test('ignores unavailable candy and leads the nearest live one before the boss',()=>{
 const p=Mochi.create(400)
 const ignored=[
  {x:p.x,y:310,dead:true},{x:p.x,y:315,passed:true},
  {x:p.x,y:350},{x:p.x,y:-1},{x:790,y:120}
 ]
 assert.equal(Mochi.assist(p,ignored,{x:400,y:126,hp:0}),null)
 const candy={x:p.x+95,y:210,v:120}
 const shot=Mochi.assist(p,[...ignored,{x:200,y:100},candy],{x:140,y:126,hp:9})
 assert.equal(shot.pet,true)
 assert.equal(shot.chain,false)
 const t=(shot.y-candy.y)/(shot.v+candy.v)
 assert.ok(t>0)
 assert.ok(Math.abs(shot.x+t*shot.vx-candy.x)<.001)
})

test('shallow shots on either side stay finite and strictly upward',()=>{
 for(const dx of [-230,230]){
  for(const y of [347.99,318]){
   const p=Mochi.create(400)
   const shot=Mochi.assist(p,[{x:p.x+dx,y,v:150}])
   assert.ok(shot&&Number.isFinite(shot.v)&&shot.v>0)
   assert.ok(shot.y-.016*shot.v<shot.y)
   assert.ok(Number.isFinite(shot.vx)&&shot.vx*dx>0)
  }
 }
})

test('boss fallback fires every two seconds with a brief celebration',()=>{
 const p=Mochi.create(400)
 const boss={x:530,y:126,hp:9}
 const step=dt=>{Mochi.step(p,dt,400);return Mochi.assist(p,[],boss)}
 const shot=step(.01)
 assert.ok(shot.v>0&&p.cheer>0)
 assert.ok(Math.abs(shot.x+(shot.y-boss.y)/shot.v*shot.vx-boss.x)<.001)
 assert.equal(step(.5),null)
 assert.equal(p.cheer,0)
 assert.equal(step(1.49),null)
 assert.ok(step(.02))
})

test('idle sprite is pixel aligned and planted at the lake foot line',()=>{
 const p=Mochi.create(400)
 const pixels=[]
 let x=0,y=0,sx=1,sy=1
 Mochi.draw({
  save(){},restore(){},
  translate(a,b){x+=a*sx;y+=b*sy},
  scale(a,b){sx*=a;sy*=b},
  fillRect(a,b,w,h){
   assert.ok(['#000000','#ffffff','#ffda20'].includes(this.fillStyle))
   pixels.push([x+a*sx,y+b*sy,x+(a+w)*sx,y+(b+h)*sy])
  }
 },p)
 const xs=pixels.flatMap(([a,,b])=>[a,b])
 const ys=pixels.flatMap(([,a,,b])=>[a,b])
 assert.ok([...xs,...ys].every(Number.isInteger))
 assert.equal(Math.max(...xs)-Math.min(...xs),62)
 assert.equal(Math.max(...ys),376)
 assert.equal(Math.min(...ys),326)
})

test('one yellow pixel signals a ready assist and goes dark during cooldown',()=>{
 const p=Mochi.create(400)
 function count(){
  let yellow=0
  Mochi.draw({save(){},restore(){},translate(){},scale(){},
   fillRect(x,y,w,h){if(this.fillStyle==='#ffda20')yellow+=w*h}
  },p)
  return yellow
 }
 assert.equal(count(),1)
 Mochi.assist(p,[{x:p.x,y:100}])
 assert.equal(count(),0)
 Mochi.step(p,2,400)
 assert.equal(count(),1)
})
