'use strict'
const Shortcake = (() => {
 const health = 18
 function create(){
  return {x:400,y:126,hp:health,time:0,flash:0,next:2,lanes:[]}
 }
 function step(b,dt,spawn){
  if(!b.hp)return
  b.time+=dt
  b.x=Math.round(400+236*Math.sin(b.time*.8))
  b.y=Math.round(126+9*Math.sin(b.time*3))
  b.flash=Math.max(0,b.flash-dt)
  if(!b.lanes.length && b.time>=b.next-.85){
   b.lanes=[-132,0,132].map(offset=>b.x+offset)
  }
  if(b.time>=b.next){
   b.lanes.forEach((x,i)=>spawn(x,162,i))
   b.lanes=[]
   b.next+=b.hp<=health/2?1.75:2.3
  }
 }
 function hit(b,shot){
  if(!b.hp||Math.abs(shot.x-b.x)>76||Math.abs(shot.y-b.y)>44)return false
  if(shot.volley){
   if(shot.volley.hits>=2)return false
   shot.volley.hits++
  }
  b.hp=Math.max(0,b.hp-(shot.chain?3:1))
  b.flash=.12
  return true
 }
 function draw(g,b){
  const dark='#521932',cream='#fff3db',red='#f33458'
  function rect(x,y,w,h,color){
   g.fillStyle=color;g.fillRect(x,y,w,h)
  }
  for(const x of b.lanes){
   rect(x-18,159,36,208,'#ff255326')
   rect(x-14,194,28,28,dark)
   rect(x-3,198,6,12,'#ffe777')
   rect(x-3,213,6,5,'#ffe777')
   rect(x-14,357,28,6,red)
  }
  rect(300,20,200,16,dark)
  rect(304,24,Math.ceil(192*b.hp/health),8,red)
  g.save()
  g.translate(b.x,b.y)
  g.scale(4,4)
  rect(-19,-8,38,18,dark)
  rect(-17,-10,34,21,dark)
  rect(-18,-7,36,16,'#ffb960')
  rect(-18,3,36,4,red)
  rect(-18,4,36,2,cream)
  rect(-16,-9,32,2,cream)
  rect(-18,-7,36,7,b.flash?'white':cream)
  for(let x=-17;x<17;x+=6)rect(x,0,4,2,cream)
  for(const sign of [-1,1]){
   rect(sign*7-1,-4,2,5,dark)
   rect(sign*8-2,-5,4,1,dark)
   rect(sign*12-2,0,4,2,'#ff8082')
  }
  rect(-2,1,4,1,dark)
  rect(-1,0,2,1,dark)
  rect(-5,-14,10,5,dark)
  rect(-4,-15,8,5,red)
  rect(-2,-16,4,2,'#6ac440')
  rect(-3,-13,1,1,cream)
  rect(1,-12,1,1,cream)
  if(b.flash)rect(-18,-7,36,16,'#ffffff99')
  g.restore()
 }
 return {create,step,hit,draw}
})()
if(typeof module!=='undefined')module.exports=Shortcake
