const {test}=require('node:test')
const assert=require('node:assert/strict')
const page=require('./game-fixture.cjs').useGame()

async function finish(p){
 return p.evaluate(()=>{
  for(let n=1;n<=10;n++){
   toggle(n)
   if(n===1)s.ids=['shield']
   s.score=600*n
   s.best=3
   status('won')
  }
  return snapshot()
 })
}
async function confirm(p){
 await Promise.all([p.waitForEvent('load'),p.click('#confirmSave')])
 await p.waitForSelector('#room:enabled')
}

test('a fresh run keeps settings and can swap back after playing',async()=>{
 const p=page()
 await p.click('#mix')
 assert.equal(await p.isVisible('#newJourney'),false)
 await p.locator('#musicLevel').fill('17')
 await p.click('#closeMix')
 const complete=await finish(p)
 await p.click('#mix')
 await p.getByRole('button',{name:'New Journey'}).click()
 assert.equal(await p.evaluate(()=>document.activeElement.id),'cancelSave')
 await p.keyboard.press('Enter')
 assert.deepEqual(await p.evaluate(()=>snapshot()),complete)
 assert.equal(await p.evaluate(()=>document.activeElement.id),'newJourney')
 await p.click('#newJourney')
 await confirm(p)
 assert.ok(await p.evaluate(()=>saves.same(snapshot(),saves.fresh())&&mix.music===17))
 await p.click('#mix')
 assert.equal(await p.isVisible('#newJourney'),false)
 await p.click('#importSave')
 await p.fill('#saveCode',await p.evaluate(()=>JSON.stringify(snapshot())))
 await p.click('#reviewSave')
 assert.match(await p.textContent('#saveMessage'),/already active/)
 assert.equal(await p.isVisible('#confirmSave'),false)
 await p.click('#cancelSave')
 await p.click('#closeMix')
 const active=await p.evaluate(()=>{toggle(1);s.score=200;status('lost');return snapshot()})
 await p.click('#mix')
 await p.getByRole('button',{name:'Previous save'}).click()
 await confirm(p)
 assert.deepEqual(await p.evaluate(()=>[snapshot(),saves.restorePoint()]),[complete,active])
})

test('replacing an occupied recovery slot requires explicit consent on each preview',async()=>{
 const p=page()
 const complete=await finish(p)
 await p.evaluate(()=>{
  const old=saves.fresh()
  old.records[0]=3900
  saves.store(snapshot(),old)
 })
 await p.reload()
 await p.waitForSelector('#room:enabled')
 await p.setViewportSize({width:375,height:500})
 await p.click('#mix')
 for(const action of ['importSave','newJourney']){
  await p.click('#'+action)
  if(action==='importSave'){
   await p.fill('#saveCode',await p.evaluate(()=>JSON.stringify(saves.fresh())))
   await p.click('#reviewSave')
  }
  assert.match(await p.textContent('#saveMessage'),/3900/)
  assert.ok(await p.isDisabled('#confirmSave'))
  assert.ok(await p.evaluate(()=>get('mixer').scrollWidth<=get('mixer').clientWidth))
  await p.getByLabel('Replace the previous save on this device').check()
  assert.ok(await p.isEnabled('#confirmSave'))
  if(action==='importSave')await p.click('#cancelSave')
 }
 await confirm(p)
 assert.deepEqual(await p.evaluate(()=>saves.restorePoint()),complete)
})
