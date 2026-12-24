const test=require('node:test')
const assert=require('node:assert/strict')
const Waves=require('../../waves.js')
const Gear=require('../../gear.js')

test('opening lanes shuffle and supplemental rain is not aimed at the starting position',()=>{
 let seed=19
 const rng=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/2**32)
 const columns=new Set(),types=new Set(),delays=new Set(),sides=new Set()
 let overhead=0,openingOverhead=0
 for(let i=0;i<1000;i++){
  const {group,next,rain}=Waves.opening(rng)
  assert.ok(next>1&&next<2&&rain>3&&rain<8)
  assert.equal(group.length,5)
  if(group.some(m=>Math.abs(m.x-458)<45))openingOverhead++
  for(const m of group){
   assert.ok(m.x>=50&&m.x<=750)
   assert.ok(m.y<190||Math.abs(m.x-458)>140)
   assert.ok(group.every(o=>m===o||Math.abs(o.x-m.x)>=72))
  }
  columns.add(group[0].x)
  sides.add(group.filter(m=>m.x<400).length)
  const {x,kind,delay}=Waves.sprinkle(i%60,rng)
  if(Math.abs(x-458)<45)overhead++
  types.add(kind)
  delays.add(Math.floor(delay*10))
  assert.ok(x>=50&&x<=750&&delay>2&&delay<9)
 }
 assert.ok(columns.size>300&&types.size===3&&delays.size>35&&sides.size>=4)
 assert.ok(overhead>80&&overhead<180)
 assert.ok(openingOverhead>140&&openingOverhead<310)
})

test('red threads pair two bears in alternating forest waves, never in swarms',()=>{
 for(const stage of [1,3,4,5,9])for(let i=0;i<16;i++){
  const {group}=Waves.formation(stage,i,30,()=>.5)
  const bears=group.filter(m=>m.role==='gummy')
  if(stage!==4||i%2||i%5===3)assert.equal(bears.length,0)
  else{
   assert.deepEqual(bears.map(m=>[m.pair,m.kind]),[[i,0],[i,1]])
   assert.equal(bears[0].y,bears[1].y)
  }
 }
})

test('formations vary within bounds and teach new threats in order',()=>{
 const samples=new Set()
 let seed=1
 const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/2**32)
 for(let stage=1;stage<=10;stage++){
  const roles=new Set()
  for(let i=0;i<30;i++){
   const {group,delay}=Waves.formation(stage,i,50,random)
   samples.add(group[0].x)
   assert.ok(delay>1&&delay<4)
   assert.ok(group.every(m=>m.x>=60&&m.x<=740&&m.y<0))
   group.forEach(m=>roles.add(m.role))
   if(i%5===3&&stage>=3)assert.equal(group.length,12)
  }
  assert.equal(roles.has('bounce'),stage>=6)
  assert.equal(roles.has('spitter'),stage>=8)
 }
 assert.ok(samples.size>100)
})

test('each special can occupy every lane without adding threats to a wave',()=>{
 for(const [stage,index,role] of [[6,1,'bounce'],[8,2,'spitter'],[9,0,'cannon']]){
  for(const [time,count] of [[2,3],[20,4],[46,5]]){
   for(let slot=0;slot<count;slot++){
    const {group}=Waves.formation(stage,index,time,()=>(slot+.5)/count)
    assert.equal(group[slot].role,role)
    assert.equal(group.filter(m=>m.role).length,1)
   }
  }
  assert.ok(Waves.formation(stage,8,32).group.every(m=>!m.role))
 }
})

test('ricochet reverses at a wall and floor, re-arms at the top and then exits',()=>{
 const m={x:36,y:371,vx:-168,v:145,role:'bounce',passed:true}
 Waves.move(m,6,0,.02)
 assert.ok(m.vx>0&&m.v<0&&m.bounced)
 for(let i=0;i<270;i++)Waves.move(m,6,i/120,1/120)
 assert.ok(!m.passed&&m.v>0)
 for(let i=0;i<420;i++)Waves.move(m,6,i/120,1/120)
 assert.ok(m.y>490)
})

test('wall splits stay visibly separate throughout the collision band',()=>{
 for(const x of [30,35,54,55,745,746,765,770]){
  const field=[{...Waves.candy(x,118,1,8,0,0,false),role:'spitter',cast:0}]
  Waves.tick(field,8,0,0)
  const [,a,b]=field
  for(let tick=1;tick<=170;tick++){
   Waves.tick(field,8,tick/120,1/120)
   if(a.y>=269)assert.ok(Math.abs(a.x-b.x)>=34)
  }
 }
})

test('a live caster releases only one pair after warning; destroying it cancels both',()=>{
 for(const dead of [true,false]){
  const caster={...Waves.candy(300,60,1,8,0,0,false),role:'spitter'}
  const field=[caster]
  Waves.tick(field,8,1,.01)
  assert.equal(caster.cast,1.72)
  caster.dead=dead
  Waves.tick(field,8,1.71,.01)
  assert.equal(field.length,1)
  Waves.tick(field,8,1.73,.01)
  Waves.tick(field,8,3,.01)
  assert.equal(field.length,dead?1:3)
  if(!dead)assert.ok(field[1].x<field[2].x&&field[1].role==='drop')
 }
})

test('normal drafts never pair both rescue cards when alternatives remain',()=>{
 for(let n=3;n<=10;n++)for(let i=0;i<100;i++){
  const cards=Gear.offer([],()=>i/100,n).map(c=>c.id)
  assert.equal(cards.length,3)
  assert.ok(!cards.includes('shield')||!cards.includes('revive'))
 }
})
