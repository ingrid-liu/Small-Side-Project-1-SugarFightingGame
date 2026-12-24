const {test}=require('node:test')
const assert=require('node:assert/strict')
const replay=require('./replay.cjs')
const page=require('./game-fixture.cjs').useGame()

// Fix the rolls and simulate directional inputs at 15 Hz. Never change HP or the clock.
test('two complete attack styles can earn all thirty stars on the same save',async()=>{
 const p=page()
 await p.emulateMedia({reducedMotion:'reduce'})
 for(const deliberate of [false,true]){
 const runs=await p.evaluate(replay,deliberate)
 assert.equal(runs.length,10,JSON.stringify(runs))
 for(const [stage,state] of runs)assert.equal(state,'won','Stage '+stage)
 assert.ok(await p.evaluate(()=>completed))
 await p.reload()
 await p.waitForSelector('#room:enabled')
 }
 assert.equal(await p.evaluate(()=>Mastery.total(clearedStages(),mastery)),30)
 assert.ok(await p.evaluate(()=>prism&&wearing&&snapshot().prism))
 await p.click('#map')
 const bounds=await p.locator('main canvas').boundingBox()
 await p.mouse.click(bounds.x+84*bounds.width/800,bounds.y+391*bounds.height/450)
 assert.equal(await p.evaluate(()=>stop),1)
})
