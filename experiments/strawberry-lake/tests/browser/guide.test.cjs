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

test('all field guide names fit inside the cards on narrow screens',async()=>{
 const p=page()
 await p.setViewportSize({width:375,height:740})
 await p.click('#guide')
 assert.ok(await p.evaluate(()=>[...document.querySelectorAll('#pages strong')].every(el=>
  el.getBoundingClientRect().bottom<=el.parentElement.getBoundingClientRect().bottom)))
})
