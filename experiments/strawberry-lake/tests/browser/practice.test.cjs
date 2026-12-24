const {test}=require('node:test')
const assert=require('node:assert/strict')
const page=require('./game-fixture.cjs').useGame()

// Run each sequence in one browser task so animation frames cannot move the sweets.
function drill(...steps){
 return page().evaluate(steps=>{
  const results=[]
  for(const step of steps){
   if(typeof step==='number'){
    for(let i=0;i<step&&state==='play';i++)advance(1/120)
   }else if(typeof step==='object'){
    s.x=step.x
   }else if(step.startsWith('#')){
    document.querySelector(step).click()
   }else if(step==='check'){
    results.push({
     state,practice:!!s.practice,stage,x:s.x,power:s.power,life:s.life,damage:s.damage,
     best:s.best,shots:s.shots.map(b=>b.chain),links:s.links.length,
     sweets:s.sweets.map(m=>[m.x,m.y]).sort(),progress:JSON.stringify(snapshot())
    })
   }else{
    for(const type of ['keydown','keyup'])
     window.dispatchEvent(new KeyboardEvent(type,{code:step,cancelable:true}))
   }
  }
  return results
 },steps)
}

test('practice repeats beyond a full stage without charging idle or hurting Taro',async()=>{
 const [ready,start,fall,idle,contact,later]=await drill('check','#practice','check',120,'check',
  120*90,'check',{x:335},120*10,'check',{x:400},120*10,'check')
 assert.equal(ready.state,'ready')
 assert.deepEqual([start.state,start.practice,start.stage,start.x],['play',true,1,220])
 assert.deepEqual(start.sweets,[[335,75],[465,75]])
 assert.deepEqual(fall.sweets,[[335,180],[465,180]])
 assert.equal(idle.power,0)
 for(const frame of [idle,contact]){
  assert.equal(frame.state,'play')
  assert.equal(frame.life,start.life)
  assert.equal(frame.damage,0)
  assert.equal(frame.progress,ready.progress)
 }
 assert.equal(later.power,100,'later passes still offer both grazes')
})

test('keyboard activation enters practice, pauses, resumes and exits to ready',async()=>{
 const p=page()
 await p.locator('#practice').press('Enter')
 assert.deepEqual(await p.evaluate(()=>[state,!!s.practice]),['play',true])
 await p.keyboard.press('Escape')
 assert.equal(await p.evaluate(()=>state),'pause')
 const frozen=await p.evaluate(()=>s.sweets.map(m=>m.y))
 await p.keyboard.press('x')
 assert.deepEqual(await p.evaluate(()=>s.sweets.map(m=>m.y)),frozen)
 await p.keyboard.press('Escape')
 assert.equal(await p.evaluate(()=>state),'play')
 await p.locator('#practice').press('Enter')
 assert.deepEqual(await p.evaluate(()=>[state,!!s.practice]),['ready',false])
})

test('Space cannot shoot and a missed chain restores the charge',async()=>{
 const [space,charged,miss,retry]=await drill('#practice',{x:400},'Space',1,'check',
  299,'check',{x:220},'KeyX','check',240,'check')
 assert.equal(space.state,'play')
 assert.deepEqual(space.shots,[])
 assert.equal(charged.power,100)
 assert.deepEqual(miss.shots,[true])
 assert.equal(miss.power,0)
 assert.equal(retry.state,'play')
 assert.equal(retry.power,100)
 assert.deepEqual(retry.shots,[])
 assert.deepEqual(retry.sweets,charged.sweets)
})

test('two grazes unlock a real four-hit chain, then Start retries without progression',async()=>{
 const [ready,before,charged,waiting,shot,chain,done,retry,exit]=await drill(
  'check','#practice',{x:400},292,'check',1,'check',120,'check',
  'KeyX','check',24,'check',216,'check','#start','check','#practice','check')
 assert.equal(before.power,0)
 assert.equal(charged.power,100)
 assert.deepEqual(charged.sweets,[[400,100],[400,195],[500,100],[500,195]])
 assert.deepEqual(waiting.sweets,charged.sweets)
 assert.deepEqual(shot.shots,[true])
 assert.ok(chain.links>0)
 assert.deepEqual([done.state,done.best,done.damage],['practiced',4,0])
 assert.deepEqual([retry.state,retry.practice,retry.x,retry.power,retry.best],['play',true,220,0,0])
 assert.deepEqual(retry.sweets,[[335,75],[465,75]])
 assert.deepEqual([exit.state,exit.practice],['ready',false])
 for(const frame of [done,retry,exit])assert.equal(frame.progress,ready.progress)
})
