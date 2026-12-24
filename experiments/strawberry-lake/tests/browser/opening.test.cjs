const {test}=require('node:test')
const assert=require('node:assert/strict')
const page=require('./game-fixture.cjs').useGame()

test('kitchen props stay fixed while Taro reaches and the title stitches in',async()=>{
 const p=page()
 const result=await p.evaluate(()=>{
  function frame(t){
   sceneTime=t
   draw()
   const sample=(x,y)=>g.getImageData(x,y,18,18).data.join()
   return [[330,136],[450,135],[404,362],[520,110],[244,358],[40,411],[729,115]].map(a=>sample(...a))
  }
  const asleep=frame(0),awake=frame(3)
  const before=canvas.toDataURL()
  toggle()
  draw()
  pixelDissolve(0,()=>titleFrame(dissolveFrom))
  return [asleep.map((v,i)=>v!==awake[i]),state,s.t,fromTitle,before===canvas.toDataURL()]
 })
 assert.deepEqual(result,[[true,true,true,false,false,false,false],'enter',0,true,true])
})

test('reduced motion shows the completed title and Continue opens the saved stop',async()=>{
 const p=page()
 await p.emulateMedia({reducedMotion:'reduce'})
 const result=await p.evaluate(()=>{
  highest=7
  unlocked=true
  status('ready')
  draw()
  const first=canvas.toDataURL()
  sceneTime=6
  draw()
  const still=first===canvas.toDataURL()
  toggle()
  return [still,stage,state,s.t]
 })
 assert.deepEqual(result,[true,7,'intro',0])
})
