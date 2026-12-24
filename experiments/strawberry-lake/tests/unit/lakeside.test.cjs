'use strict'
const test = require('node:test')
const assert = require('node:assert/strict')
const Worlds = require('../../worlds.js')

test('stage two animates the carousel and reflections but freezes for reduced motion', t => {
 const previous = global.document
 t.after(() => {
  if(previous === undefined) delete global.document
  else global.document = previous
 })
 global.document = {
  createElement(){
   const ctx = {
    pixels: Array.from({length:150},()=>Array(267).fill(null)),
    fillRect(x,y,w,h){
     assert.ok([x,y,w,h].every(Number.isInteger))
     for(let row=Math.max(0,y);row<Math.min(150,y+h);row++){
      this.pixels[row].fill(this.fillStyle,Math.max(0,x),Math.max(0,x+w))
     }
    },
    drawImage(source){
     this.pixels = source.getContext('2d').pixels.map(row=>row.slice())
    }
   }
   return {getContext:()=>ctx}
  }
 }
 function render(time,reduced){
  const calls = []
  const g = {
   save(){}, restore(){},
   drawImage(frame,...args){
    calls.push(args)
    this.pixels = frame.getContext('2d').pixels
   }
  }
  Worlds.draw(g,2,time,reduced)
  assert.deepEqual(calls,[
   [0,0,267,125,0,0,800,376],
   [0,125,267,25,0,376,800,74]
  ])
  return g.pixels
 }
 const first = render(0)
 assert.ok(first.every(row=>!row.includes(null)))
 const next = render(1)
 const riders = frame=>frame.slice(58,84).map(row=>row.slice(190,260))
 const water = frame=>frame.slice(90,120).map(row=>row.slice(80,110))
 assert.notDeepEqual(riders(first),riders(next))
 assert.notDeepEqual(water(first),water(next))
 assert.deepEqual(first.slice(125),next.slice(125))
 assert.deepEqual(render(1,true),first)
 assert.deepEqual(render(20,true),first)
})
