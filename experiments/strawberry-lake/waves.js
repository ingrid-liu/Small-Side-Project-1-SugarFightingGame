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
 // Lock to the player's position once, then use enemy time so Deep Freeze
 // suspends both the warning meter and impact.
 function strike(run,stage){
  const crown=stage===10
  if((stage!==8&&stage!==9&&!crown)||run.practice||run.rehearsal)return
  const now=run.world
  if(run.impact&&now>=run.impact.until)run.impact=null
  if(!run.hazard){
   // Leave a clean handoff to the king's own lane telegraphs, even with Freeze.
   if(now<(run.nextStrike??(crown?5:9))||run.t>=(crown?26:58))return
   const x=Math.round(run.x)
   const centers=stage===9?[x,x+(x>400?-165:165)]:[x]
   run.hazard={centers,warning:1.4,next:now+1.4,time:now}
   run.nextStrike=now+(crown?4:stage===8?12:9)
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
 // Leave the final approach predictable even in the factory.
 function move(m,stage,now,dt){
  const age=now-m.born
  const ease=Math.max(0,Math.min(1,(269-m.y)/90))
  const side=m.kind===1?-1:1
  let sway=0,rate=1
  m.iced=stage===6&&!m.volley&&age>.6&&age<1.05
  if(!m.volley)switch(stage){
   case 2:sway=54*Math.sin(2.4*age);break
   case 4:sway=side*72*Math.abs(Math.sin(age*2));break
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
 return {candy,move,crystal,warning,strike,resolveStrike,gap,left,right}
})()
if(typeof module!=='undefined')module.exports=Waves
