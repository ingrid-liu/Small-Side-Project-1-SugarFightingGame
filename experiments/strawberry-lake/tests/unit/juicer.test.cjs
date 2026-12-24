const test=require('node:test')
const assert=require('node:assert/strict')
const fs=require('node:fs')
const vm=require('node:vm')

test('piercing tip follows the barrel through all poses and recoil without changing the face',()=>{
 const sprites=vm.runInNewContext(fs.readFileSync(require.resolve('../../taro.js'),'utf8')+';playerSprites',{
  surface(w,h){
   return {canvas:Array(w*h),fillRect(x,y){
    assert.match(this.fillStyle,/^#[a-f0-9]{6}$/i)
    this.canvas[y*w+x]=this.fillStyle
   }}
  }
 })
 const gear=['double','storm','freeze','rush','shake']
 const base=sprites(gear,true)
 const tip=sprites([...gear,'pierce'],true)
 for(let kick=0;kick<4;kick++){
  const poses=kick?tip.kicks[kick-1]:tip
  const original=kick?base.kicks[kick-1]:base
  for(const [i,pose] of poses.entries()){
   assert.ok(pose.includes('#ff8625'))
   assert.ok(pose.includes('#9b36fb'))
   for(let j=0;j<pose.length;j++){
    if(pose[j]!==original[i][j]){
     assert.ok(j%48>=3+Math.ceil(kick/2)&&j%48<=9+Math.ceil(kick/2))
     assert.ok(Math.floor(j/48)>=15+kick&&Math.floor(j/48)<=23+kick)
    }
   }
  }
 }
})
