'use strict'
const Waves=(()=>{
 const gap=45,left=62,right=738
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
 return {move,crystal,warning,gap,left,right}
})()
if(typeof module!=='undefined')module.exports=Waves
