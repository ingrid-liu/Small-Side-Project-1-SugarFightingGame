'use strict'
const Waves=(()=>{
 const gap=45,left=62,right=738
 function candy(x,y,kind,stage,t,world,volley){
  const v=(87+t*1.35)*(stage>3?1+(stage-3)*.04:1)
  return {x,y,kind,v,passed:false,origin:x,born:world,hp:1,volley}
 }
 // Merge overlapping danger zones before looking for room between them.
 function warning(lanes){
  const centers=lanes.map(l=>typeof l==='number'?l:l.x).sort((a,b)=>a-b)
  const bands=[]
  for(const x of centers){
   const last=bands.at(-1)
   if(last&&x-gap<=last.end)last.end=x+gap
   else bands.push({start:x-gap,end:x+gap})
  }
  let edge=left,opening=null
  for(const {start,end} of [...bands,{start:right,end:right}]){
   const width=Math.min(start,right)-edge
   if(centers.length&&width>=36&&width>(opening?.width||0)){
    opening={x:Math.round(edge+width/2),width}
   }
   edge=Math.max(edge,end)
  }
  return {centers,bands,opening}
 }
 function escapeX(b,{centers,opening}){
  // Aimed pairs leave a reachable gap, even if a wider one lies farther away.
  return b.lockedX==null?opening?.x:(centers[1]+centers[2])/2
 }
 // Lock to the player's position once, then use enemy time so Deep Freeze
 // suspends both the warning meter and impact.
 function strike(run,stage){
  const crown=stage===10
  if((stage!==8&&stage!==9&&!crown)||run.practice||run.rehearsal)return
  const now=run.world
  if(run.impact&&now>=run.impact.until)run.impact=null
  if(!run.hazard){
   // Leave a clean handoff to the king's own lane telegraphs, even with Freeze.
   if(now<(run.nextStrike??(crown?4:9))||run.t>=(crown?26:58))return
   const x=Math.round(run.x)
   const centers=stage===9?[x,x+(x>400?-165:165)]:[x]
   run.hazard={centers,warning:1.4,next:now+1.4,time:now}
   run.nextStrike=now+(crown?3.5:stage===8?12:9)
   return 'warn'
  }
  const h=run.hazard
  h.time=now
  if(now<h.next)return
  run.hazard=null
  return resolveStrike(run,h.centers)
 }
 function resolveStrike(run,centers){
  run.impact={centers,until:run.world+.18}
  const distance=Math.min(...centers.map(x=>Math.abs(run.x-x)))
  if(distance<gap)return 'hit'
  return distance<(run.ids.includes('magnet')?117:87)?'graze':'miss'
 }
 // Scatter the spare space between drops, preserving a minimum gap but
 // allowing clusters on either side. Keep the lowest drop away from Taro.
 function opening(rng=Math.random){
  // Most openings leave a lane above the starting position. A bounded
  // redraw also keeps fixed test streams and unusual seeds terminating.
  let lanes
  for(let attempt=0;attempt<5;attempt++){
   lanes=Array.from({length:5},()=>Math.floor(rng()*413))
    .sort((a,b)=>a-b).map((x,i)=>50+i*72+x)
   if(!lanes.some(x=>Math.abs(x-458)<45)||rng()<.13)break
  }
  for(let i=lanes.length-1;i>0;i--){
   const j=Math.floor(rng()*(i+1))
   ;[lanes[i],lanes[j]]=[lanes[j],lanes[i]]
  }
  const group=lanes.map((x,i)=>({x,y:154-52*i+Math.floor(rng()*32),kind:Math.floor(rng()*3)}))
  const low=group.find(m=>Math.abs(m.x-458)>140)
  low.y=202+Math.floor(rng()*32)
  return {group,next:1.15+rng()*.7,rain:3.8+rng()*3.4}
 }
 function sprinkle(time,rng=Math.random){
  return {x:50+Math.floor(rng()*701),kind:Math.floor(rng()*3),
   delay:(time<30?6:4)*(.62+.76*rng())}
 }
 // Leave the final approach predictable even in the factory.
 function formation(stage,index,time,rng=Math.random){
  const late=time>=45
  const swarm=stage>=3&&index%5===3
  const count=swarm?12:late?5:time>=15?4:3
  const cols=swarm?4:count
  const paired=stage===4&&!swarm&&index%2===0
  const spacing=paired?96+Math.floor(rng()*14):62+Math.floor(rng()*23)
  const span=spacing*(cols-1)
  const start=60+Math.floor(rng()*(680-span))
  const shape=Math.floor(rng()*3)
  const specialSlot=stage>=6&&!swarm?Math.floor(rng()*cols):-1
  const group=[]
  for(let j=0;j<count;j++){
   const col=j%cols
   const offset=swarm?Math.floor(j/cols)*65:shape===0?col%2*49:shape===1?col*24:Math.abs(col-(cols-1)/2)*32
   const x=start+col*spacing
   const kind=Math.floor(rng()*3)
   const special=j===specialSlot
   const role=special&&stage>=9&&index%4===0&&time<(stage===10?24:54)?'cannon':
    special&&stage>=8&&index%4===2?'spitter':
    special&&stage>=6&&index%3===1?'bounce':null
   group.push({x,y:-32-offset,kind,role,swarm,roll:rng()})
  }
  if(paired){
   for(let i=0;i<2;i++)Object.assign(group[i],{role:'gummy',pair:index,kind:i,y:-32})
  }
  return {group,delay:(swarm?3.25:late?1.35:time>=15?2.05:2.85)*(.88+rng()*.24)}
 }
 function move(m,stage,now,dt){
  if(m.role==='bolt'){
   m.y+=m.v*dt
   m.x=boltX(m.origin,m.targetX,m.y)
   return
  }
  if(m.role==='cannon'){
   m.y=m.fired?m.y+m.v*dt:Math.min(100,m.y+125*dt)
   return
  }
  if(m.role==='bounce'||m.role==='drop'||m.role==='hatch'){
   m.x+=m.vx*dt
   if(m.x<35||m.x>765){
    m.x=m.x<35?70-m.x:1530-m.x
    m.vx=-m.vx
   }
   m.y+=m.v*dt
   if(m.role==='bounce'&&m.y>=372&&m.v>0&&!m.bounced){
    m.bounced=true
    m.v=-m.v
   }else if(m.y<=62&&m.v<0){
    m.v=-m.v
    m.passed=false
   }
   return
  }
  const age=now-m.born
  const ease=Math.max(0,Math.min(1,(269-m.y)/90))
  const side=m.kind===1?-1:1
  let sway=0,rate=1
  m.iced=stage===6&&!m.volley&&!m.swarm&&age>.6&&age<1.05
  if(!m.volley&&!m.swarm)switch(stage){
   case 2:sway=54*Math.sin(2.4*age);break
   case 4:{
    // Settle before the last approach, including fast chocolates.
    const drift=m.role==='gummy'?30*Math.sin(age*3):side*72*Math.abs(Math.sin(age*2))
    sway=drift*Math.max(0,Math.min(1,(170-m.y)/100))
    break
   }
   case 5:sway=64*Math.sin(1.75*age+m.origin/190);break
   case 6:
    if(m.iced)rate=0
    if(age>=1.05)rate=1.12
    break
   case 7:rate=age<.65?.64:1.12;break
   case 8:sway=84*Math.sin(age*1.85+side);break
   case 9:sway=side*71*Math.min(1,Math.max(0,(age-.35)*3));break
   case 10:sway=side*60*Math.sin(2.75*age);break
  }
  m.y+=m.v*dt*rate
  m.x=Math.max(30,Math.min(770,m.origin+sway*ease))
 }
 function crystal(g,x,y){
  g.save()
  g.translate(x,y)
  for(const [width,height,color] of [[34,32,'#164f89'],[31,29,'#eaffff'],[28,26,'#63deff88']]){
   g.fillStyle=color
   for(let i=-height;i<height;i+=2){
    const w=width-Math.max(0,Math.abs(i+1)-height+12)
    if(width===28)g.fillRect(-w,i,2*w,2)
    else{
     g.fillRect(-w,i,4,2)
     g.fillRect(w-4,i,4,2)
     if(Math.abs(i+1)>height-4)g.fillRect(-w,i,2*w,2)
    }
   }
  }
  g.fillStyle='#fff'
  for(const [dx,dy] of [[-20,-17],[20,14]]){
   g.fillRect(dx-2,dy-8,4,16)
   g.fillRect(dx-8,dy-2,16,4)
  }
  g.restore()
 }
 // Finish the diagonal before entering the player's collision band.
 function boltX(origin,target,y){
  const t=Math.min(1,Math.max(0,(y-100)/164))
  return origin+(target-origin)*t*(2-t)
 }
 function tick(sweets,stage,now,dt,playerX,boss){
  // Anchor the escort to enemy time so Freeze and the aim preview agree.
  if(stage===5&&boss?.hp&&boss.lanes.length&&boss.wave%2===0&&boss.escort!==boss.wave){
   boss.escort=boss.wave
   for(const offset of [-52,0,52]){
    sweets.push({role:'guard',type:'chocolate',hp:1,radius:25,
     offset,until:boss.next+.55,volley:true})
   }
  }
  const count=sweets.length
  let locked=false
  for(let i=0;i<count;i++){
   const m=sweets[i]
   if(m.dead)continue
   if(m.role==='guard'){
    if(!boss?.hp||boss.time>=m.until)m.dead=true
    else{
     const spread=Math.max(0,(boss.time-m.until+.22)/.22)
     m.x=boss.x+m.offset*(1+spread)
     m.y=218-36*spread
    }
    continue
   }
   move(m,stage,now,dt)
   if(m.role==='cannon'&&!m.fired&&m.y===100){
    if(m.cast==null){
     m.cast=now+1
     m.targetX=playerX
     locked=true
    }else if(now>=m.cast){
     m.fired=true
     const v=164/Math.max(.62,Math.abs(m.targetX-m.x)/520)
     sweets.push({...candy(m.x,100,0,stage,0,now,false),role:'bolt',targetX:m.targetX,v,radius:15,gap:30})
    }
   }
   if(m.role!=='spitter'||m.fired||m.y<55)continue
   m.cast??=now+.72
   if(now<m.cast)continue
   m.fired=true
   // Near a wall the outward shot would reflect onto its sibling.
   const speeds=m.x<55?[38,104]:m.x>745?[-104,-38]:[-104,104]
   for(const vx of speeds){
    sweets.push({...candy(m.x,m.y,1,stage,0,now,false),role:'drop',v:185,vx,radius:17,gap:32})
   }
  }
  return locked
 }
 return {candy,opening,sprinkle,formation,tick,move,boltX,crystal,warning,escapeX,strike,resolveStrike,gap,left,right}
})()
if(typeof module!=='undefined')module.exports=Waves
