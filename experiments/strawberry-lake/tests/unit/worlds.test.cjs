'use strict'
const test = require('node:test')
const assert = require('node:assert/strict')
const Worlds = require('../../worlds.js')

test('all worlds compose animated native frames over cached scenery', t => {
 const layers = []
 const previous = global.document
 t.after(() => {
  if(previous === undefined) delete global.document
  else global.document = previous
 })
 global.document = {
  createElement(tag){
   assert.equal(tag,'canvas')
   const ctx = {
    pixels: new Array(267*150).fill(null),
    fills: 0,
    fillRect(x,y,w,h){
     assert.ok([x,y,w,h].every(Number.isInteger))
     this.fills++
     for(let row=Math.max(0,y);row<Math.min(150,y+h);row++){
      if(x+w<=0 || x>=267) continue
      this.pixels.fill(this.fillStyle,row*267+Math.max(0,x),row*267+Math.min(267,x+w))
     }
    },
    drawImage(source,x,y){
     assert.deepEqual([x,y],[0,0])
     this.pixels = source.getContext('2d').pixels.slice()
    }
   }
   layers.push(ctx)
   return {getContext: () => ctx}
  }
 }
 const calls = []
 const g = {
  imageSmoothingEnabled:true,
  save(){ this.saved = this.imageSmoothingEnabled },
  restore(){ this.imageSmoothingEnabled = this.saved },
  drawImage(frame,...args){
   assert.equal(this.imageSmoothingEnabled,false)
   assert.deepEqual([frame.width,frame.height],[267,150])
   this.frame = frame
   calls.push(args)
  }
 }
 function render(stage,time){
  Worlds.draw(g,stage,time)
  assert.equal(g.imageSmoothingEnabled,true)
  assert.deepEqual(calls.splice(0),[
   [0,0,267,125,0,0,800,376],
   [0,125,267,25,0,376,800,74]
  ])
  const pixels = g.frame.getContext('2d').pixels
  assert.ok(!pixels.includes(null))
  return pixels.slice()
 }
 const frames = new Map()
 for(let stage=4;stage<=10;stage++){
  const first = render(stage,0)
  const next = render(stage,.7)
  assert.ok(first.some((color,i) => color!==next[i]),'motion in stage '+stage)
  assert.deepEqual(first.slice(125*267),next.slice(125*267))
  frames.set(stage,first)
 }
 assert.equal(new Set([...frames.values()].map(frame => frame[0])).size,7)
 assert.equal(layers.length,8)
 const counts = layers.map(layer => layer.fills)
 for(const [stage,first] of frames) assert.deepEqual(render(stage,0),first)
 assert.equal(layers.length,8)
 assert.equal(layers.filter((layer,i) => layer.fills!==counts[i]).length,1)
})
