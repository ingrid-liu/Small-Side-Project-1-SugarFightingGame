const {test}=require('node:test')
const assert=require('node:assert/strict')
const page=require('./game-fixture.cjs').useGame()

async function recap(p){
 assert.ok(await p.isHidden('#bossRush'))
 return p.evaluate(()=>{
  completed=unlocked=true
  highest=10
  records[10]=12300
  entries[10]=['shield']
  saveProgress()
  toggle()
  return [snapshot(),localStorage.getItem('taro.journey')]
 })
}
async function unchanged(p,before){
 assert.deepEqual(await p.evaluate(()=>[snapshot(),localStorage.getItem('taro.journey')]),before)
}

test('a five-boss input replay earns a separate best and cannot modify campaign progress',async()=>{
 const p=page()
 const before=await recap(p)
 const rows=await p.evaluate(()=>{
 const offer=Gear.offer
 Gear.offer=(ids,rng,n)=>offer(ids,()=>.6,n)
 get('bossRush').click()
 const results=[]
 for(let round=0;round<5;round++){
  for(let i=0;i<5000&&state==='play';i++){
   if(!triggers.size)pressFire('key')
   if(s.power===100)special()
   if(i%8===0){
    let best=Infinity,aim=s.x
    for(let x=65;x<=735;x+=10){
     const cost=Math.abs(x-s.boss.x-34)+Math.abs(x-s.x)*.4+s.sweets.reduce((v,m)=>v+(!m.passed&&m.y>180&&m.y<332&&Math.abs(x-m.x)<55?600:0),0)
     if(cost<best){best=cost;aim=x}
    }
    held.clear()
    if(Math.abs(aim-s.x)>Gear.speed(s.ids,s.rush)/30)held.add(aim>s.x?'right':'left')
   }
   advance(1/120)
  }
  results.push([stage,state,s.boss.hp,s.life,s.ids,s.rushRun.seconds])
  if(state!=='won'||round===4)break
  toggle()
  const buttons=[...get('choices').children]
  const pick=['Double Greens','Protein Shake','Fiber Shield','Juicer','Berry Heart'].map(name=>buttons.find(b=>b.textContent.includes(name))).find(Boolean)
  ;(pick||buttons[0]).click()
 }
 draw()
 return results
})
 assert.deepEqual(rows.map(row=>row.slice(0,3)),[1,3,5,7,10].map(n=>[n,'won',0]))
 assert.deepEqual(rows.map(row=>row[4].length),[0,1,2,3,4])
 assert.equal(await p.evaluate(()=>Number(localStorage.getItem('taro.bossRush.bestMs'))),Math.round(rows.at(-1)[5]*1000))
 assert.match(await p.textContent('#encounter'),/Rush complete.*New best/)
 assert.ok(await p.isHidden('#newJourney'))
 await p.keyboard.press('Escape')
 assert.deepEqual(await p.evaluate(()=>[state,stage,s.ids]),['recap',10,[]])
 await unchanged(p,before)
 await p.reload()
 await p.waitForSelector('#room:enabled')
 await p.click('#start')
 assert.ok(await p.isVisible('#bossRush'))
 await p.click('#bossRush')
 await p.keyboard.press('Escape')
 assert.equal(await p.evaluate(()=>state),'pause')
 await p.click('#endRehearsal')
 await unchanged(p,before)
})

test('a slower finish keeps the previous record after reload',async()=>{
 const p=page()
 await p.evaluate(()=>localStorage.setItem('taro.bossRush.bestMs','61234'))
 await p.reload()
 await p.waitForSelector('#room:enabled')
 const before=await recap(p)
 await p.click('#bossRush')
 await p.evaluate(()=>{
  s.rushRun.index=4
  s.rushRun.seconds=64
  s.boss.hp=0
  advance(1/120)
 })
 assert.equal(await p.evaluate(()=>localStorage.getItem('taro.bossRush.bestMs')),'61234')
 assert.match(await p.textContent('#encounter'),/Best time: 61.23s/)
 await unchanged(p,before)
})

test('a rush draft freezes play, accepts one pick or an explicit exit and a loss resets the run',async()=>{
 const p=page()
 const before=await recap(p)
 await p.click('#bossRush')
 for(const cancel of [false,true]){
  await p.evaluate(()=>{s.boss.hp=0;advance(1/120)})
  await p.click('#start')
  for(const key of ['Escape','Space','ArrowLeft','Enter'])await p.keyboard.press(key)
  assert.deepEqual(await p.evaluate(()=>[state,s.rushRun.ids.length]),['draft',0])
  if(cancel){
   await p.click('#exitDraft')
   break
  }
  await p.keyboard.press('1')
  assert.deepEqual(await p.evaluate(()=>[stage,state,s.ids.length,s.life]),[3,'play',1,3])
  await p.evaluate(()=>{s.life=0;advance(1/120)})
  await p.keyboard.press('Space')
  assert.equal(await p.evaluate(()=>state),'lost')
  await p.click('#start')
  assert.deepEqual(await p.evaluate(()=>[stage,s.ids,s.rushRun.score]),[1,[],0])
 }
 assert.deepEqual(await p.evaluate(()=>[state,localStorage.getItem('taro.bossRush.bestMs')]),['recap',null])
 await unchanged(p,before)
})
