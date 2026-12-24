const {test}=require('node:test')
const assert=require('node:assert/strict')
const page=require('./game-fixture.cjs').useGame()

test('Mochi is announced on the way to the study',async()=>{
 const [welcome,story]=await page().evaluate(()=>{
  toggle(1)
  status('won')
  const welcome=get('encounter').textContent
  visit(2)
  return [welcome,get('encounter').textContent]
 })
 assert.match(welcome,/Come along, Mochi! Mochi fires/)
 assert.match(welcome,/Mochi fires alongside you! Next: Candy Waltz/)
 assert.match(story,/Mochi leads Taro into a study/)
})

for(const still of [false,true]){
 test('Mochi welcome '+(still?'is immediate':'runs in and cheers'),async()=>{
  if(still)await page().emulateMedia({reducedMotion:'reduce'})
  const frames=await page().evaluate(()=>{
   toggle(1)
   status('won')
   const drawDog=Mochi.draw
   const seen=[]
   Mochi.draw=(ctx,dog,...args)=>{
    seen.push([dog.x,dog.running,dog.cheer>0,dog===s.pet])
    drawDog(ctx,dog,...args)
   }
   try{
    for(sceneTime of [1,1.6,3])lakeClear()
    return seen
   }finally{Mochi.draw=drawDog}
  })
  const settled=[742,false,false,false]
  assert.deepEqual(frames,still?[settled,settled,settled]:
   [[838,true,false,false],[742,false,true,false],settled])
 })
}
