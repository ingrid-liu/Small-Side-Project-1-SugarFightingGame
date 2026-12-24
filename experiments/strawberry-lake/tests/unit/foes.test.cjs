const test=require('node:test')
const assert=require('node:assert/strict')
const Foes=require('../../foes.js')
const {bossArrival}=require('../../story.js')
const stages=[3,5,7,10]

test('late bosses survive an opening twin burst but fit the solo-shot time budget',()=>{
 const {cooldown}=require('../../gear.js')
 for(const stage of [7,10]){
  const b=Foes.create(stage)
  const soloShots=Math.floor(30/cooldown([]))
  assert.ok(b.hp<=soloShots-15)
  for(let i=0;i<25;i++){
   const volley={hits:0}
   for(let j=0;j<2;j++)Foes.hit(b,{...b,volley})
  }
  assert.ok(b.hp>0)
 }
})

test('each full encounter has a distinct pattern and escalating pressure',()=>{
 const patterns=new Set()
 let lastInterval=Infinity,lastHealth=0
 for(const stage of stages){
  const b=Foes.create(stage)
  assert.ok(b.hp>lastHealth)
  lastHealth=b.hp
  let targets=[],start,count=0
  for(let frame=0;frame<(60-bossArrival[stage])*60;frame++){
   const drops=[]
   const vent=Foes.step(b,1/60,(x,y,kind)=>drops.push({x,y,kind}))
   if(vent!==undefined){
    assert.equal(stage,7)
    assert.deepEqual(targets,[{x:vent,vent:true}])
    assert.ok(b.time-start>=1.38)
    assert.deepEqual(drops,[])
    targets=[]
    continue
   }
   if(drops.length){
    assert.deepEqual(drops,targets)
    assert.ok(b.time-start>=.9)
    assert.deepEqual(b.lanes,[])
    if(!count)patterns.add(JSON.stringify(drops))
    for(const {x,y,kind} of drops){
     assert.ok(x>=32&&x<=768&&y>=32&&y<=180)
     assert.ok([0,1,2].includes(kind))
    }
    count+=drops.length
    targets=[]
   }else if(targets.length){
    assert.deepEqual(b.lanes,targets)
   }else if(b.lanes.length){
    targets=b.lanes.map(drop=>({...drop}))
    start=b.time
   }
  }
  // Count the scheduled interval, not rounded wave totals at the time limit.
  const interval=(b.next-2)/b.wave
  assert.ok(interval<lastInterval)
  lastInterval=interval
 }
 assert.equal(patterns.size,4)
 assert.equal(Foes.create(1),null)
})

test('misses, two-hit fan cap, chain damage, defeat and reset',()=>{
 for(const stage of stages){
  const b=Foes.create(stage),hp=b.hp,volley={hits:0}
  Foes.step(b,1.2,assert.fail)
  assert.equal(Foes.hit(b,{x:b.x+100,y:b.y,volley}),false)
  assert.equal(Foes.hit(b,{x:b.x,y:b.y+70,volley}),false)
  for(let i=0;i<5;i++)assert.equal(Foes.hit(b,{...b,volley}),i<2)
  assert.ok(Foes.hit(b,{...b,chain:true}))
  assert.equal(b.hp,hp-5)
  for(let i=0;i<hp;i++)Foes.hit(b,{...b,chain:true})
  assert.equal(b.hp,0)
  assert.equal(Foes.hit(b,b),false)
  assert.deepEqual(b.lanes,[])
  Foes.step(b,30,assert.fail)
  assert.equal(Foes.create(stage).hp,hp)
 }
})

test('the Queen preserves pending warnings and alternates aimed and open volleys',()=>{
 const b=Foes.create(3)
 Foes.step(b,1.1,assert.fail,112)
 const pending=structuredClone(b.lanes)
 for(let i=0;i<4;i++)Foes.hit(b,{...b,chain:true})
 assert.equal(b.enraged,true)
 const drops=[]
 const release=(x,y,kind)=>drops.push({x,y,kind})
 Foes.step(b,.91,release,700)
 assert.deepEqual(drops,pending)
 for(const aimed of [true,false,true]){
  drops.length=0
  Foes.step(b,1.55,assert.fail,201)
  assert.equal(b.lockedX,aimed?201:null)
  const forecast=structuredClone(b.lanes)
  Foes.step(b,.94,release,630)
  assert.deepEqual(drops,forecast)
  assert.equal(b.lockedX,null)
  assert.equal(b.next,2+2.5*b.wave)
  Foes.step(b,.01,assert.fail)
 }
})

test('every Queen lock leaves a safe position reachable at base speed before release',()=>{
 const waves=require('../../waves.js')
 const speed=require('../../gear.js').speed([],0)
 for(let x=waves.left;x<=waves.right;x++){
  const b=Foes.create(3)
  for(let i=0;i<12;i++)Foes.hit(b,b)
  Foes.step(b,1.06,assert.fail,x)
  assert.equal(b.lanes[0].x,x)
  assert.ok(b.lanes.every(m=>m.x>=32&&m.x<=768))
  const refuge=x+(x<400?157:-157)
  assert.ok(refuge>=waves.left&&refuge<=waves.right)
  assert.ok(b.lanes.every(m=>Math.abs(m.x-refuge)>=waves.gap+18))
  assert.ok(Math.abs(x-refuge)/speed<b.warning-.3)
 }
})

test('half-health King honors pending lanes then increases speed and density',()=>{
 const b=Foes.create(10)
 Foes.step(b,1.5,assert.fail)
 const pending=b.lanes.map(drop=>({...drop})),drops=[]
 const spawn=(x,y,kind)=>drops.push({x,y,kind})
 const half=b.hp/2
 while(b.hp>half+3)Foes.hit(b,{...b,chain:true})
 assert.equal(b.enraged,false)
 Foes.hit(b,{...b,chain:true})
 assert.equal(b.enraged,true)
 Foes.step(b,.5,spawn)
 assert.deepEqual(drops,pending)
 drops.length=0
 Foes.step(b,1.5,spawn)
 assert.ok(drops.length>pending.length)
})

test('late bosses change altitude with bounded, reproducible paths',()=>{
 for(const stage of [7,10]){
  const b=Foes.create(stage),ys=[b.y]
  let last=b.x,turns=0,sign=1
  for(let frame=1;frame<=720;frame++){
   Foes.step(b,1/60,()=>{})
   assert.ok(Math.abs(b.y-ys.at(-1))<=3)
   if(stage===7&&frame%126===120)assert.equal(b.y,210)
   if(stage===10){
    assert.ok(Math.abs(b.x-last)<=3)
    if((b.x-last)*sign<0){turns++;sign*=-1}
   }
   ys.push(b.y)
   last=b.x
  }
  if(stage===10)assert.equal(turns,4)
  assert.ok(Math.max(...ys)-Math.min(...ys)>=70)
  const single=Foes.create(stage)
  Foes.step(single,12,()=>{})
  assert.deepEqual([single.x,single.y],[b.x,b.y])
 }
})

test('animated boss sprites stay in the playfield, clear of HUD',()=>{
 function render(b){
  const pixels=[]
  let x=0,y=0,scale=1,depth=0
  Foes.draw({
   save(){depth++},restore(){depth--},
   translate(dx,dy){x=dx;y=dy},
   scale(n){scale=n},
   fillRect(dx,dy,w,h){
    const left=x+dx*scale,top=y+dy*scale,right=left+w*scale
    assert.ok(left>=0&&right<=800&&top>=0&&top+h*scale<=400)
    if(top<54)assert.ok(left>189&&right<608)
    if(scale===4)pixels.push([dx,dy,w,h,this.fillStyle])
   }
  },b)
  assert.equal(depth,0)
  assert.ok(pixels.length>40)
  return pixels
 }
 for(const stage of stages){
  const b=Foes.create(stage),idle=render(b)
  Foes.step(b,.25,assert.fail)
  assert.notDeepEqual(render(b),idle)
  for(let i=0;i<300;i++){
   if(i===150)for(let j=0;j<6;j++)Foes.hit(b,{...b,chain:true})
   Foes.step(b,.1,()=>{})
   render(b)
  }
 }
})
