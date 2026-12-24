'use strict'
const BossRush=(()=>{
 let campaignState
 const key='taro.bossRush.bestMs'
 let fastest=Infinity
 function readBest(){
  try{
   const ms=Number(localStorage.getItem(key))
   if(Number.isSafeInteger(ms)&&ms>0)fastest=Math.min(fastest,ms)
  }catch{}
  return fastest
 }
 function finish(){
  const run=s.rushRun
  RushRules.record(run,s.t-bossArrival[stage],s.score)
  if(s.life<=0||s.boss.hp!==0||!RushRules.final(run))return
  const ms=Math.round(run.seconds*1000)
  if(ms<=0||ms>=readBest())return
  fastest=ms
  s.newTime=true
  try{localStorage.setItem(key,String(ms))}catch{}
 }
 function bestLabel(record=false){
  return msg('rush',record?'record':'best',{seconds:(fastest/1000).toFixed(2)})
 }
 function recap(){
  if(!Number.isFinite(fastest))return
  box(435,300,350,38,'#36152cee')
  label(English.rush.title+' / '+bestLabel(),610,320,16,gold,false,328)
 }
 readBest()
 function start(){
  if(state!=='recap'||!completed)return
  campaignState={s,stage}
  startAudio()
  fight(RushRules.create())
 }
 function fight(run){
  stage=RushRules.stage(run)
  reset(run.ids)
  // Use the practice boundary so no round can award campaign progress.
  Object.assign(s,{rehearsal:true,rushRun:run,picked:true,sweets:[],t:bossArrival[stage]})
  status('play')
  advance(0)
 }
 function exit(){
  if(!campaignState||!s.rushRun||get('draft').open)return
  ;({s,stage}=campaignState)
  campaignState=null
  refreshKit()
  status('recap')
  get('bossRush').focus({preventScroll:true})
 }
 function canAdvance(){
  return state==='won'&&!RushRules.final(s.rushRun)
 }
 function prepare(run){
  const n=RushRules.stage({...run,index:run.index+1})
  return msg('rush','prepare',{boss:campaign.stages[n].boss})
 }
 function next(){
  const run=s.rushRun
  if(!canAdvance())return fight(RushRules.create())
  draft(RushRules.offer(run,Math.random),prepare(run),id=>{
   if(RushRules.pick(run,id))fight(run)
  })
 }
 function summary(){
  const run=s.rushRun
  const title=state==='pause'?English.practice.paused:state==='lost'?English.rush.lost:
   canAdvance()?English.rush.clear:English.rush.win
  const count=run.index+Number(state==='won')
  const score=run.score+(state==='pause'?s.score:0)
  const seconds=run.seconds+(state==='pause'?s.t-bossArrival[stage]:0)
  const detail=state==='won'&&RushRules.final(run)&&Number.isFinite(fastest)?bestLabel(s.newTime):
   canAdvance()?prepare(run):campaign.stages[stage].boss
  return [title,msg('rush','progress',{count}),msg('rush','result',{score,seconds:seconds.toFixed(2)}),detail]
 }
 function controls(result){
  const boss=campaign.stages[stage].boss
  canvas.setAttribute('aria-label',msg('rush','label',{number:s.rushRun.index+1,boss}))
  if(!result)return
  get('start').textContent=canAdvance()?English.rush.next:English.rush.restart
  get('encounter').textContent=summary().join('. ')
 }
 function hud(){
  box(15,57,174,26)
  label(msg('rush','round',{number:s.rushRun.index+1}),102,71,16,gold)
  if(state==='play'||state==='draft')return
  const [title,progress,result,detail]=summary()
  box(0,0,800,450,'#24132788')
  box(186,107,428,236)
  label(title,400,145,29,gold)
  const count=s.rushRun.index+Number(state==='won')
  for(let i=0;i<5;i++)Mastery.star(g,328+36*i,188,i<count,3)
  label(progress,400,226,19)
  label(result,400,261,18,pink)
  label(detail,400,305,20,gold)
 }
 return {start,next,exit,controls,hud,finish,recap}
})()
