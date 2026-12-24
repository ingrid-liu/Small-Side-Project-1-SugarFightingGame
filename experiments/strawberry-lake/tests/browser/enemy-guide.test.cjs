const test=require('node:test')
const assert=require('node:assert/strict')
const page=require('./game-fixture.cjs').useGame()

async function drill(p,name){
 await p.click('#guide')
 await p.click('#guideEnemies')
 await p.locator('#pages button').filter({hasText:name}).click()
 await p.click('#tryEnemy')
}

test('a cannon drill preserves a paused campaign and allows Space attacks',async()=>{
 const p=page()
 await p.setViewportSize({width:335,height:580})
 const before=await p.evaluate(()=>{
  toggle(5)
  s.ids.push('shield')
  refreshKit()
  status('pause')
  away=true
  return JSON.stringify([s,stage,checkpoint,snapshot()])
 })
 await drill(p,'Cherry Cannon')
 await p.keyboard.press('Space')
 assert.ok(await p.evaluate(()=>s.shots.length>0))
 assert.deepEqual(await p.evaluate(()=>{
  s.shots=[]
  for(let i=0;i<250;i++)advance(1/120)
  const bolt=s.sweets.find(m=>m.role==='bolt')
  s.sweets=[bolt]
  advance(1/120)
  const pending=s.practice.count
  for(let i=0;i<220;i++)advance(1/120)
  return [pending,s.practice.count,s.life,s.sweets[0].role,s.hazard??null]
 }),[0,0,3,'cannon',null])
 await p.click('#practice')
 assert.equal(await p.evaluate(()=>JSON.stringify([s,stage,checkpoint,snapshot()])),before)
 assert.match(await p.innerText('#gearDetail'),/Cherry Cannon/)
 await p.keyboard.press('Escape')
 assert.equal(await p.evaluate(()=>state),'pause')
})

for(const [name,role] of [['Split Sweet','spitter'],['Ricochet','bounce'],['Cherry Cannon','cannon']]){
 test(name+' completes three clean waves and can be repeated without saving',async()=>{
  const p=page()
  const before=await p.evaluate(()=>{away=true;return snapshot()})
  await drill(p,name)
  assert.deepEqual(await p.evaluate(()=>{
   let seen=false
   for(let i=0;i<4000&&state==='play';i++){
    s.x=s.sweets.some(m=>m.y>235&&m.x<200)?730:65
    advance(1/120)
    if(s.sweets.some(m=>m.bounced||m.role==='drop'||m.role==='bolt'))seen=true
   }
   return [state,seen,s.practice.count,snapshot()]
  }),['practiced',true,3,before])
  await p.click('#start')
  assert.deepEqual(await p.evaluate(()=>[s.practice.role,s.practice.count]),[role,0])
  await p.click('#practice')
  assert.equal(await p.evaluate(()=>state),'ready')
 })
}

test('narrow guide paints ten enemies without advancing combat or losing gear',async()=>{
 const p=page()
 await p.setViewportSize({width:335,height:580})
 const before=await p.evaluate(()=>{
  toggle(9)
  status('pause')
  return JSON.stringify(s)
 })
 await p.click('#guide')
 await p.click('#guideEnemies')
 const portraits=await p.locator('#pages canvas').evaluateAll(nodes=>nodes.map(c=>{
  const pixels=c.getContext('2d').getImageData(0,0,c.width,c.height).data
  const name=c.nextElementSibling.getBoundingClientRect()
  const bounds=c.parentElement.getBoundingClientRect()
  return pixels.some((v,i)=>i%4===3&&v>0)&&c.clientWidth>0&&
   name.left>=bounds.left&&name.right<=bounds.right&&name.bottom<=bounds.bottom
 }))
 assert.deepEqual(portraits,Array(10).fill(true))
 await p.locator('#pages button').filter({hasText:'Cherry Cannon'}).click()
 assert.match(await p.innerText('#gearDetail'),/one second/)
 assert.ok(await p.evaluate(()=>get('book').scrollWidth<=get('book').clientWidth))
 await p.click('#guideGear')
 assert.equal(await p.locator('#pages .card').count(),18)
 await p.keyboard.press('Escape')
 assert.deepEqual(await p.evaluate(()=>[state,JSON.stringify(s)]),['pause',before])
})
