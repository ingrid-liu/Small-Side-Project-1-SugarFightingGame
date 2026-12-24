'use strict'
const Practice=(()=>{
 let origin
 function drill(role,level){
  origin??={s,state,stage,notice:get('encounter').textContent}
  startAudio()
  stage=level
  reset([])
  s.practice={role,count:0}
  s.next=s.rain=Infinity
  s.sweets=[]
  nextEnemy()
  status('play')
 }
 function nextEnemy(){
  const {role,count}=s.practice
  const x=role==='bounce'?[110,690,175][count]:[520,260,400][count]
  spawn(x,20,1,{role})
 }
 function drillStep(){
  const drill=s.practice
  if(s.sweets.length||s.links.length)return
  if(!drill.until){
   drill.until=s.t+.6
   if(drill.touched)burst(s.x,188,English.practice.again,pink)
   else drill.count++
  }
  if(s.t<drill.until)return
  if(drill.count===3)return status('practiced')
  drill.until=0
  drill.touched=false
  s.shots=[]
  nextEnemy()
 }
 function leaveDrill(){
  const {role}=s.practice
  stage=origin.stage
  s=origin.s
  refreshKit()
  status(origin.state,true)
  get('encounter').textContent=origin.notice
  origin=null
  openGuide(role)
 }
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
  if(s.practice.role)return drillStep()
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
   burst(s.x,210,English.practice.again,gold)
  }
 }
 function lanes(){
  if(s.practice.role)return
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
  label(English.practice.title,102,34,18,gold)
  box(608,14,176,39)
  label(English.practice.chain,650,34,16,pink)
  box(690,29,78,10,'#805669')
  box(690,29,round(78*s.power/100),10,'#cafa69')
  const {aim,role,count}=s.practice
  box(265,402,270,34)
  const prompt=role?msg('practice','round',{count}):!aim?msg('practice','graze',{count:s.power/50}):
   s.power===100?English.practice.ready:msg('practice','progress',{count:s.best})
  label(prompt,400,420,19,aim?'#cafa69':gold)
  if(role)label(English.enemies[role].name,400,34,19,'white',true)
  if(state==='play')return
  box(0,0,800,450,'#24132777')
  box(230,165,340,115)
  label(state==='pause'?English.practice.paused:role?English.practice.dodged:English.practice.clear,400,204,32,gold)
  label(role?English.enemies[role].name:state==='pause'?English.ui.practice:English.practice.points,400,248,19)
 }
 return {start,step,lanes,hud,drill,leaveDrill}
})()

const Rehearsal=(()=>{
 // Retain the original stage entry or loss outside the temporary loadout.
 let origin,kit
 function available(){
  return !s.rehearsal&&((state==='lost'&&!!s.boss)||
   (state==='intro'&&stage<=clearedStages()&&!!bossArrival[stage]))
 }
 function start(){
  if(s.rehearsal){
   if(!s.rushRun&&origin&&['lost','won'].includes(state))fight()
   return
  }
  if(!available())return
  origin={s,state}
  kit=[...s.ids]
  startAudio()
  if(state==='intro'){
   const offer=Gear.offer(kit,Math.random,stage)
   if(offer.length){
    return draft(offer,English.practice.borrow,id=>{
     kit.push(id)
     fight()
    },restore)
   }
  }
  fight()
 }
 function fight(){
  reset(kit)
  s.rehearsal=true
  s.picked=true
  s.sweets=[]
  s.t=bossArrival[stage]
  status('play')
  advance(0)
 }
 function exit(){
  if(!s.rehearsal||s.rushRun||!origin)return
  restore()
 }
 function restore(){
  const screen=origin.state
  s=origin.s
  origin=kit=null
  refreshKit()
  status(screen,true)
  get(screen==='intro'?'rehearse':'start').focus({preventScroll:true})
 }
 function hud(){
  box(15,57,174,26)
  label(English.practice.boss,102,71,15,gold)
  if(state==='play')return
  box(0,0,800,450,'#24132788')
  box(180,115,440,220)
  const title=state==='pause'?English.practice.paused:state==='won'?English.practice.win:s.life>0?English.practice.timeout:English.practice.again
  label(title,400,156,30,gold)
  label(campaign.stages[stage].boss,400,201,22)
  label(msg('practice','damage',{dealt:s.boss.maxHp-s.boss.hp,total:s.boss.maxHp}),400,234,19,pink)
  label(msg('practice','time',{seconds:(s.t-bossArrival[stage]).toFixed(1)}),400,267,17)
  if(!origin.s.boss){
   label(English.practice.only,400,307,16,gold)
   return
  }
  const delta=origin.s.boss.hp-s.boss.hp
  const comparison=delta===0?English.practice.same:msg('practice','change',{amount:(delta>0?'+':'')+delta})
  label(state==='pause'?English.practice.only:comparison,400,307,16,gold)
 }
 return {available,start,exit,hud}
})()
