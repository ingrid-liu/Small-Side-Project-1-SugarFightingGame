const {test}=require('node:test')
const assert=require('node:assert/strict')
const page=require('./game-fixture.cjs').useGame()

test('player motion preference persists separately from flash and auto-play choices',async()=>{
 const p=page()
 await p.click('#mix')
 await p.check('#autoStory')
 await p.check('#reduceMotion')
 await p.reload()
 await p.waitForSelector('#room:enabled')
 assert.ok(await p.isChecked('#reduceMotion'))
 assert.ok(await p.isChecked('#autoStory'))
 assert.ok(await p.isDisabled('#autoStory'))
 assert.ok(!await p.isChecked('#quiet'))
 await p.click('#map')
 await p.click('#start')
 await p.evaluate(()=>{sceneTime=8})
 await p.waitForFunction(()=>sceneTime>8)
 assert.equal(await p.evaluate(()=>state),'intro')
 await p.click('#start')
 assert.equal(await p.evaluate(()=>state),'play')
 await p.click('#start')
 await p.click('#mix')
 await p.check('#quiet')
 await p.uncheck('#reduceMotion')
 assert.ok(await p.isEnabled('#autoStory'))
 assert.ok(await p.evaluate(()=>document.body.classList.contains('quiet')&&!reduced()))
})

test('system override never writes the player setting or resumes the album',async()=>{
 const p=page()
 await p.evaluate(()=>{toggle(1);status('won')})
 await p.click('#albumButton')
 await p.click('#storyTab')
 await p.emulateMedia({reducedMotion:'reduce'})
 await p.waitForFunction(()=>reduceMotion.disabled&&reduceMotion.checked&&get('storyPlay').textContent==='Play')
 await p.emulateMedia({reducedMotion:'no-preference'})
 await p.waitForFunction(()=>!reduceMotion.disabled&&!reduceMotion.checked)
 assert.equal(await p.textContent('#storyPlay'),'Play')
 assert.equal(await p.evaluate(()=>localStorage.getItem('taro.reduceMotion')),null)
})

test('reduced motion keeps draft focus visible without moving the card',async()=>{
 const p=page()
 await p.evaluate(()=>{reduceMotion.click();toggle(1);draft()})
 const card=p.locator('#choices .card').first()
 await card.hover()
 await p.keyboard.press('Tab')
 assert.deepEqual(await card.evaluate(node=>{
  const style=getComputedStyle(node)
  return [style.transform,style.outlineStyle,getComputedStyle(node,'::after').display]
 }),['none','solid','none'])
})

test('decorative combat motion freezes but warning bars and collisions remain live',async()=>{
 const result=await page().evaluate(()=>{
  reduceMotion.click()
  toggle(8)
  reset(['shield','mochi'])
  s.sweets=[]
  s.next=s.rain=100
  s.picked=true
  burst(170,280,'+100',gold)
  const sample=()=>{
   draw()
   return Array.from(g.getImageData(0,225,800,155).data).join()
  }
  const a=sample()
  s.t=.65
  s.pet.wag=1.5
  s.pet.time=.6
  s.fx[0].age=.38
  const idle=sample()===a
  s.world=9
  advance(.01)
  draw()
  const meter=()=>Array.from(g.getImageData(s.hazard.centers[0]-13,385,1,1).data).join()
  const before=meter()
  advance(.8)
  draw()
  const changed=before!==meter()
  advance(.61)
  return [idle,changed,s.used,s.life]
 })
 assert.deepEqual(result,[true,true,['shield'],3])
})
