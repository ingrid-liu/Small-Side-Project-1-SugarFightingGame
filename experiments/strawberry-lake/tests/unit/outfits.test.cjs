const test=require('node:test')
const assert=require('node:assert/strict')
const fs=require('node:fs')
const vm=require('node:vm')
const Wardrobe=require('../../wardrobe.js')

test('boots, speed stripes and clip remain visible through every stride and blink',()=>{
 const classicTaro=vm.runInNewContext(fs.readFileSync(require.resolve('../../taro.js'),'utf8')+';classicTaro',{
  surface(w,h){
   return {canvas:Array(w*h),fillRect(x,y){this.canvas[y*w+x]=this.fillStyle}}
  }
 })
 const gear=['rush','freeze','shake','dash']
 const original=classicTaro(gear,true)
 for(const boots of Wardrobe.items.filter(item=>item.slot==='boots')){
  const clip=Wardrobe.items.find(item=>item.slot==='clip')
  const poses=classicTaro(gear,true,{boots,clip})
  assert.equal(poses.length,11)
  for(const [i,frame] of poses.entries()){
   assert.ok(frame.includes(boots.fill))
   assert.ok(frame.includes(clip.fill))
   for(const [j,color] of original[i].entries()){
    if(color==='#ffffff')assert.equal(frame[j],color)
    const x=j%48,y=Math.floor(j/48)
    if(x>=20&&x<=30&&y>=15&&y<=24)assert.equal(frame[j],color)
   }
  }
 }
})
