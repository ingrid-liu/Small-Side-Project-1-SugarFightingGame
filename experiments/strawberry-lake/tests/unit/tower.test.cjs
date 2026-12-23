'use strict'
const test=require('node:test')
const assert=require('node:assert/strict')
const Tower=require('../../tower.js')

function sweet(index){
 const m={x:100.4,y:99.7,kind:2,v:100,passed:false}
 Tower.spawn(m,index)
 return m
}

test('the eight-sweet pattern repeats independently of spawn order',()=>{
 const types=['normal','double','normal','chocolate','normal','chocolate','double','normal']
 types.forEach((type,i)=>{
  const m=sweet(i+8)
  assert.deepEqual(m,sweet(i))
  assert.equal(m.type,type)
  assert.deepEqual([m.x,m.y,m.kind,m.passed],[100.4,99.7,2,false])
  const stats={
   normal:[1,30,45,100],double:[2,35,48,100],chocolate:[1,22,36,140]
  }
  assert.deepEqual([m.hp,m.radius,m.gap,m.v],stats[type])
 })
})

test('damage reports only the lethal hit and leaves removal to the caller',()=>{
 for(const m of [{kind:1},sweet(0),sweet(1),sweet(3)]){
  if(m.type==='double'){
   assert.equal(Tower.damage(m),false)
   assert.equal(m.hp,1)
  }
  assert.equal(Tower.damage(m),true)
  assert.equal(m.hp,0)
  assert.equal(m.dead,undefined)
  assert.equal(Tower.damage(m),false)
 }
})

function canvas(){
 const boxes=[]
 return {
  boxes,save(){},restore(){},
  fillRect(x,y,w,h){
   assert.ok(this.fillStyle)
   assert.ok([x,y,w,h].every(Number.isInteger))
   boxes.push({x,y,right:x+w,bottom:y+h})
  }
 }
}

test('only new enemies draw, with a centered single shell after damage',()=>{
 const g=canvas()
 assert.equal(Tower.draw(g,{kind:0}),false)
 assert.equal(Tower.draw(g,sweet(0)),false)
 assert.equal(g.boxes.length,0)
 function bounds(m){
  const g=canvas()
  assert.equal(Tower.draw(g,m),true)
  return [Math.min(...g.boxes.map(b=>b.x)),Math.min(...g.boxes.map(b=>b.y)),
          Math.max(...g.boxes.map(b=>b.right)),Math.max(...g.boxes.map(b=>b.bottom))]
 }
 const double=sweet(1)
 assert.deepEqual(bounds(double),[70,70,130,130])
 Tower.damage(double)
 assert.deepEqual(bounds(double),[73,84,127,117])
 assert.deepEqual(bounds(sweet(3)),[82,82,118,118])
})

test('the counter starts at the soles and only translucent tints cross midair',()=>{
 const g=canvas()
 const fill=g.fillRect
 g.fillRect=function(x,y,w,h){
  fill.call(this,x,y,w,h)
  if(x<700&&x+w>100&&y<376&&y+h>32)assert.match(this.fillStyle,/^#[0-9a-f]{8}$/i)
 }
 Tower.background(g)
 assert.ok(g.boxes.some(b=>b.y===376&&b.x===0&&b.right===800&&b.bottom===450))
})
