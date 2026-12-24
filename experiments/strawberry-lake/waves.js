'use strict'
const Waves=(()=>{
 // Leave the final approach predictable even in the factory.
 function move(m,stage,now,dt){
  const age=now-m.born
  const ease=Math.max(0,Math.min(1,(269-m.y)/90))
  const side=m.kind===1?-1:1
  let sway=0,rate=1
  if(!m.volley)switch(stage){
   case 2:sway=54*Math.sin(2.4*age);break
   case 4:sway=side*72*Math.abs(Math.sin(age*2));break
   case 5:sway=64*Math.sin(1.75*age+m.origin/190);break
   case 6:
    if(age>.6&&age<1.05)rate=0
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
 return {move}
})()
if(typeof module!=='undefined')module.exports=Waves
