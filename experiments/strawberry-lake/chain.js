'use strict'
const Chain=(()=>{
 const gear=typeof module==='undefined'?Gear:require('./gear.js')
 const waves=typeof module==='undefined'?Waves:require('./waves.js')
 const tower=typeof module==='undefined'?Tower:require('./tower.js')
 const threadSeconds=2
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
 function path(first,sweets,ids){
  const targets=[first],limit=ids.includes('pulse')?5:4
  while(targets.length<limit){
   const from=targets.at(-1)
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

 // Predict only the visible field, not future inputs or newly spawned waves.
 function preview(s,stage){
  if(s.power!==100||s.sweets.length<2)return []
  const sweets=s.sweets.map(source=>({...source,source}))
  const volleys=new Map()
  const shots=s.shots.map(b=>{
   if(b.volley&&!volleys.has(b.volley))volleys.set(b.volley,{...b.volley})
   return {...b,volley:volleys.get(b.volley),previous:sweets.find(m=>m.source===b.previous)}
  })
  const probe=launch(s.x),dt=1/120
  const boss=s.boss&&{...s.boss,lanes:s.boss.lanes.slice()}
  let world=s.world
  for(let i=1;probe.y>0;i++){
   if(!gear.frozen(s.ids,s.ice+i*dt)){
    world+=dt
    if(boss)s.encounter.step(boss,dt,()=>{})
    for(const m of sweets)if(!m.dead)waves.move(m,stage,world,dt)
   }
   for(const b of shots){
    if(b.dead)continue
    b.y-=dt*b.v
    b.x+=dt*(b.vx||0)
    const m=contact(sweets,b)
    if(!m){
     if(boss&&s.encounter.hit(boss,b))b.dead=true
     continue
    }
    if(b.pierce){b.pierce=false;b.previous=m}
    else b.dead=true
    if(b.chain)for(const target of path(m,sweets,s.ids))target.dead=true
    else m.dead=tower.damage(m)
   }
   probe.y-=dt*probe.v
   const first=contact(sweets,probe)
   if(first){
    const route=path(first,sweets,s.ids)
    if(route.length<2||route.some(m=>m.source.y<0))return []
    return route.map(m=>m.source)
   }
   if(boss&&s.encounter.hit(boss,probe))break
   for(const m of sweets){
    if(!m.passed&&m.y>=269&&m.y<370&&Math.abs(s.x-m.x)<(m.gap||waves.gap))m.dead=true
    if(m.y>=331)m.passed=true
   }
  }
  return []
 }
 return {launch,contact,path,preview,threadSeconds,threaded}
})()
if(typeof module!=='undefined')module.exports=Chain
