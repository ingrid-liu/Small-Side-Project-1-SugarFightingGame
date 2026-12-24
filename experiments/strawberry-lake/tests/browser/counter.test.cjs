const {test}=require('node:test')
const assert=require('node:assert/strict')
const page=require('./game-fixture.cjs').useGame()

test('late draft text fits and Vine Link stays reachable in the guide',async()=>{
 const p=page()
 await p.setViewportSize({width:375,height:700})
 await p.click('#guide')
 await p.locator('#pages button').filter({hasText:'Vine Link'}).click()
 assert.match(await p.innerText('#gearDetail'),/Vine Link.*stage 8/s)
 await p.click('#closeBook')
 await p.evaluate(()=>{
  toggle(8)
  Gear.offer=()=>['parry','vine','pulse'].map(id=>Gear.cards.find(c=>c.id===id))
  draft()
 })
 for(const [width,height] of [[375,700],[667,375],[1100,720]]){
  await p.setViewportSize({width,height})
  assert.ok(await p.evaluate(()=>[...document.querySelectorAll('#choices span')].every(el=>{
   const text=el.getBoundingClientRect(),card=el.parentElement.getBoundingClientRect()
   return text.bottom<=card.bottom&&text.left>=card.left&&text.right<=card.right
  })))
 }
 await p.keyboard.press('1')
 assert.deepEqual(await p.evaluate(()=>s.ids),['parry'])
})

test('Mint Patch and Star Stitch fit the narrow final draft',async()=>{
 const p=page()
 await p.setViewportSize({width:375,height:700})
 const ids=['vine','mint','stitch']
 assert.deepEqual(await p.evaluate(ids=>ids.filter(id=>Gear.cards.some(c=>c.id===id)),ids),ids)
 await p.evaluate(ids=>{
  toggle(10)
  Gear.offer=()=>ids.map(id=>Gear.cards.find(c=>c.id===id))
  draft()
 },ids)
 const cards=p.locator('#choices button')
 assert.deepEqual(await cards.locator('strong').allTextContents(),['Vine Link','Mint Patch','Star Stitch'])
 assert.deepEqual((await cards.locator('small').allTextContents()).slice(1),['2 / Gold','3 / Purple'])
 for(const [width,height] of [[375,700],[667,375]]){
  await p.setViewportSize({width,height})
  const clipped=await cards.evaluateAll(buttons=>buttons.filter(btn=>{
   const card=btn.getBoundingClientRect()
   const name=btn.querySelector('strong'),effect=btn.querySelector('span')
   return card.left<0||card.right>innerWidth||!effect.textContent.trim()||
    name.getBoundingClientRect().bottom>effect.getBoundingClientRect().top||
    [name,effect].some(el=>{
     const text=el.getBoundingClientRect()
     return text.left<card.left||text.right>card.right||text.bottom>card.bottom||
      el.scrollWidth>el.clientWidth||el.scrollHeight>el.clientHeight
    })
  }).map(btn=>btn.querySelector('strong').textContent))
  assert.deepEqual(clipped,[],width+'px draft')
 }
})

test('a full-meter graze primes one boss counter; ordinary fire and pause preserve it',async()=>{
 const result=await page().evaluate(()=>{
  toggle(7)
  s.ids=['parry']
  s.sweets=[]
  s.power=100
  s.t=21
  spawn(s.x+65,332,0)
  advance(.005)
  const primed=s.parry
  shoot()
  status('pause')
  status('play')
  s.shots=[]
  s.x=400
  special()
  const shot=s.shots[0].parry
  for(let i=0;i<25;i++)advance(1/120)
  const hp=s.boss.hp
  s.power=100
  special()
  return [primed,shot,hp,s.score,s.parry,s.shots[0].parry]
 })
 assert.deepEqual(result,[true,true,48,600,false,false])
})

test('a missed counter is spent and retry does not restore a primed shot',async()=>{
 const result=await page().evaluate(()=>{
  entries[8]=['parry']
  toggle(8)
  s.sweets=[]
  s.parry=true
  s.power=100
  special()
  for(let i=0;i<100;i++)advance(1/120)
  const after=[s.parry,s.shots.length,s.score]
  s.parry=true
  status('lost')
  toggle()
  return [...after,s.parry,s.ids]
 })
 assert.deepEqual(result,[false,0,0,false,['parry']])
})

test('Vine Link reaches distant targets and Parry doubles delayed and final-frame points',async()=>{
 const runs=await page().evaluate(()=>{
  return [[],['vine'],['vine','pulse'],['vine','pulse','parry']].map(ids=>{
   visit(9)
   toggle(9)
   s.ids=ids
   s.picked=true
   s.sweets=[]
   s.next=s.rain=Infinity
   s.x=70
   for(let i=0;i<5;i++){
    spawn(70+i*165,200,0)
    Object.assign(s.sweets[i],{v:0,volley:true})
   }
   s.parry=ids.includes('parry')
   s.power=100
   special()
   if(s.shots[0].parry)s.t=59.8
   for(let i=0;i<100&&state==='play';i++)advance(1/120)
   return [s.best,s.score,state]
  })
 })
 assert.deepEqual(runs,[[0,100,'play'],[5,1500,'play'],[5,1500,'play'],[5,3000,'won']])
})
