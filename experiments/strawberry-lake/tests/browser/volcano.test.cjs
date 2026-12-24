const {test}=require('node:test')
const assert=require('node:assert/strict')
const page=require('./game-fixture.cjs').useGame()

test('a defensive build can win without an attack upgrade or a chain shot',async()=>{
 const run=await page().evaluate(()=>{
  entries[7]=['dash','shield','heart','revive','magnet','battery']
  toggle(7)
  // Decline further upgrades. Track the current position, not future boss motion.
  s.picked=true
  pressFire('key')
  for(let i=0;i<7300&&state==='play';i++){
   if(i%24===0){
    const target=s.boss?s.boss.x:400
    const threats=s.sweets.filter(m=>!m.passed&&m.y>175&&m.y<332)
    let best=Infinity,aim=s.x
    for(let x=65;x<=735;x+=10){
     const risk=threats.filter(m=>Math.abs(x-m.x)<55).length
     const cost=Math.abs(x-target)+Math.abs(x-s.x)*.4+600*risk
     if(cost<best){best=cost;aim=x}
    }
    held.clear()
    if(Math.abs(aim-s.x)>Gear.speed(s.ids,s.rush)*.1)held.add(aim>s.x?'right':'left')
   }
   advance(1/120)
  }
  return {state,time:s.t,life:s.life}
 })
 assert.equal(run.state,'won')
 assert.ok(run.life>0&&run.time<58,JSON.stringify(run))
})

test('Molten Pudding gives solo shots 39 seconds without changing the stage limit',async()=>{
 const result=await page().evaluate(()=>{
  toggle(7)
  s.t=20.99
  advance(.005)
  const early=!!s.boss
  advance(.008)
  const hp=s.boss.hp
  s.t=59.999
  advance(.005)
  return [early,hp,state]
 })
 assert.deepEqual(result,[false,54,'lost'])
})

test('the vent locks once, freezes, rewards a dodge and consumes a shield in a drill',async()=>{
 const result=await page().evaluate(()=>{
  toggle(7)
  s.ids=['freeze','shield']
  s.t=60
  advance(.001)
  get('rehearse').click()
  const tick=n=>{for(let i=0;i<n;i++)advance(1/120)}
  tick(336)
  s.sweets=[]
  draw()
  const text=get('encounter').textContent
  const x=s.boss.lanes[0].x
  const start=s.boss.time
  s.ice=10
  tick(180)
  const frozen=s.boss.time===start
  s.x=x-70
  s.ice=12
  const power=s.power
  tick(160)
  draw()
  const dodge=[s.impact.centers[0]===x,s.life,s.power-power,s.sweets.length]
  tick(30)
  const cleared=!s.impact
  s.ids=['shield']
  tick(330)
  s.sweets=[]
  tick(150)
  return [text,frozen,dodge,cleared,s.used,s.life]
 })
 assert.match(result[0],/Caramel vent/)
 assert.deepEqual(result.slice(1),[true,[true,3,50,0],true,['shield'],3])
})

test('ice crystals appear on every candy type only during its own stop',async()=>{
 const counts=await page().evaluate(()=>{
  toggle(6)
  const original=Waves.crystal
  let n=0
  Waves.crystal=(...args)=>{n++;original(...args)}
  const counts=[]
  for(const t of [.5,.75,1.1]){
   n=0
   for(const m of s.sweets)Waves.move(m,6,t,0)
   draw()
   counts.push(n)
  }
  Waves.crystal=original
  return counts
 })
 assert.deepEqual(counts,[0,5,0])
})
