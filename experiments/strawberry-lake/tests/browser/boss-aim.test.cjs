const {test}=require('node:test')
const assert=require('node:assert/strict')
const page=require('./game-fixture.cjs').useGame()

test('last-heart forecasts follow live collisions, immunity, defenses and pending healing',async()=>{
 const rows=await page().evaluate(()=>{
  const rows=[]
  for(const mode of ['bare','safe','spent','shield','revive','heal','late','cleared','vent','ice']){
   const eruption=mode==='vent'||mode==='ice'
   const n=eruption?7:1
   visit(n)
   toggle(n)
   const encounter=Chain.encounterFor(n),boss=encounter.create(n)
   Object.assign(s,{boss,encounter,t:bossArrival[n],sweets:[],shots:[],life:1,safe:mode==='safe' ? .3 : 0,
    ids:[],used:[],power:100,picked:true,x:400})
   if(eruption){
    boss.lanes=[{x:400,vent:true}]
    boss.next=.01
    if(mode==='ice'){s.ids=['freeze'];s.ice=10}
   }else{
    spawn(400,318,1)
    if(mode==='cleared')s.shots.push({x:400,y:320,v:460})
    if(mode==='shield'||mode==='revive')s.ids=[mode]
    if(mode==='spent'){s.ids=['shield','revive'];s.used=[...s.ids]}
    if(mode==='heal'||mode==='late'){
     s.ids=['mint']
     s.links.push({to:{x:175,y:100},age:mode==='heal' ? .179 : 0,delay:.18,n:3,chain:{points:0}})
    }
   }
   const before=JSON.stringify(s),hp=boss.hp
   const {damage}=Chain.aim(s,n)
   if(before!==JSON.stringify(s))throw Error('Preview changed '+mode)
   special()
   for(let i=0;i<75&&state==='play'&&s.shots.length;i++)advance(1/120)
   rows.push([mode,damage,hp-boss.hp])
  }
  return rows
 })
 for(const [mode,damage,actual] of rows){
  assert.equal(actual,['bare','spent','late','vent'].includes(mode)?0:3,mode)
  assert.equal(damage,actual,mode)
 }
})

test('charged boss HUD matches actual damage through movement, volleys and late upgrades',async()=>{
 const rows=await page().evaluate(()=>{
  const rows=[]
  for(const stageNo of [1,3,5,7,10]){
   visit(stageNo)
   toggle(stageNo)
   for(const scenario of ['open','blocked','miss','volley','finish']){
    const bossType=stage===1?Shortcake:Foes
    const boss=bossType.create(stage)
    Object.assign(s,{boss,encounter:bossType,t:bossArrival[stage],sweets:[],shots:[],power:100,
     ids:stage===10?['parry','stitch']:[],parry:stage===10,picked:true,x:scenario==='miss'?92:440})
    if(scenario==='blocked')spawn(s.x,205,0)
    if(scenario==='volley')boss.next=.08
    if(scenario==='finish')boss.hp=1
    const hp=boss.hp
    const before=JSON.stringify(s)
    const {damage,blocker}=Chain.aim(s,stage)
    draw()
    const color=g.getImageData(553,36,1,1).data
    const highlighted=color[1]>180
    if(before!==JSON.stringify(s))throw Error('Aim changed the field')
    special()
    for(let i=0;i<82&&s.shots.length;i++)advance(1/120)
    rows.push({stage,scenario,damage,actual:hp-boss.hp,blocked:!!blocker,highlighted})
   }
  }
  return rows
 })
 for(const row of rows){
  assert.equal(row.damage,row.actual,JSON.stringify(row))
  if(row.scenario==='open'){
   assert.equal(row.damage,row.stage===10?8:3)
   assert.equal(row.highlighted,true)
  }
  if(row.scenario==='blocked')assert.ok(row.blocked&&!row.highlighted)
  if(row.scenario==='miss')assert.equal(row.damage,0)
  if(row.scenario==='finish')assert.equal(row.damage,1)
 }
})
