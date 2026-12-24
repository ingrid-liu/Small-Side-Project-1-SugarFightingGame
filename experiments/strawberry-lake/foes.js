'use strict'
const Foes = (() => {
 const styles={
  3:{hp:24,period:2.5,color:'#fb659f',width:68,height:36},
  5:{hp:32,period:2.25,color:'#ea8452',width:60,height:48},
  7:{hp:54,period:2.1,color:'#ff5528',width:68,height:40},
  10:{hp:76,period:2,color:'#ae75ff',width:64,height:44}
 }
 const warning=.95
 function create(stage){
  const style=styles[stage]
  if(!style)return null
  const boss={stage,hp:style.hp,maxHp:style.hp,warning,time:0,flash:0,next:2,wave:0,lanes:[],enraged:false}
  position(boss)
  return boss
 }
 function pattern(b,playerX){
  const n=b.wave, side=n%2?-1:1
  switch(b.stage){
   case 3:{
    if(b.enraged&&b.aimNext){
     // Keep a refuge on the inside even when Taro hugs the arena edge.
     b.lockedX=Math.round(playerX)
     const inward=b.lockedX<400?1:-1
     return [0,76,238,314].map((offset,i)=>({
      x:b.lockedX+inward*offset,y:i<2?168:112,kind:i%2
     }))
    }
    // Twin sandwiches with a broad opening between the pairs.
    const center=400+Math.round(140*Math.sin(n*2))
    return [-204,-128,128,204].map((dx,i)=>({x:center+dx,y:i===1||i===2?168:126,kind:i%2}))
   }
   case 5:
    return [0,1,2,3,4].map(i=>({x:400+side*(i-2)*144,y:178-27*i,kind:2}))
   case 7:{
    if(n%2)return [{x:Math.round(playerX),vent:true}]
    const vent=[400,282,518][n/2%3]
    return [0,-1,1,-2,2].map(i=>({x:vent+i*(n%4?100:124),y:178-48*Math.abs(i),kind:Math.abs(i)%2}))
   }
   case 10:{
    // Move the missing tooth across the crown, keeping one wide escape lane.
    const gap=[2,5,3,1,4][n%5]
    const spacing=b.enraged?92:106
    return Array.from({length:b.enraged?8:7},(_,i)=>i).filter(i=>i!==gap)
     .map(i=>({x:400+(i-(b.enraged?3.5:3))*spacing,y:i%2?174:116,kind:(n+i)%3}))
   }
  }
 }
 function position(b){
  const t=b.time
  switch(b.stage){
   case 3:b.x=400+214*Math.sin(.72*t);b.y=144+9*Math.sin(2.16*t);break
   case 5:b.x=400+232*Math.sin(.85*t);b.y=150-24*Math.abs(Math.sin(2.55*t));break
   case 7:{
    // Land on each volley, then spring clear of the rising caramel.
    const phase=((t+.1)%styles[7].period)/styles[7].period
    b.x=400+202*Math.sin(.92*t)
    b.y=210-74*4*phase*(1-phase)
    break
   }
   case 10:{
    // Reflect on independent axes without accumulating frame-step drift.
    const bounce=u=>1-Math.abs(u%2-1)
    b.x=158+484*bounce(.5+t/3)
    b.y=136+86*bounce(t/1.28)
    break
   }
  }
  b.x=Math.round(b.x)
  b.y=Math.round(b.y)
 }
 function step(b,dt,spawn,playerX=400){
  if(!b.hp)return
  b.time+=dt
  const t=b.time
  b.flash=Math.max(0,b.flash-dt)
  position(b)
  let eruption
  while(t>=b.next-b.warning){
   if(!b.lanes.length)b.lanes=pattern(b,playerX)
   if(t<b.next)break
   if(b.lanes[0].vent)eruption=b.lanes[0].x
   else for(const {x,y,kind} of b.lanes)spawn(x,y,kind)
   if(b.stage===3&&b.enraged){
    b.aimNext=b.lockedX==null
    b.lockedX=null
   }
   b.lanes=[]
   b.wave++
   b.warning=b.stage===7&&b.wave%2?1.4:warning
   b.next+=b.stage===10&&b.enraged?1.48:styles[b.stage].period
  }
  return eruption
 }
 function chainDamage(shot){
  return (shot.parry?6:3)+(shot.stitch?2:0)
 }
 function hit(b,shot){
  const style=styles[b.stage]
  if(!b.hp||Math.abs(shot.x-b.x)>style.width||Math.abs(shot.y-b.y)>style.height)return false
  if(shot.volley){
   if(shot.volley.hits>=2)return false
   shot.volley.hits++
  }
  b.hp=Math.max(0,b.hp-(shot.chain?chainDamage(shot):1))
  b.flash=.12
  if((b.stage===10||b.stage===3)&&!b.enraged&&b.hp>0&&b.hp<=style.hp/2){
   b.enraged=true
   if(b.stage===3)b.aimNext=true
  }
  if(!b.hp)b.lanes=[]
  return true
 }

 const ink='#421838',cream='#fff6d9',gold='#ffc23e',ruby='#ef2954',mint='#61edd5'
 function draw(g,b,still=false){
  if(!b.hp)return
  const style=styles[b.stage],accent=b.enraged?ruby:style.color
  const poseTime=still?0:b.time
  const beat=Math.round(Math.sin(poseTime*6)),charging=b.lanes.length>0
  const sides=[-1,1]
  function r(x,y,w,h,c){
   g.fillStyle=c
   g.fillRect(x,y,w,h)
  }
  function pair(x,y,w,h,c){
   r(x,y,w,h,c)
   r(-x-w,y,w,h,c)
  }
  // Stepped corners, in four-pixel sprite units.
  function slab(x,y,w,h,c){
   r(x+2,y,w-4,h,c)
   r(x+1,y+1,w-2,h-2,c)
   r(x,y+2,w,h-4,c)
  }
  function spark(x,y,c){
   r(x-1,y,3,1,c)
   r(x,y-1,1,3,c)
  }
  function tiara(y,jewel){
   r(-7,y,14,5,ink)
   pair(5,y-3,3,5,ink)
   r(-2,y-5,4,7,ink)
   r(-6,y+1,12,3,gold)
   pair(6,y-2,1,4,cream)
   r(-1,y-4,2,6,gold)
   r(-2,y,4,3,jewel)
   r(-1,y,1,1,cream)
   pair(4,y+2,1,1,cream)
  }
  function queen(){
   for(const s of sides){
    const x=s*19,y=-3+s*beat
    slab(x-4,y-4,8,10,ink)
    slab(x-3,y-3,6,8,mint)
    r(x-3,y,6,2,cream)
    spark(x,y-2,cream)
   }
   slab(-16,0,32,10,ink)
   slab(-15,1,30,8,'#40b9ae')
   r(-14,4,28,3,mint)
   r(-17,-1,34,5,ink)
   r(-16,0,32,3,cream)
   for(let i=-15;i<16;i+=5)r(i,2,3,2,'#ffba94')
   slab(-18,-8,36,10,ink)
   slab(-14,-11,28,9,ink)
   slab(-17,-7,34,8,accent)
   slab(-13,-10,26,8,'#ff96ba')
   r(-11,-9,17,1,cream)
   for(let i=-16;i<16;i+=4)r(i,-1,2,2,'#db3978')
   if(b.enraged){
    for(const [x,y] of [[0,-10],[-1,-9],[-2,-8],[-1,-7],[0,-6],[-1,-5],[-2,-4]]){
     r(x,y,2,1,ink)
     r(x+2,y,1,1,cream)
    }
    pair(8,-8,3,1,ink)
    pair(7,-7,2,1,ink)
    if(b.lockedX!=null)pair(18,-3,2,2,ruby)
   }
   tiara(-14,b.enraged?ruby:mint)
   pair(8,-6,2,1,ink)
   pair(10,-2,3,1,'#df2969')
  }
  function truffle(){
   for(const s of sides){
    const x=s*17,y=s*beat*2
    slab(x-5,y,10,9,ink)
    slab(x-4,y+1,8,7,'#954336')
    for(let j=-3;j<=3;j+=3)r(x+j,y+6,1,2,cream)
   }
   for(const [y,w,h] of [[-13,8,26],[-11,12,22],[-7,15,15]])slab(-w,y,w*2,h,ink)
   slab(-11,-10,22,20,'#803634')
   slab(-14,-6,28,13,'#803634')
   slab(-7,-12,14,6,'#b96539')
   slab(-11,-9,22,6,'#b96539')
   for(const [x,y] of [[-11,4],[-9,-7],[-5,-10],[1,-8],[6,-10],[10,-5],[8,7],[-6,8]]){
    r(x,y,3,2,'#602337')
    r(x,y,2,1,gold)
   }
   r(-7,2,14,charging?6:4,ink)
   pair(3,2,2,3,cream)
   pair(3,5,1,1,cream)
   if(charging)r(-3,6,6,2,ruby)
  }
  function pudding(){
   for(let i=-2;i<=2;i++){
    const rise=Math.floor((poseTime*12+i*7+21)%10)
    slab(i*5-2,-10-rise,5,5,'#ab2830')
    r(i*5-1,-9-rise,3,3,rise>6?gold:accent)
   }
   for(let j=0;j<5;j++){
    const w=11+j*2,y=-10+j*4
    slab(-w,y,w*2,7,ink)
   }
   for(let j=0;j<5;j++){
    const w=11+j*2,y=-10+j*4
    slab(1-w,y+1,w*2-2,5,j===4?'#e88021':gold)
    if(j)r(3-w,y,2,4,cream)
   }
   slab(-12,-12,24,8,ink)
   slab(-11,-11,22,6,'#b92c25')
   r(-8,-10,16,3,accent)
   r(-5,-10,10,1,cream)
   for(const i of [-10,-4,1,8]){
   const h=7+Math.round(2*Math.sin(i+poseTime*5))
    r(i,-7,3,h,'#ba3021')
    r(i,-7,2,h-1,accent)
   }
   r(-16,8,32,1,'#ae4620')
  }
  function king(){
   const cape=b.enraged?'#b21542':'#7434aa'
   for(const s of sides){
    const x=s*19,y=beat*s
    slab(x-5,y-1,10,14,ink)
    slab(x-4,y,8,12,cape)
    r(x-3,y+9,6,2,gold)
    spark(x,y+4,cream)
    if(b.enraged)spark(x,-9-y*3,gold)
   }
   slab(-17,-11,34,23,ink)
   slab(-16,-10,32,21,'#e9a4d7')
   slab(-15,-10,30,18,b.enraged?'#ff9280':cream)
   pair(11,-7,2,8,'#ffbdca')
   for(let i=-12;i<=12;i+=4)r(i,-9,2,1,mint)
   tiara(-13,accent)
   pair(1,3,8,3,ink)
   pair(7,2,4,3,ink)
   pair(2,3,6,1,'#945071')
   slab(-4,6,8,7,ink)
   slab(-3,7,6,5,gold)
   r(-1,8,2,3,accent)
   if(b.enraged)pair(3,-5,7,2,ruby)
  }

  g.save()
  g.translate(b.x,b.y)
  g.scale(4,4)
  switch(b.stage){
   case 3:queen();break
   case 5:truffle();break
   case 7:pudding();break
   case 10:king();break
  }
  const eye=b.stage===3?-6:-3
  const blink=poseTime%3.2>3.08&&!charging
  pair(5,eye,3,blink?1:4,ink)
  if(!blink)pair(6,eye,1,1,b.enraged?gold:cream)
  if(b.stage!==3){
   pair(7,eye-2,3,1,ink)
   pair(4,eye-1,4,1,ink)
  }
  if(b.stage!==5){
   const y=eye+4
   r(-2,y,4,charging?4:1,ink)
   if(charging)r(-1,y+2,2,2,ruby)
  }
  if(b.flash)slab(-15,-9,30,18,'#ffffff88')
  g.restore()
 }
 return {create,step,hit,draw,chainDamage}
})()
if(typeof module!=='undefined')module.exports=Foes
