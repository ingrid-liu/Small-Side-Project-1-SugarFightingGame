const {test}=require('node:test')
const assert=require('node:assert/strict')
const page=require('./game-fixture.cjs').useGame()

test('Rush needs a second chain target, refreshes and expires',async()=>{
 const values=await page().evaluate(()=>{
  toggle(1)
  s.ids=['rush']
  s.picked=true
  s.sweets=[]
  s.next=s.rain=90
  const strike=n=>hit({x:300,y:140},n)
  strike(1)
  const single=s.rush
  strike(2)
  shoot()
  const boosted=s.shot
  for(let i=0;i<240;i++)advance(1/120)
  strike(2)
  const renewed=s.rush
  for(let i=0;i<601;i++)advance(1/120)
  shoot()
  return [single,boosted,renewed,s.rush,s.shot]
 })
 assert.deepEqual(values,[0,.32/1.5,5,0,.32])
})

test('guide is safe before the run and freezes the active buff on pause',async()=>{
 const p=page()
 await p.click('#guide')
 await p.waitForSelector('#book[open]')
 const names=await p.evaluate(()=>Gear.cards.map(c=>c.name))
 for(const name of names)assert.ok((await p.textContent('#book')).includes(name))
 await p.keyboard.press('Escape')
 assert.equal(await p.evaluate(()=>state),'ready')
 await p.evaluate(()=>{
  toggle(1)
  s.ids=['rush']
  s.rush=4
  refreshKit()
  status('pause')
 })
 await p.click('#guide')
 await p.keyboard.press('Space')
 await p.keyboard.press('ArrowLeft')
 assert.ok(await p.isVisible('#book'))
 await p.waitForTimeout(120)
 assert.deepEqual(await p.evaluate(()=>[state,s.rush,s.shots.length]),['pause',4,0])
 await p.click('#closeBook')
 await p.click('#start')
 assert.equal(await p.isVisible('#guide'),false)
 assert.equal(await p.evaluate(()=>state),'play')
})

test('guide reports live Chain limits and identifies surviving projectiles',async()=>{
 const p=page()
 const caps=await p.evaluate(()=>{
  const cluster=Array.from({length:30},(_,i)=>({x:200+i*8,y:120}))
  toggle(9)
  status('pause')
  return [[],['pulse']].map(ids=>Chain.path(cluster[0],cluster,ids).length)
 })
 await p.click('#guide')
 const label=await p.innerText('#book p')
 for(const cap of caps)assert.match(label,new RegExp('\\b'+cap+'\\b'))
 for(const [role,name] of [['drop','Split Sweet'],['bolt','Cherry Cannon'],['bounce','Ricochet']]){
  await p.evaluate(role=>{s.sweets=[{role},{role:'cannon',dead:true}]},role)
  await p.click('#guideEnemies')
  assert.equal(await p.innerText('#gearDetail strong'),name)
  await p.click('#guideGear')
 }
})

test('all field guide names fit inside the cards on narrow screens',async()=>{
 const p=page()
 await p.setViewportSize({width:375,height:740})
 await p.click('#guide')
 assert.ok(await p.evaluate(()=>[...document.querySelectorAll('#pages strong')].every(el=>{
  const text=el.getBoundingClientRect(),card=el.parentElement.getBoundingClientRect()
  return text.bottom<=card.bottom&&text.left>=card.left&&text.right<=card.right&&
   el.scrollWidth<=el.clientWidth&&el.scrollHeight<=el.clientHeight
 })))
})

for(const [name,rarity,stage] of [['Mint Patch','Gold',9],['Star Stitch','Purple',10]]){
 test(name+' is reachable in the narrow guide',async()=>{
  const p=page()
  await p.setViewportSize({width:375,height:740})
  await p.click('#guide')
  const card=p.locator('#pages button').filter({hasText:name})
  assert.equal(await card.count(),1)
  assert.equal(await card.locator('small').textContent(),rarity)
  await card.click()
  assert.equal(await p.innerText('#gearDetail strong'),name)
  assert.ok((await p.innerText('#gearDetail')).includes('Unlocks at stage '+stage+'.'))
  assert.ok(await p.locator('#gearDetail').evaluate(el=>{
   const box=el.getBoundingClientRect()
   return box.top>=0&&box.bottom<=innerHeight&&box.left>=0&&box.right<=innerWidth&&
    el.scrollWidth<=el.clientWidth&&el.scrollHeight<=el.clientHeight
  }))
 })
}
