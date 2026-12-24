'use strict'
const Chain=(()=>{
 const gear=typeof module==='undefined'?Gear:require('./gear.js')
 const waves=typeof module==='undefined'?Waves:require('./waves.js')
 const tower=typeof module==='undefined'?Tower:require('./tower.js')
 const arrivals=typeof module==='undefined'?bossArrival:require('./story.js').bossArrival
 function encounterFor(stage){
  if(typeof module==='undefined')return stage===1?Shortcake:Foes
  return stage===1?require('./boss.js'):require('./foes.js')
 }
 const threadSeconds=2
 const linkDelay=.09
 function threaded(run){return run.threadUntil!=null&&run.t<=run.threadUntil}
 function launch(x){return {x,y:261,v:460,chain:true}}
 function contact(sweets,shot){
  const bonus=shot.chain?12:0
  return sweets.find(m=>{
   if(m.dead||m===shot.previous)return false
   const radius=(m.radius||30)+bonus
   const dy=m.y-shot.y
   return Math.abs(dy)<radius&&Math.hypot(m.x-shot.x,dy)<radius
  })
 }
 function partner(first,sweets){
  if(first.pair==null)return
  return sweets.find(m=>m!==first&&!m.dead&&m.pair===first.pair)
 }
 function path(first,sweets,ids){
  const targets=[first],limit=ids.includes('pulse')?16:12
  while(targets.length<limit){
   const from=targets.at(-1)
   const twin=partner(from,sweets)
   if(twin&&!targets.includes(twin)&&twin.y>0&&twin.y<375){
    targets.push(twin)
    continue
   }
   let nearest,reach=gear.reach(ids)
   for(const m of sweets){
    if(m.dead||m.y<=0||m.y>=375||targets.includes(m))continue
    const d=Math.hypot(m.x-from.x,m.y-from.y)
    if(d<reach){nearest=m;reach=d}
   }
   if(!nearest)break
   targets.push(nearest)
  }
  return targets
 }

 // Replay existing shots and imminent boss volleys on copies of the field.
 function aim(s,stage){
  const miss={route:[],damage:0}
  if(s.power!==100||(!s.boss&&s.sweets.length<2))return miss
  const sweets=s.sweets.map(source=>({...source,source}))
  const volleys=new Map()
  const shots=s.shots.map(b=>{
   if(b.volley&&!volleys.has(b.volley))volleys.set(b.volley,{...b.volley})
   return {...b,volley:volleys.get(b.volley),previous:sweets.find(m=>m.source===b.previous)}
  })
  const probe={...launch(s.x),parry:s.parry,stitch:s.ids.includes('stitch')},dt=1/120
  let boss=s.boss&&{...s.boss,lanes:s.boss.lanes.slice()}
  let encounter=s.encounter,world=s.world,t=s.t??0,ice=s.ice
  // A probe flies for less than the 1.3s hit immunity. Only an unprotected
  // last heart can end the run before the projectile reaches its target.
  let fragile=s.life===1&&!gear.protection(s),safe=s.safe??0
  let heal=Infinity
  const canHeal=fragile&&s.ids.includes('mint')&&!s.used.includes('mint')
  if(canHeal){
   for(const link of s.links)if(!link.done&&link.n>=3)heal=Math.min(heal,link.delay-link.age)
  }
  let strike=s.hazard
  while(probe.y>0){
   let lethalStrike=false
   t+=dt
   ice+=dt
   safe-=dt
   if(!boss&&t>=arrivals[stage]){
    encounter=encounterFor(stage)
    boss=encounter.create(stage)
   }
   if(!gear.frozen(s.ids,ice)){
    world+=dt
    if(strike&&world>=strike.next){
     lethalStrike=fragile&&safe<=0&&strike.centers.some(x=>Math.abs(x-s.x)<waves.gap)
     strike=null
    }
    if(boss){
     const vent=encounter.step(boss,dt,(x,y,kind,pattern)=>{
      const m=waves.candy(x,y,kind,stage,s.evil?Math.min(60,30+boss.time):t,world,true)
      if(pattern?.role==='hatch')Object.assign(m,pattern,{v:154,radius:18,gap:31})
      sweets.push(m)
     },s.x)
     if(boss.cell&&vent&&fragile&&safe<=0&&vent.some(x=>Math.abs(x-s.x)<waves.gap))lethalStrike=true
     if(stage===7&&fragile&&safe<=0&&Math.abs(vent-s.x)<waves.gap)lethalStrike=true
    }
    waves.tick(sweets,stage,world,dt,s.x,boss)
   }
   for(const b of shots){
    if(b.dead)continue
    b.y-=dt*b.v
    b.x+=dt*(b.vx||0)
    const m=contact(sweets,b)
    if(!m){
     if(boss&&encounter.hit(boss,b))b.dead=true
     continue
    }
    if(b.pierce){b.pierce=false;b.previous=m}
    else b.dead=true
    if(b.chain){
     const route=path(m,sweets,s.ids)
     if(route.length>=3&&canHeal)heal=Math.min(heal,2*linkDelay)
     for(const target of route)target.dead=true
    }
    else if(tower.damage(m)){
     m.dead=true
     const twin=partner(m,sweets)
     if(twin)twin.dead=true
    }
   }
   probe.y-=dt*probe.v
   const first=contact(sweets,probe)
   if(first){
    const route=path(first,sweets,s.ids)
    if(route.some(m=>!m.source||m.source.y<0))return miss
    if(route.length<2)return boss?{...miss,blocker:first.source}:miss
    return {route:route.map(m=>m.source),damage:0}
   }
   if(boss){
    const hp=boss.hp
    if(encounter.hit(boss,probe))return s.boss?{route:[],damage:hp-boss.hp}:miss
   }
   // Shots on the final tick still score, even on a losing trade.
   if(lethalStrike||boss?.hp===0||t>=(s.evil?.limit??60))return miss
   // Pending links resolve after shots but before body contact.
   heal-=dt
   if(heal<=0)fragile=false
   for(const m of sweets){
    if(!m.dead&&!m.passed&&m.y>=269&&m.y<370&&Math.abs(s.x-m.x)<(m.gap||waves.gap)){
     if(fragile&&safe<=0)return miss
     m.dead=true
    }
    if(m.y>=331)m.passed=true
   }
  }
  return miss
 }
 function preview(s,stage){return aim(s,stage).route}
 return {launch,contact,path,partner,preview,aim,encounterFor,threadSeconds,threaded,linkDelay}
})()
if(typeof module!=='undefined')module.exports=Chain
