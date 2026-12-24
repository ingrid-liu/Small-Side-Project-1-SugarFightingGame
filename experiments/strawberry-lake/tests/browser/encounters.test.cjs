const {test}=require('node:test')
const assert=require('node:assert/strict')
const page=require('./game-fixture.cjs').useGame()

test('Queen lock freezes with enemy time and clears on release without tracking Taro',async()=>{
 const result=await page().evaluate(()=>{
  toggle(3)
  s.sweets=[]
  s.t=bossArrival[3]
  advance(0)
  for(let i=0;i<4;i++)s.shots.push({chain:true,v:0,x:s.boss.x,y:s.boss.y})
  advance(1/120)
  const split=get('encounter').textContent
  s.x=150
  for(let i=0;i<135;i++)advance(1/120)
  const b=s.boss
  const lanes=JSON.stringify(b.lanes)
  const clock=b.time
  status('pause')
  status('play')
  s.x=680
  s.ids=['freeze']
  s.ice=10
  for(let i=0;i<120;i++)advance(1/120)
  draw()
  const rail=Array.from(g.getImageData(128,215,1,1).data)
  const refuge=Array.from(g.getImageData(307,382,1,1).data)
  const frozen=b.time===clock&&JSON.stringify(b.lanes)===lanes
  const notice=get('encounter').textContent
  s.ice=12
  while(!b.wave)advance(1/120)
  return [split,frozen,rail,notice,s.sweets.map(m=>m.x),get('encounter').textContent,refuge]
 })
 assert.match(result[0],/shell cracked/)
 assert.deepEqual(result.slice(1,3),[true,[255,242,203,255]])
 assert.match(result[3],/locked on/)
 assert.deepEqual(result.slice(4),[[150,226,388,464],'',[116,255,207,255]])
})

test('standing on the marked lane costs a heart; following the arrow avoids the pair',async()=>{
 const rows=await page().evaluate(()=>[false,true].map(move=>{
  visit(3)
  toggle(3)
  s.t=30
  s.sweets=[]
  s.x=240
  advance(0)
  for(let i=0;i<4;i++)Foes.hit(s.boss,{...s.boss,chain:true})
  const b=s.boss
  for(let i=0;i<420;i++){
   if(move&&b.lockedX!=null&&b.time>=1.35&&s.x<Waves.escapeX(b,Waves.warning(b.lanes)))held.add('right')
   else held.clear()
   advance(1/120)
  }
  return [s.life,s.damage]
 }))
 assert.deepEqual(rows,[[2,1],[3,0]])
})

test('the edge of a boss warning is the first safe position',async()=>{
 const result=await page().evaluate(()=>{
  return [1,3,5,7,10].map(n=>{
   visit(n)
   toggle(n)
   s.sweets=[]
   s.t=bossArrival[n]
   advance(.005)
   const b=s.boss
   s.encounter.step(b,1.6,spawn)
   const {bands}=Waves.warning(b.lanes)
   const edge=bands.find(({end})=>end>=Waves.left+1&&end<=Waves.right).end
   s.encounter.step(b,.41,spawn)
   const candy=s.sweets.find(m=>m.x===edge-Waves.gap)
   s.sweets=[candy]
   candy.y=270
   s.x=edge
   advance(.001)
   const safe=s.life
   s.x=edge-.01
   advance(.001)
   return [safe,s.life]
  })
 })
 for(const pair of result)assert.deepEqual(pair,[3,2])
})

test('opening marker survives reduced flashes and disappears on release',async()=>{
 const result=await page().evaluate(()=>{
  quiet.checked=true
  return [1,3,5,7,10].map(n=>{
   visit(n)
   toggle(n)
   if(state!=='play')throw Error('Expected combat in stage '+n)
   s.sweets=[]
   s.t=bossArrival[n]
   advance(.005)
   const b=s.boss
   if(n===10)b.enraged=true
   s.encounter.step(b,1.6,spawn)
   const {opening,bands}=Waves.warning(b.lanes)
   const sample=(x,y)=>Array.from(g.getImageData(x,y,1,1).data).join()
   draw()
   const marker=sample(opening.x,382)
   const edge=bands[0].end-1
   const stripe=sample(edge,388)
   s.encounter.step(b,.41,spawn)
   draw()
   return [marker,stripe,sample(opening.x,382)!==marker,sample(edge,388)!==stripe]
  })
 })
 for(const row of result)assert.deepEqual(row,['116,255,207,255','64,23,48,255',true,true])
})

test('lane warning and timer stay visible over the boss and below Taro',async()=>{
 const pixels=await page().evaluate(()=>{
  const expected=gold.toLowerCase()
  const sample=(x,y)=>'#'+Array.from(g.getImageData(x,y,1,1).data.slice(0,3),v=>v.toString(16).padStart(2,'0')).join('')
  return [1,3,5,7,10].map(n=>{
   visit(n)
   toggle(n)
   if(state!=='play')throw Error('Expected combat in stage '+n)
   s.t=bossArrival[n]
   advance(.005)
   s.encounter.step(s.boss,1.7,spawn)
   const lane=s.boss.lanes[0]
   const x=n===1?lane:lane.x
   s.x=x
   s.boss.x=x
   draw()
   // The outside Truffle lane sits below the HUD and above the escort.
   const top=n===5?114:201
   return [sample(x,top+9),sample(x,top+24),sample(x-15,385),expected]
  })
 })
 for(const [symbol,dot,bar,expected] of pixels)assert.deepEqual([symbol,dot,bar],[expected,expected,expected])
})

test('boss alerts follow stage time during freeze and survive pause and drafts',async()=>{
 const p=page()
 const frames=await p.evaluate(()=>{
  const message=()=>get('encounter').textContent
  const frames=[]
  for(const n of [1,3,5,7,10]){
   visit(n)
   const intro=message()
   toggle(n)
   s.t=bossArrival[n]-5
   s.ids=['freeze']
   s.ice=10
   advance(.01)
   const warning=message()
   status('pause')
   draw()
   status('play')
   draft()
   get('choices').firstElementChild.click()
   const resumed=message()
   s.t=bossArrival[n]-.001
   s.next=s.rain=s.world
   const count=s.sweets.length
   advance(.002)
   const b=s.boss
   frames.push([intro,warning,resumed,message(),b.time,b.hp,b.maxHp,s.sweets.length-count])
  }
  return frames
 })
 for(const [intro,warning,resumed,arrival,time,hp,maxHp,extra] of frames){
  assert.match(intro,/Defeat .*Boss arrives in/)
  assert.match(warning,/approaching/)
  assert.equal(warning,resumed)
  assert.match(arrival,/arrived/)
  assert.deepEqual([time,hp,extra],[0,maxHp,0])
 }
})

test('King rage and subsequent survival stage have distinct announcements',async()=>{
 const result=await page().evaluate(()=>{
  toggle(10)
  s.t=30
  advance(.005)
  s.boss.hp=39
  s.sweets=[]
  s.shots.push({x:s.boss.x,y:s.boss.y,v:1})
  advance(.005)
  const rage=get('encounter').textContent
  visit(6)
  const intro=get('encounter').textContent
  toggle(6)
  s.t=29
  advance(.005)
  return [rage,intro,get('encounter').textContent,canvas.getAttribute('aria-label')]
 })
 assert.equal(result[0],'Sugar King enraged.')
 assert.match(result[1],/Freeze, then speed up/)
 assert.deepEqual(result.slice(2),['','Ice Cream Mountain'])
})
