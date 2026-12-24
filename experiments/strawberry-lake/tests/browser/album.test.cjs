const {test}=require('node:test')
const assert=require('node:assert/strict')
const page=require('./game-fixture.cjs').useGame()

test('album reveals only cleared photos, restores after restart and walks to a selected stop',async()=>{
 const p=page()
 assert.equal(await p.isVisible('#albumButton'),false)
 await p.evaluate(()=>{
  for(let n=1;n<=2;n++){
   visit(n)
   toggle(n)
   s.best=4
   s.score=2000*n
   status('won')
  }
 })
 await p.reload()
 await p.locator('#albumButton').press('Enter')
 assert.equal(await p.locator('#prints button:disabled').count(),8)
 assert.equal(await p.locator('#prints button:disabled canvas').count(),0)
 assert.match(await p.innerText('#albumSummary'),/2 \/ 10 photos.*6 \/ 30 stars.*4x/s)
 const first=p.locator('#prints button').first()
 assert.match(await first.getAttribute('aria-label'),/Strawberry Lake, 3 stars, best score 2000/)
 await p.click('#credits')
 await p.keyboard.press('ArrowRight')
 assert.equal(await p.evaluate(()=>state),'ready')
 await p.click('#photos')
 await first.press('Enter')
 assert.deepEqual(await p.evaluate(()=>[state,stop,highest,get('album').open]),['map',1,3,false])
})

test('credits above settings preserve pause and never expose map shortcuts',async()=>{
 const p=page()
 await p.emulateMedia({reducedMotion:'reduce'})
 await p.click('#start')
 await p.keyboard.press('Escape')
 const before=await p.evaluate(()=>s.t)
 await p.click('#mix')
 await p.click('#aboutGame')
 assert.equal(await p.isVisible('#photos'),false)
 assert.match(await p.innerText('#byline'),/Ingrid/)
 await p.keyboard.press('Escape')
 assert.ok(await p.isVisible('#mixer'))
 await p.keyboard.press('Escape')
 assert.deepEqual(await p.evaluate(()=>[state,s.t]),['pause',before])
})

test('ten distinct photos, final postcard and late-stage navigation fit small screens',async()=>{
 const p=page()
 await p.evaluate(()=>{
  for(let n=1;n<=10;n++){
   visit(n)
   toggle(n)
   s.score=999999999
   status('won')
  }
 })
 await p.click('#albumButton')
 assert.equal(await p.evaluate(()=>new Set([...get('prints').querySelectorAll('button > canvas')].map(c=>c.toDataURL())).size),10)
 for(const [width,height] of [[320,640],[740,350],[1200,760]]){
  await p.setViewportSize({width,height})
  await p.locator('#prints button').last().scrollIntoViewIfNeeded()
  assert.ok(await p.evaluate(()=>['album','albumBody','prints'].every(id=>get(id).scrollWidth<=get(id).clientWidth)))
 }
 await p.click('#credits')
 assert.ok(await p.isVisible('#postcard'))
 await p.click('#closeAlbum')
 assert.deepEqual(await p.evaluate(()=>[state,completed]),['won',true])
})
