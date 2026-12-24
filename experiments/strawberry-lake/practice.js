'use strict'
const Practice=(()=>{
 function target(x,y,kind,v=0){
  spawn(x,y,kind)
  s.sweets.at(-1).v=v
 }
 function pair(){
  target(335,75,0,105)
  target(465,75,0,105)
 }
 function start(){
  startAudio()
  stage=1
  checkpoint=[]
  reset()
  s.x=220
  s.practice={aim:false}
  s.next=s.rain=Infinity
  s.sweets=[]
  pair()
  status('play')
 }
 function step(){
  if(!s.practice.aim){
   if(s.power===100){
    s.practice.aim=true
    s.sweets=[]
    target(400,195,1)
    target(400,100,2)
    target(500,100,0)
    target(500,195,1)
   }else if(!s.sweets.length)pair()
   return
  }
  if(s.shots.length||s.links.length||s.fx.length)return
  if(s.best===4)return status('practiced')
  if(!s.power){
   charge(100)
   burst(s.x,210,'Try again',gold)
  }
 }
 function lanes(){
  if(!s.practice.aim){
   const inside=abs(s.x-400)<=20
   box(380,64,40,315,inside?'#cdff7566':'#fffad255')
   box(377,376,46,10,ink)
   box(380,378,40,6,inside?'#cdff75':gold)
   if(!inside){
    const dir=s.x<400?1:-1
    for(let i=-3;i<=3;i++)box(397-abs(i)*5*dir,296+i*5,7,5,ink)
   }
  }else if(s.power===100){
   const aligned=s.sweets.some(m=>abs(m.x-s.x)<42)
   for(let y=255;y>64;y-=14)box(round(s.x)-2,y,4,8,aligned?'#cdff75':ink)
  }
 }
 function hud(){
  box(15,14,174,39)
  label('PRACTICE',102,34,18,gold)
  box(608,14,176,39)
  label('CHAIN',650,34,16,pink)
  box(690,29,78,10,'#805669')
  box(690,29,round(78*s.power/100),10,'#cafa69')
  const aim=s.practice.aim
  box(265,402,270,34)
  label(!aim?'Graze  '+s.power/50+' / 2':s.power===100?'X  Chain ready!':'Chain  '+s.best+' / 4',400,420,19,aim?'#cafa69':gold)
  if(state==='play')return
  box(0,0,800,450,'#24132777')
  box(230,165,340,115)
  label(state==='pause'?'Paused':'4x CHAIN!',400,204,32,gold)
  label(state==='pause'?'Practice':'+1,000 points',400,248,19)
 }
 return {start,step,lanes,hud}
})()
