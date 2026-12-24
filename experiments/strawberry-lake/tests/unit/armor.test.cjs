'use strict'
const test=require('node:test')
const assert=require('node:assert/strict')
const Tower=require('../../tower.js')

function sweet(index){
 const m={x:100,y:100,v:80}
 Tower.spawn(m,index)
 return m
}

test('armor upgrades only late normal sweets below the roll threshold',()=>{
 for(const [index,stage,roll] of [[0,4,0],[0,5,.12],[1,5,0],[3,8,0]]){
  const m=sweet(index)
  Tower.armor(m,stage,roll)
  assert.deepEqual(m,sweet(index))
 }
 const m=sweet(2)
 Tower.armor(m,8,.1199)
 assert.deepEqual(m,{...sweet(2),type:'triple',hp:3,radius:40,gap:50})
})

test('each hit removes one centered layer and shrinks the collision bounds',()=>{
 const m=sweet(0)
 Tower.armor(m,5,0)
 for(const [hp,radius,gap,height] of [[3,40,50,81],[2,35,48,60],[1,30,45,33]]){
  assert.deepEqual([m.hp,m.radius,m.gap],[hp,radius,gap])
  let top=Infinity,bottom=-Infinity
  const g={fillRect(x,y,w,h){
   top=Math.min(top,y)
   bottom=Math.max(bottom,y+h)
  }}
  assert.equal(Tower.draw(g,m),true)
  assert.equal(bottom-top,height)
  assert.equal(top,m.y-Math.floor(height/2))
  assert.equal(Tower.damage(m),hp===1)
 }
 assert.equal(m.hp,0)
})
