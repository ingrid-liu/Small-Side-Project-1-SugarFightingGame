const {test}=require('node:test')
const assert=require('node:assert/strict')
const page=require('./game-fixture.cjs').useGame()

test('launcher kicks independently of face and feet, then settles',async()=>{
 const p=page()
 await p.emulateMedia({reducedMotion:'no-preference'})
 const result=await p.evaluate(()=>{
  toggle(1)
  s.sweets=[]
  s.ids=['double','storm']
  refreshKit()
  function sample(){
   s.shots=[]
   draw()
   const region=(y,h)=>g.getImageData(s.x-72,y,144,h).data.join()
   // The extended grip reaches row 36; stationary legs start on row 37.
   return [region(238,57),region(295,54),region(349,27)]
  }
  const base=sample()
  const changed=()=>sample().map((v,i)=>v!==base[i])
  shoot()
  const normal=changed()
  const fired=sample()[1]
  s.power=100
  special()
  shoot()
  const strong=sample()[1]!==fired
  quiet.checked=true
  const quietFrame=changed()
  quiet.checked=false
  for(let i=0;i<24;i++)advance(1/120)
  return {normal,strong,quietFrame,rest:changed()}
 })
 const still=[false,false,false]
 assert.deepEqual(result,{normal:[false,true,false],strong:true,quietFrame:still,rest:still})
})

test('reduced motion keeps the running pose steady while firing',async()=>{
 const p=page()
 await p.emulateMedia({reducedMotion:'reduce'})
 assert.ok(await p.evaluate(()=>{
  toggle(1)
  s.moving=true
  s.face=1
  draw()
  const before=canvas.toDataURL()
  shoot()
  s.shots=[]
  draw()
  return before===canvas.toDataURL()
 }))
})
