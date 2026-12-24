'use strict'
const get=id=>document.getElementById(id)
const canvas=document.querySelector('canvas'),g=canvas.getContext('2d')
g.imageSmoothingEnabled=false
const {round,abs,min,max,sin,cos,PI,hypot}=Math
const ink='#401730',pink='#ff8faf',gold='#ffe777'
const load=async src=>{const im=new Image();im.src=src;await im.decode();return im}
const surface=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c.getContext('2d')}
let plate,poses,items,state='ready',s,audio,muted=false,last=0
const held=new Set()
const triggers=new Set()
let stage=1,unlocked=false,musicBox=false,kitchen,sceneTime=0
let dissolveFrom=0,away=false,fromTitle=false
const autoStory=get('autoStory')
try{autoStory.checked=localStorage.getItem('taro.autoStory')==='yes'}catch{}
autoStory.onchange=()=>{
 try{localStorage.setItem('taro.autoStory',autoStory.checked?'yes':'no')}catch{}
}
const levels=['',...Array.from({length:finalStage},(_,i)=>English.stages[i+1].title)]
levels.push(English.evil.boss)
const motion=matchMedia('(prefers-reduced-motion: reduce)')
const reduceMotion=get('reduceMotion')
let preferStill=false
try{preferStill=localStorage.getItem('taro.reduceMotion')==='yes'}catch{}
const reduced=()=>motion.matches||preferStill
const quiet=get('quiet')
let frozenDrawn=false
canvas.addEventListener('contextrestored',()=>{
 g.imageSmoothingEnabled=false
 frozenDrawn=false
})
function syncFlashes(){
 frozenDrawn=false
 document.body.classList.toggle('quiet',quiet.checked||reduced())
}
try{quiet.checked=localStorage.getItem('taro.quiet')==='yes'}catch{}
quiet.onchange=()=>{
 try{localStorage.setItem('taro.quiet',quiet.checked?'yes':'no')}catch{}
 syncFlashes()
}
let lastSystemMotion
function syncMotion(){
 lastSystemMotion=motion.matches
 // A temporary OS override must not replace the player's own setting.
 reduceMotion.disabled=motion.matches
 reduceMotion.checked=reduced()
 autoStory.disabled=reduced()
 document.body.classList.toggle('still',reduced())
 syncFlashes()
 document.dispatchEvent(new Event('motionchange'))
}
reduceMotion.onchange=()=>{
 preferStill=reduceMotion.checked
 try{localStorage.setItem('taro.reduceMotion',preferStill?'yes':'no')}catch{}
 syncMotion()
}
motion.addEventListener('change',()=>{if(lastSystemMotion!==motion.matches)syncMotion()})
syncMotion()
let journey,route,stop=1
const saves=saveSystem(Gear,Wardrobe,finalStage,()=>localStorage)
const initial=saves.load()
let evilKit=initial.evil?.kit
let evilRecord=initial.evil?.record??{score:0,chain:0,clean:false,cleared:false}
const lastStop=()=>completed?11:highest
const stopRecords=()=>completed?[...mastery,evilRecord]:mastery
let {highest,completed,wearing}=initial
let prism=initial.prism===true
let scarf=initial.scarf===true
unlocked=highest>=2
musicBox=highest>=3
let badge=highest>=4
const records=[0,...initial.records]
const mastery=initial.mastery
get('saveWarning').hidden=!saves.protected()
function cut(im,x,y,w,h){
 const a=surface(w,h)
 a.drawImage(im,-x,-y)
 const pixels=a.getImageData(0,0,w,h),b=pixels.data
 for(let i=0;i<b.length;i+=4)if(min(b[i],b[i+1],b[i+2])>225)b[i+3]=0
 a.putImageData(pixels,0,0)
 return a.canvas
}
const mix={music:22,effects:65}
const ui=English.ui
const collection=English.collection
const hud=English.hud
initReport()
const storyMusic=get('storyMusic'),bossMusic=get('bossMusic')
const battleMusic=get('battleMusic')
const tracks=['music','thread','rushTrack','originalTrack'].map(id=>{
 const clip=get(id)
 clip.volume=0
 return {clip,fade:musicFader(clip)}
})
const [berryTrack,storyTrack,bossTrack,originalTrack]=tracks
const warningFocus=get('warningFocus'),warnings=warningMix()
try{warningFocus.checked=localStorage.getItem('taro.warningFocus')==='yes'}catch{}
warningFocus.onchange=()=>{
 try{localStorage.setItem('taro.warningFocus',warningFocus.checked?'yes':'no')}catch{}
 syncAudio()
}
try{if(localStorage.getItem('taro.battleMusic')==='original')battleMusic.value='original'}catch{}
battleMusic.onchange=()=>{
 try{localStorage.setItem('taro.battleMusic',battleMusic.value)}catch{}
 syncAudio()
}
berryTrack.clip.onerror=()=>{
 battleMusic.value='original'
 battleMusic.disabled=true
 syncAudio()
}
for(const [setting,clip] of [[storyMusic,get('thread')],[bossMusic,get('rushTrack')]]){
 const key='taro.'+setting.id
 try{setting.checked=localStorage.getItem(key)!=='no'}catch{}
 setting.onchange=()=>{
  try{localStorage.setItem(key,setting.checked?'yes':'no')}catch{}
  syncAudio()
 }
 clip.onerror=()=>{
  setting.checked=false
  setting.disabled=true
  syncAudio()
 }
}
function watchingStory(){return get('album').open&&!get('storybook').hidden}
function activeTrack(){
 const battle=battleMusic.value==='original'?originalTrack:berryTrack
 if(watchingStory())return storyMusic.checked?storyTrack:battle
 if(bossMusic.checked&&s?.boss&&['play','draft','pause'].includes(state))return bossTrack
 const story=['ready','intro','map','won','recap'].includes(state)&&!s?.rehearsal
 return storyMusic.checked&&story?storyTrack:battle
}
let audioStarted=false,effects
let musicEQ
const sceneMix=get('sceneMix')
sceneMix.disabled=!window.AudioContext
try{sceneMix.checked=!sceneMix.disabled&&localStorage.getItem('taro.sceneMix')==='yes'}catch{}
function syncScene(){
 const track=activeTrack()
 musicEQ=track.eq
 if(sceneMix.checked&&!musicEQ&&audio?.state==='running'){
  try{musicEQ=track.eq=sceneEQ(audio,track.clip)}catch{
   sceneMix.checked=false
   sceneMix.disabled=true
  }
 }
 const preset=watchingStory()?'Story':scenePreset(state,!!s?.boss)
 for(const channel of tracks)channel.eq?.select(sceneMix.checked?preset:null)
}
sceneMix.onchange=()=>{
 try{localStorage.setItem('taro.sceneMix',sceneMix.checked?'yes':'no')}catch{}
 syncScene()
}
const samples={}
const decoding=new Set()
const clips=[...new Set(Object.values(cues).map(([id])=>id))]
function silentEffects(){
 return muted||away||document.hidden||state==='pause'||!mix.effects
}
async function decodeClip(id){
 const src=get(id).src
 let buffer
 if(src.startsWith('data:')){
  buffer=Uint8Array.from(atob(src.split(',')[1]),c=>c.charCodeAt(0)).buffer
 }else{
  const response=await fetch(src,{mode:'same-origin'})
  if(!response.ok)throw Error('Missing audio: '+id)
  buffer=await response.arrayBuffer()
 }
 samples[id]=await audio.decodeAudioData(buffer)
}
function warmEffects(){
 if(!audio||silentEffects())return
 for(const id of clips){
  if(samples[id]||decoding.has(id))continue
  decoding.add(id)
  decodeClip(id).catch(()=>{}).finally(()=>decoding.delete(id))
 }
}
function startAudio(){
 audioStarted=true
 if(!effects&&window.AudioContext){
  try{audio=new AudioContext()}catch{
   sceneMix.disabled=true
   sceneMix.checked=false
  }
 }
 if(!effects){
  effects=effectBus(audio)
  effects.level(silentEffects()?0:mix.effects/100)
 }
 warmEffects()
 audio?.resume().then(syncScene).catch(()=>{})
}
function syncAudio(){
 warnings.cancel()
 const nightmare=!!s?.evil
 bossTrack.clip.preservesPitch=!nightmare
 bossTrack.clip.playbackRate=nightmare?(s.boss.cell ? .78 : .64):1
 syncScene()
 const silent=muted||away||document.hidden
 const stopped=state==='pause'||silent
 const duck=watchingStory() ? .68 : ({draft:.38,intro:.58,map:.68,lost:.25,won:.55,recap:.55}[state]??1)
 const target=silent?0:mix.music/100*duck
 const selected=activeTrack()
 for(const track of tracks){
  const {clip,fade}=track
  if(!audioStarted||!target||stopped){
   fade(0,true)
   clip.pause()
  }else if(track===selected){
   if(clip.paused)clip.play().catch(error=>{
    // A quick pause or a scene change can interrupt a valid play request.
    if(error.name!=='AbortError'&&activeTrack()===track&&track!==originalTrack)clip.onerror()
   })
   fade(target)
  }else fade(0,false,()=>clip.pause())
 }
 effects?.level(stopped?0:mix.effects/100)
 warmEffects()
 for(const id of clips){
  const clip=get(id)
  if(clip.paused||silent||!mix.effects)clip.volume=silent?0:mix.effects/100
  if(stopped||!clip.volume)clip.pause()
 }
 get('sound').ariaLabel=get('sound').title=muted?ui.unmute:ui.mute
 get('waves').setAttribute('d',muted?'M16 9l6 6m0-6-6 6':'M15 9q3 3 0 6M18 5q7 7 0 14')
}
function focusWarning(){
 if(state==='play'&&warningFocus.checked&&!silentEffects())warnings.dip(activeTrack(),mix.music/100)
}
function soundEffect(key){
 if(silentEffects())return
 const [id]=cues[key]
 const onStart=key==='warning'?focusWarning:undefined
 if(samples[id]&&audio?.state==='running')effects.play(key,samples[id],onStart)
 else effects?.fallback(key,get(id),onStart)
}
for(const channel of Object.keys(mix)){
 const slider=get(channel+'Level')
 try{slider.value=localStorage.getItem('taro.'+channel)??slider.value}catch{}
 function read(){
  mix[channel]=slider.valueAsNumber
  get(channel+'Value').value=slider.value+'%'
 }
 read()
 slider.oninput=()=>{
  read()
  try{localStorage.setItem('taro.'+channel,slider.value)}catch{}
  syncAudio()
 }
}
try{muted=localStorage.getItem('taro.muted')==='yes'}catch{}
syncAudio()
get('mix').onclick=()=>get('mixer').showModal()
get('closeMix').onclick=()=>get('mixer').close()
// The preview is explicit even while the combat bus is paused.
function stopPreview(){
 get('coin').pause()
}
get('effectsLevel').onchange=()=>{
 if(!get('mixer').open||muted||away||document.hidden||!mix.effects)return
 const clip=get('coin')
 clip.volume=cues.coin[1]*mix.effects/100
 clip.currentTime=0
 clip.play().catch(()=>{})
}
get('mixer').addEventListener('close',stopPreview)
let checkpoint=[]
const entries=[[],...initial.entries]
function snapshot(){
 return {game:'Sugar Journey',version:1,highest,completed,wearing,...(prism?{prism:true}:{}),
  ...(scarf?{scarf:true}:{}),
  ...(completed&&evilKit?{evil:{kit:evilKit,record:evilRecord}}:{}),
  records:records.slice(1),entries:entries.slice(1),outfit:selectedClothes(),mastery}
}
function saveProgress(){
 const saved=saves.store(snapshot())
 get('saveWarning').hidden=saved
 return saved
}
function reset(kit=checkpoint){
 s={ids:[...kit],used:[],xp:0,picked:false,parry:false,rush:0,world:0,ice:0,spawned:0,
    volleys:0,charges:0,grazes:0,first:{},
    x:458,t:0,life:3,damage:0,score:0,power:0,streak:0,lastKill:0,best:0,dist:0,face:1,moving:false,
    shot:0,queued:false,flash:0,safe:0,wave:0,shots:[],fx:[],links:[],sweets:[],applied:new Set()}
 refreshKit()
 const opening=Waves.opening()
 s.next=opening.next
 s.rain=opening.rain
 for(const m of opening.group)spawn(m.x,m.y,m.kind)
}
function spawn(x,y,kind,pattern){
 const candy=Waves.candy(x,y,kind,stage,s.evil?min(60,30+s.boss.time):s.t,s.world,!!s.boss)
 if(stage>=3&&!s.boss)Tower.spawn(candy,s.spawned++)
 if(pattern&&stage>=3){
  const {role,roll}=pattern
  if(role==='hatch'){
   Object.assign(candy,{role,vx:pattern.vx,v:154,radius:18,gap:31})
  }else if(role==='triple'){
   Object.assign(candy,{type:'normal',v:114})
   Tower.armor(candy,10,0)
  }else if(pattern.swarm){
   Object.assign(candy,{swarm:true,type:'normal',hp:1,radius:30,gap:45,v:105})
  }else if(role==='gummy'){
   Object.assign(candy,{role,pair:pattern.pair,type:'normal',hp:1,radius:26,gap:41,v:110+s.t})
  }else if(role){
   Object.assign(candy,{role,type:'normal',hp:1,radius:28,gap:43,kind:role==='bounce'?0:1,
    v:role==='bounce'?145:88,vx:x<400?-168:168})
  }else Tower.armor(candy,stage,roll)
 }
 s.sweets.push(candy)
}
const {room,clearedStages,outfit,selectedClothes}=initBackpack(initial.outfit)
let holdIntro=false,recapStop=finalStage
function selectRecap(n){
 if(state!=='recap')return
 recapStop=n
 for(const button of get('revisits').children){
  const current=Number(button.dataset.stage)===n
  button.tabIndex=current?0:-1
  button.setAttribute('aria-current',String(current))
 }
 get('encounter').textContent=levels[n]+'. '+replayGoals(n)
}
function openRecap(){
 const buttons=stopRecords().map((record,i)=>{
  const n=i+1,{x,y}=recapSpot(i)
  const button=document.createElement('button')
  button.dataset.stage=n
  button.style.left=(x-32)/8+'%'
  button.style.top=(y-16)/4.5+'%'
  button.style.width=64/8+'%'
  button.style.height=52/4.5+'%'
  const stars=Mastery.count(Mastery.marks(n!==11||record.cleared,record))
  button.ariaLabel=msg('collection',stars===1?'single':'summary',{title:levels[n],stars,score:n===11?record.score:records[n]})+'. '+replayGoals(n)
  button.onfocus=()=>selectRecap(n)
  button.onpointermove=()=>{
   if(recapStop===n)return
   if(get('revisits').contains(document.activeElement))button.focus({preventScroll:true})
   else selectRecap(n)
  }
  button.onclick=()=>{if(state==='recap')travel(finalStage,n)}
  return button
 })
 get('revisits').replaceChildren(...buttons)
 selectRecap(nextChallenge()||finalStage)
 if(document.activeElement===get('back'))get('start').focus({preventScroll:true})
}
function status(next,restoring=false){
 if(next==='play'&&s.evilIntro)return Evil.restart()
 if(get('celebrate').open)get('celebrate').close()
 holdIntro=next==='intro'&&restoring
 frozenDrawn=false
 if(next==='enter'){
  dissolveFrom=sceneTime
  fromTitle=state==='ready'
 }
 sceneTime=0
 const resuming=state==='pause'||state==='draft'
 const entering=state==='enter'&&next==='play'
 if(!entering)held.clear()
 state=next
 const title=s.practice?.role?English.enemies[s.practice.role].name:s.practice?ui.chainPractice:state==='ready'?ui.title:state==='map'?ui.journeyMap:levels[stage]
 canvas.setAttribute('aria-label',s.rehearsal?msg('ui','bossPractice',{title}):state==='recap'?recapSummary():title)
 if(!['pause','draft'].includes(state)&&!(state==='play'&&resuming))get('encounter').textContent=state==='intro'?
  title+'. '+campaign.stages[stage].intro+' '+objective(stage)+'. '+forecast(stage)+'.':''
 if(next==='won'&&!s.rehearsal&&!s.practice){
  const beat=campaign.stages[stage].return+(stage===1?' '+hud.mochi:'')
  get('encounter').textContent=stage===finalStage?
   campaign.ending.title+'. '+campaign.ending.line:
   hud.clear+' '+beat+' '+msg('hud','next',{level:levels[stage+1]})
 }
 if(next==='ready'&&!unlocked){
  get('encounter').textContent=campaign.stages[1].intro+' '+levels[1]+'. '+objective(1)+'. '+forecast(1)+'.'
 }
 effects?.clear()
 for(const id of clips)get(id).pause()
 syncAudio()
 if(next==='enter')soundEffect('transition')
 if(next==='won')soundEffect(s.celebrating?'deal':'coin')
 if(next==='draft')soundEffect('deal')
 if(next==='lost'&&!restoring)soundEffect('loss')
 if(next==='lost'&&!s.rehearsal){
  s.tip=retryTip(stage,s)
  const result=s.life>0?English.practice.timeout:hud.over
  const health=s.boss?battleText('left',stage,{health:s.boss.hp})+'. ':''
  get('encounter').textContent=result+' '+health+English.retryTips[s.tip]
 }
 if(!entering)triggers.clear()
 s.queued=false
 const finale=!s.rehearsal&&state==='won'&&stage===finalStage
 get('back').hidden=!finale&&!['intro','map','recap'].includes(state)
 get('back').textContent=finale?ui.journey:state==='intro'?ui.backMap:ui.home
 get('leave').hidden=state!=='pause'||!!s.practice||!!s.rehearsal
 get('rehearse').hidden=!Rehearsal.available()
 get('endRehearsal').hidden=!s.rehearsal
 get('endRehearsal').textContent=s.rushRun?English.rush.exit:ui.exit
 get('bossRush').hidden=state!=='recap'||!completed
 get('revisits').hidden=state!=='recap'
 if(state==='recap')openRecap()
 get('practice').hidden=state!=='ready'&&!s.practice
 get('practice').textContent=s.practice?ui.exit:ui.practice
 get('room').hidden=!!s.rehearsal||!!s.practice||['play','enter','draft','intro','map'].includes(state)
 get('map').hidden=get('room').hidden||state==='pause'||state==='recap'
 get('guide').hidden=get('room').hidden
 get('mix').hidden=get('room').hidden
 get('guide').disabled=false
 get('chain').hidden=!['play','pause','draft'].includes(state)
 canvas.style.imageRendering=['ready','intro','won','recap'].includes(state)?'auto':'pixelated'
 get('room').disabled=false
 get('room').textContent=ui.room
 const result=next==='won'||next==='lost'
 if(result){
  get('start').blur()
  get('endRehearsal').blur()
 }
 if(result&&!s.practice&&!s.rehearsal&&!restoring){
  const scarfOwned=hasScarves()
  const first=next==='won'&&stage>clearedStages()
  if(next==='won'){
   const before=Mastery.marks(!first,mastery[stage-1])
   mastery[stage-1]=Mastery.update(mastery[stage-1],s)
   s.newStars=Mastery.marks(true,mastery[stage-1]).filter((on,i)=>on&&!before[i]).length
  }
  s.gift=first?Wardrobe.items.find(item=>item.stage===stage):null
  if(first&&stage===3){
   badge=wearing=true
   refreshKit()
  }
  if(next==='won'&&stage===1)unlocked=true
  if(next==='won'&&stage===2)musicBox=true
  if(next==='won'){
   if(stage===finalStage){completed=true;evilKit=[...s.ids]}
   if(s.newStars&&hasOpal()){
    s.newOpal=wearing=prism=true
    refreshKit()
    get('encounter').textContent+=' '+msg('hud','gift',{name:collection.opal})
   }
   if(!reduced()||s.celebrating){
    if(s.boss?.hp===0&&s.encounter){
     // Render the settled score and empty health bar, not the previous tick.
     drawCombat(true)
     if(!reduced())s.shards=bossShards(s.encounter,s.boss)
    }else if(s.celebrating)drawCombat(true)
    const frame=surface(800,450)
    frame.drawImage(canvas,0,0)
    s.lastFrame=frame.canvas
   }
  }
  if(next==='won'&&stage<finalStage){
   highest=max(highest,stage+1)
   entries[stage+1]=[...s.ids]
  }
  if(!scarfOwned&&hasScarves()){
   s.newScarf=true
   get('encounter').textContent+=' '+msg('hud','gift',{name:collection.scarves})
  }
  if(first||s.newOpal||s.newScarf)get('room').textContent=ui.newGift
  s.record=s.score>records[stage]
  records[stage]=max(records[stage],s.score)
  saveProgress()
 }
 get('evil').hidden=!completed||!(finale||state==='recap')
 get('newJourney').hidden=!!s.rehearsal||!completed||!['ready','won','recap'].includes(state)||saves.protected()
 get('other').hidden=!unlocked||get('room').hidden||state==='pause'
 get('albumButton').hidden=!!s.rehearsal||!unlocked||!['won','ready','lost','recap'].includes(state)
 const menu=get('other')
 menu.replaceChildren(new Option(ui.stages,''))
 for(let i=1;i<=lastStop();i++)menu.add(new Option(i+'  '+levels[i],String(i)))
 get('start').textContent=({
  practiced:ui.again,ready:completed?English.ending.title:unlocked?ui.continue:levels[1],
  recap:ui.viewMap,map:ui.enter,intro:ui.play,enter:ui.skip,play:ui.pause,draft:ui.pause,
  pause:ui.resume,won:stage<finalStage?ui.next:ui.replay,lost:ui.retry
 })[state]
 if(s.rehearsal&&result)get('start').textContent=ui.repeatDrill
 if(s.rushRun)BossRush.controls(result)
 if(s.evil)Evil.controls()
}
function travel(from,to){
 if(s.evilIntro)s.evilIntro=false
 stop=max(1,min(lastStop(),to))
 route=Route.create(from,stop)
 if(reduced())Route.skip(route)
 status('map')
 if(document.activeElement===get('back'))get('start').focus({preventScroll:true})
 announceStop()
}
function announceStop(){
 get('encounter').textContent=stop+'. '+levels[stop]+'. '+(stop===11?English.evil.goal:objective(stop))+'.'
}
function redirectWalk(target){
 if(target<1||target>lastStop()||target===stop)return
 stop=target
 Route.redirect(route,stop)
 if(reduced())Route.skip(route)
 announceStop()
}
function visit(n){
 if(n===11)return Evil.enter()
 startAudio()
 stage=n
 checkpoint=[...entries[n]]
 reset()
 status('intro')
}
get('map').onclick=()=>{
 startAudio()
 const from=state==='ready'?highest:stage
 travel(from,from)
}
get('other').onchange=e=>{
 if(!e.target.value)return
 e.target.blur()
 visit(Number(e.target.value))
}
function toggle(destination=0){
 if(!plate)return
 startAudio()
 if(state==='practiced')return s.practice.role?Practice.drill(s.practice.role,stage):Practice.start()
 if(s.evil&&(state==='lost'||state==='won'))return Evil.restart()
 if(s.rushRun&&(state==='lost'||state==='won'))return BossRush.next()
 if(s.rehearsal&&(state==='lost'||state==='won'))return Rehearsal.start()
 if(!destination&&state==='ready'&&completed){
  stage=finalStage
  return status('recap')
 }
 if(!destination&&state==='recap')return travel(finalStage,recapStop)
 if(!destination&&state==='ready'&&unlocked)return visit(highest)
 if(!destination&&state==='won'&&stage<finalStage)return travel(stage,stage+1)
 if(!destination&&state==='map'){
  if(route.d!==route.goal){Route.skip(route);return}
  return visit(stop)
 }
 if(!destination&&state==='intro')return status(reduced()?'play':'enter')
 if(state==='ready'&&!destination&&!reduced())return status('enter')
 if(destination){
  stage=destination
  checkpoint=[...entries[stage]]
 }
 if(destination||state==='lost'||state==='won')reset()
 status(state==='play'?'pause':'play')
}
function burst(x,y,label,col){
 s.fx.push({x,y,label,col,age:0})
}
function shoot(){
 s.volleys++
 s.fired=true
 soundEffect('shot')
 if(s.pet){
  const assist=Mochi.assist(s.pet,s.sweets,s.boss)
  if(assist){
   s.shots.push(assist)
   soundEffect('charm')
  }
 }
 s.queued=false
 s.shot=Gear.cooldown(s.ids,s.rush)
 s.flash=max(s.flash,.1)
 const volley={hits:0}
 for(const vx of Gear.volley(s.ids)){
  s.shots.push({x:s.x+(s.moving?s.face:-1)*34,y:282,v:328,vx,volley,chain:false,pierce:s.ids.includes('pierce')})
 }
}
function pressFire(source){
 if(state!=='play'||(s.practice&&!s.practice.role))return
 triggers.add(source)
 if(s.shot<=0)shoot()
 else if(s.shot<=.1)s.queued=true
}
function releaseFire(source){
 triggers.delete(source)
}
function charge(amount){
 if(s.power===100)return
 s.power=min(100,s.power+amount)
 if(s.power===100){
  s.first.ready??=s.t
  soundEffect('charge')
 }
}
function special(){
 if(state!=='play'||s.power<100)return
 s.charges++
 s.first.launch??=s.t
 s.fired=true
 s.power=0;s.streak=0;s.flash=.18;soundEffect('launch')
 s.shots.push({...Chain.launch(s.x),parry:s.parry,stitch:s.ids.includes('stitch'),thread:Chain.threaded(s)})
 s.threadUntil=null
 s.parry=false
}
function maxLife(){return s.ids.includes('heart')?4:3}
function hit(m,n,parry=false){
 if(n===1){
  s.streak=s.t-s.lastKill<=2?s.streak+1:1
  s.lastKill=s.t
  charge(s.streak===3?20:8)
  if(s.streak===3)s.streak=0
 }
 s.xp+=n>1?2:1
 if(n===2&&s.ids.includes('rush')){
  s.rush=5
  s.shot=min(s.shot,Gear.cooldown(s.ids,s.rush))
 }
 const points=(parry?200:100)*n
 m.dead=true;s.score+=points
 soundEffect(n===1?'hit':'chain')
 burst(m.x,m.y,'+'+points,parry?pink:n===1?'white':gold)
 if(n>1)s.best=max(s.best,n)
 if(n>=3&&s.life>0&&s.life<maxLife()&&s.ids.includes('mint')&&!s.used.includes('mint')){
  s.used.push('mint')
  s.life++
  refreshKit()
  burst(s.x,270,hud.heal,'#a9ffbf')
 }
 return points
}
function resolveLink(link){
 if(link.done)return
 link.done=true
 link.chain.points+=hit(link.to,link.n,link.parry)
 if(link.n===3)s.first.triple??=s.t
 const thread=!!link.chain.thread&&link.n>=3
 s.chainToast={points:link.chain.points,n:link.n,parry:link.parry,thread,until:s.t+(thread?1.6:1.1)}
}
function graze(x,amount=35){
 s.grazes++
 s.first.graze??=s.t
 s.xp++
 if(!s.practice&&(!s.rehearsal||s.rushRun||s.evil))s.threadUntil=s.t+Chain.threadSeconds
 const prime=!s.parry&&s.ids.includes('parry')
 if(prime){
  s.parry=true
  burst(s.x,242,hud.parry,pink)
 }
 if(s.power<100){
  charge(amount)
  if(s.power<100)soundEffect('graze')
  if(!prime)burst(x,242,hud.graze,gold)
 }
}
function strikeResult(strike){
 get('encounter').textContent=''
 if(strike==='hit'&&s.safe<=0){
  takeHit()
  if(!s.life)s.fatal='strike'
 }
 if(strike==='graze')graze(s.x,50)
 if(stage===9)s.slam=s.t
 if(s.life)soundEffect(s.boss?.cell?'inferno':stage===8?'zap':stage===7?'vent':'press')
}
function updateDangerNotice(){
 const locked=s.sweets.some(m=>m.role==='cannon'&&m.cast!=null&&!m.fired)
 if(!locked&&!s.cannonNotice)return
 const notice=get('encounter')
 const hazard=s.hazard?(stage===9?hud.press:hud.crown):''
 const next=locked?[hazard,hud.cannon].filter(Boolean).join(' '):hazard
 if((locked||notice.textContent===s.cannonNotice)&&notice.textContent!==next)notice.textContent=next
 s.cannonNotice=locked?next:''
}
function advance(dt){
 s.t+=dt;s.safe-=dt;s.flash-=dt;s.rush=max(0,s.rush-dt)
 s.ice+=dt
 const enemyDt=Gear.frozen(s.ids,s.ice)?0:dt
 s.world+=enemyDt
 const speed=Gear.speed(s.ids,s.rush)
 const walk=Number(held.has('right'))-Number(held.has('left'))
 const dx=stage===9&&s.slam!=null&&s.t-s.slam<=1/60?0:walk*speed*dt
 const prev=s.x;s.x=max(Waves.left,min(Waves.right,s.x+dx))
 s.moving=abs(s.x-prev)>.01
 if(s.moving){s.face=Math.sign(dx);s.dist+=abs(s.x-prev)}
 if(s.pet)Mochi.step(s.pet,dt,s.x)
 const strike=Waves.strike(s,stage)
 if(strike==='warn'){
  soundEffect('warning')
  get('encounter').textContent=stage===10?hud.crown:stage===8?hud.lightning:hud.press
 }else if(strike)strikeResult(strike)
 if(stage===7&&s.impact&&s.world>=s.impact.until)s.impact=null
 if(s.evil&&enemyDt)Evil.rain()
 if(!s.practice&&(s.evil||s.t>=bossArrival[stage])){
  if(!s.boss){
   s.encounter=Chain.encounterFor(stage)
   s.boss=s.encounter.create(stage)
   s.arrival=s.t
   if(bossMusic.checked)get('rushTrack').currentTime=0
   syncAudio()
   get('encounter').textContent=battleText('arrived',stage,{health:s.boss.hp})
   soundEffect('arrival')
  }
  if(enemyDt){
   const warned=s.boss.lanes.length>0
   const brood=s.boss.brood
   const vent=s.encounter.step(s.boss,enemyDt,spawn,s.x)
   if(s.boss.cell){
    if(s.boss.brood!==brood)soundEffect('hatch')
    if(vent){
     strikeResult(Waves.resolveStrike(s,vent))
     get('encounter').textContent=''
    }
   }
   if(warned&&!s.boss.lanes.length&&get('encounter').textContent===hud.queenLock)get('encounter').textContent=''
   if(stage===7&&vent!==undefined)strikeResult(Waves.resolveStrike(s,[vent]))
   if(!warned&&s.boss.lanes.length){
    if(s.boss.cell)get('encounter').textContent=English.evil.fire
    if(s.boss.lockedX!=null)get('encounter').textContent=hud.queenLock
    if(s.boss.lanes[0].vent)get('encounter').textContent=hud.vent
    if(stage===5&&s.boss.wave%2===0)get('encounter').textContent=hud.guards
    soundEffect('warning')
   }
  }
 }else if(!s.practice&&!s.warned&&countdown(stage,s.t)){
  s.warned=true
  get('encounter').textContent=battleText('approaching',stage)
 }
 // Leave room for the first armored boss encounter after the last formation.
 const handoff=stage===3&&bossArrival[stage]-s.t<4
 if(!s.boss&&!handoff&&s.world>=s.rain){
  const drop=Waves.sprinkle(s.t)
  spawn(drop.x,-33,drop.kind)
  s.rain+=drop.delay
 }
 if(!s.boss&&s.world>=s.next){
  const wave=Waves.formation(stage,s.wave++,s.t)
  if(!handoff)for(const m of wave.group)spawn(m.x,m.y,m.kind,m)
  s.next+=wave.delay
 }
 s.shot=max(0,s.shot-dt)
 if(!s.shot&&(triggers.size||s.queued))shoot()
 if(enemyDt&&Waves.tick(s.sweets,stage,s.world,enemyDt,s.x,s.boss)){
  soundEffect('warning')
 }
 for(const b of s.shots){
  b.y-=dt*b.v
  b.x+=dt*(b.vx||0)
  const m=Chain.contact(s.sweets,b)
  if(!m){
   const raging=s.boss?.enraged
   if(s.boss&&s.encounter.hit(s.boss,b)){
    if(!raging&&s.boss.enraged&&!s.boss.cell)get('encounter').textContent=stage===3?hud.queenSplit:battleText('enraged',stage)
    b.dead=true
    s.score+=b.parry?600:b.chain?300:100
    soundEffect(b.chain?'chain':'hit')
    const impact=b.stitch?msg('hud','star',{amount:b.parry?8:5}):b.parry?hud.counter:b.chain?hud.triple:'+100'
    burst(b.x,b.y,impact,b.stitch?'#ffbaff':gold)
   }
   continue
  }
  if(b.pierce){b.pierce=false;b.previous=m}
  else b.dead=true
  // Charged shots break both shells; ordinary shots only peel one layer.
  if(!b.chain&&!Tower.damage(m)){burst(m.x,m.y,hud.crack,gold);continue}
  const points=hit(m,1,b.parry)
  if(!b.chain){
   const twin=Chain.partner(m,s.sweets)
   if(twin){
    twin.dead=true
    s.score+=100
    burst(twin.x,twin.y,hud.pair,gold)
    soundEffect('chain')
   }
  }
  if(b.chain){
   // Share the running total only among targets locked by this shot.
   const route=Chain.path(m,s.sweets,s.ids)
   const chain={points,thread:b.thread&&route.length>=3}
   for(let n=2;n<=route.length;n++){
    const from=route[n-2],to=route[n-1]
    s.links.push({from,to,delay:(n-1)*Chain.linkDelay,age:0,n,parry:b.parry,chain})
    to.dead=true
   }
  }
 }
 for(const link of s.links){
  link.age+=dt
  if(link.age>=link.delay)resolveLink(link)
 }
 for(const m of s.sweets){
  if(m.dead||m.passed||m.y<269)continue
  const gap=abs(m.x-s.x)
  if(gap<(m.gap||Waves.gap)&&m.y<370){
   m.dead=true
   if(s.practice){
    if(s.practice.role)s.practice.touched=true
    burst(m.x,237,hud.close,pink)
   }
   else if(s.safe<=0){
    takeHit()
    if(!s.life)s.fatal=m.role==='bolt'?'bolt':m.volley?'volley':m.hp>1?'double':m.type==='chocolate'?'chocolate':'normal'
   }
  }else if(m.y>=331){
   m.passed=true
   if(gap<(s.ids.includes('magnet')?117:87))graze(s.practice?m.x:s.x,s.practice?50:35)
  }
 }
 s.sweets=s.sweets.filter(m=>!m.dead&&m.y<490)
 if(stage>=9||s.practice)updateDangerNotice()
 s.shots=s.shots.filter(b=>!b.dead&&b.y>-30&&b.y<450&&b.x>-30&&b.x<830)
 s.fx=s.fx.filter(o=>(o.age+=dt)<.52)
 s.links=s.links.filter(l=>l.age<l.delay+.25)
 if(s.practice)return Practice.step()
 const result=s.evil?Evil.result():outcome(stage,s)
 if(result){
  if(result==='next'){s.links.forEach(resolveLink);return Evil.next()}
  // Targets disappear on lock. Credit the delayed hits before saving the score.
  s.links.forEach(resolveLink)
  if(s.rushRun)BossRush.finish()
  s.celebrating=result==='won'&&(!s.rehearsal||!!s.evil)&&!s.rushRun
  status(result)
  if(s.celebrating&&s.evil){
   drawCombat(true)
   const frame=surface(800,450)
   frame.drawImage(canvas,0,0)
   s.lastFrame=frame.canvas
  }
  if(s.celebrating)showClear()
 }else if(!s.picked&&s.xp>=8&&!s.links.some(link=>!link.done))draft()
}
function box(x,y,w,h,col=ink){g.fillStyle=col;g.fillRect(x,y,w,h)}
function textWidth(str,z){
 g.font='bold '+z+'px Menlo,monospace'
 return Math.ceil(g.measureText(str).width)
}
function label(str,x,y,z,col='white',outline=false,width=800){
 g.textAlign='center';g.textBaseline='middle';g.font='bold '+z+'px Menlo,monospace'
 if(outline){g.strokeStyle=ink;g.lineWidth=4;g.strokeText(str,x,y,width)}
 g.fillStyle=col;g.fillText(str,x,y,width)
}
function cannonSight(m){
 const target=round(m.targetX),progress=max(0,min(1,1+s.world-m.cast))
 for(let y=116;y<=272;y+=8){
  const x=round(Waves.boltX(m.x,target,y))
  box(x-3,y-3,6,6,ink)
  box(x-2,y-2,4,4,gold)
 }
 for(const side of [-1,1]){
  box(target+side*30-3,378,6,13,ink)
  box(target+side*30-1,380,2,9,gold)
 }
 box(target-29,384,58,7,ink)
 box(target-27,386,round(54*progress),3,gold)
}
function sweet(m){
 drawSweet(g,m,stage)
}
function drawSweet(g,m,level){
 if(m.role==='hatch'){
  const x=round(m.x),y=round(m.y)
  for(const [size,color] of [[17,'#ff4873'],[14,'#170b20']]){
   g.fillStyle=color
   g.fillRect(x-size,y-size+5,size*2,size*2-10)
   g.fillRect(x-size+5,y-size,size*2-10,size*2)
  }
  g.fillStyle='#ffe377'
  for(const dx of [-8,3])g.fillRect(x+dx,y-5,5,9)
  return
 }
 if(m.role==='guard'){
  const x=round(m.x),y=round(m.y)
  for(const [inset,color] of [[0,ink],[3,gold],[6,'#7f3751']]){
   g.fillStyle=color
   const r=25-inset
   g.fillRect(x-r,y-r,r*2,r+12)
   for(let i=0;i<4;i++)g.fillRect(x-r+i*5,y+12+i*3,2*(r-i*5),3)
  }
  Tower.draw(g,{type:'chocolate',x,y:y-2})
  return
 }
 if(m.role==='gummy')return Gummy.draw(g,m)
 if(m.role==='cannon')return Cherry.draw(g,m)
 if(m.role==='bolt')return Cherry.shot(g,m)
 if(m.role==='drop'){
  g.drawImage(items[1],round(m.x)-17,round(m.y)-10,34,20)
  return
 }
 if(level<3||!Tower.draw(g,m)){
  const w=[52,62,50][m.kind],h=[52,36,42][m.kind]
  g.drawImage(items[m.kind],round(m.x-w/2),round(m.y-h/2),w,h)
 }
 if(m.iced)Waves.crystal(g,round(m.x),round(m.y))
 if(m.role==='spitter'&&!m.fired){
  g.save()
  g.textAlign='center';g.textBaseline='middle';g.font='bold 21px Menlo,monospace'
  g.strokeStyle=ink;g.lineWidth=4;g.fillStyle=gold
  const mark=m.cast?'!':'...'
  g.strokeText(mark,round(m.x),round(m.y)-27)
  g.fillText(mark,round(m.x),round(m.y)-27)
  for(const side of [-1,1])g.fillRect(round(m.x)+side*19-4,round(m.y)+8,8,8)
  g.restore()
 }
 if(m.role==='bounce')for(const sign of [-1,1]){
  const x=round(m.x)+sign*31,y=round(m.y)
  g.fillStyle=ink
  for(let i=-2;i<=2;i++)g.fillRect(x-sign*3*abs(i),y+i*4,5,5)
 }
}
function titleFrame(time){
 const destination=completed?campaign.ending.title:String(highest).padStart(2,'0')+'  '+levels[highest]
 Opening.draw(g,kitchen,time,reduced(),destination,!unlocked&&campaign.stages[1].intro)
 if(!unlocked){
  box(579,16,203,57,'#36152ce6')
  label(objective(1),680,34,16,gold)
  label(forecast(1),680,57,14)
 }
}
const carrot=carrotShot()
function drawLink({from,to,age,delay,parry,done,chain},steady){
 if(!done)sweet(to)
 const progress=done?1:steady?0:1+(age-delay)/Chain.linkDelay
 if(progress<=0)return
 const x=round(from.x+(to.x-from.x)*progress)
 const y=round(from.y+(to.y-from.y)*progress)
 const tint=chain.thread?'#ff4266':parry?pink:'#dcff64'
 g.beginPath()
 g.moveTo(from.x,from.y)
 g.lineTo(x,y)
 for(const [width,color] of [[8,ink],[5,tint],[2,'white']]){
  g.lineWidth=width;g.strokeStyle=color;g.stroke()
 }
 if(chain.thread&&done){
  Mastery.star(g,round(from.x),round(from.y),true,2)
  Mastery.star(g,x,y,true,2)
 }
 if(done)return
 box(x-10,y-3,21,7,tint)
 box(x-3,y-10,7,21,tint)
 box(x-4,y-4,9,9,'white')
}
function drawAim(targets){
 const color=targets.length>=3&&Chain.threaded(s)?'#ff4266':s.parry?pink:'#cafa69'
 g.save()
 g.beginPath()
 g.moveTo(s.x,261)
 for(const m of targets)g.lineTo(round(m.x),round(m.y))
 g.setLineDash([6,6])
 for(const [width,tint] of [[5,ink],[2,color]]){
  g.strokeStyle=tint;g.lineWidth=width;g.stroke()
 }
 g.restore()
 for(const m of targets){
  const r=m.radius||30
  for(const dx of [-1,1])for(const dy of [-1,1]){
   const x=round(m.x)+dx*r,y=round(m.y)+dy*r
   for(const [pad,tint] of [[3,ink],[1,color]]){
    box(x-(dx>0?10:0)-pad,y-pad,11+2*pad,1+2*pad,tint)
    box(x-pad,y-(dy>0?10:0)-pad,1+2*pad,11+2*pad,tint)
   }
  }
 }
}
function draw(){
 if(s.celebrating&&state==='won')return drawClear()
 if(state==='ready')return titleFrame(sceneTime)
 if(state==='recap')return recapFrame()
 if(state==='intro')return storyFrame(sceneTime,reduced())
 if(state==='won'&&!s.rehearsal)return victoryFrame()
 if(state==='map'){
  Route.draw(g,route,lastStop(),poses,stopRecords(),evilRecord.cleared?11:clearedStages(),unlocked?Mochi:null,scarf)
  mapRecords()
  const start=get('start'),startText=route.d===route.goal?ui.enter:ui.skipWalk
  if(start.textContent!==startText)start.textContent=startText
  return
 }
 drawCombat()
}
function drawCombat(finishing=false){
 const slam=!finishing&&stage===9&&!quiet.checked&&!reduced()&&s.slam!=null?max(0,1-(s.t-s.slam)/.24):0
 g.save()
 if(slam){
  const offset=round(6*slam*sin(slam*19))
  g.translate(offset-6,round(5*slam*cos(slam*21))-5)
  g.scale(812/800,460/450)
 }
 if(stage===2||stage>=4)Worlds.draw(g,stage,s.world,reduced())
 else g.drawImage(plate,0,0,800,450)
 if(stage===3)Tower.background(g)
 if(s.evil){
  box(0,0,800,398,s.boss.cell?'#210426ba':'#42082966')
  if(!reduced())for(let i=0;i<38;i++){
   const y=380-(i*71+s.world*(20+i%9*3))%370
   box(round((i*73+12*sin(s.world+i)+800)%800),round(y),3,6,i%2?'#ff5643':'#ffad44')
  }
 }
 if(stage===8&&!finishing)stormWeather()
 const still=finishing||reduced(),steady=quiet.checked||still
 if(s.practice)Practice.lanes()
 const warning=finishing?null:s.hazard?Waves.warning(s.hazard.centers):s.boss?.lanes.length?Waves.warning(s.boss.lanes):null
 const ventLane=!finishing&&stage===7&&s.boss?.lanes[0]?.vent
 if(!finishing){
  if(ventLane||stage===7&&s.impact)caramelVent(s.boss,s.impact)
  else if(s.hazard||s.impact)stageStrike(stage,s.hazard,s.impact)
 }
 if(warning)for(const {start,end} of warning.bands){
  box(start,168,end-start,212,'#ff164929')
 }
 if(s.boss&&!finishing)s.encounter.draw(g,steady&&s.boss.flash?{...s.boss,flash:0}:s.boss,reduced())
 if(s.boss?.cell&&!finishing)BlackCell.fire(g,s.boss,steady)
 if(!finishing)for(const m of s.sweets)if(m.role==='cannon'&&m.cast!=null&&!m.fired)cannonSight(m)
 const {route:aim,damage,blocker}=state==='play'&&!s.practice?Chain.aim(s,stage):{route:[],damage:0}
 if(aim.length)drawAim(aim)
 if(blocker)drawAim([blocker])
 const x=round(s.x)
 if(s.ids.includes('magnet')&&s.power<100){
  for(const side of [-1,1]){
   const edge=x+side*117
   for(let j=0;j<3;j++)box(edge-side*10*j-3,330,6,3,'#a6faff')
   box(edge-1,323,3,10,ink)
   box(edge,324,2,8,'#a6faff')
  }
 }
 if(!still&&s.rush>0&&s.moving){
  for(let i=0;i<3;i++){
   const tail=round(43+((s.dist+15*i)%45))
   box(x-s.face*tail-9,336+i*12,18,3,i===1?gold:'#fff8d1')
  }
 }
 g.fillStyle='#561b4350';g.beginPath();g.ellipse(x,376,54,7,0,0,PI*2);g.fill()
 // 42 native rows at integer 3x scale. Anchor the soles at y=376.
 const running=s.moving&&!finishing
 const frame=running?Math.floor(s.dist/16)%8:still?8:s.t%3.4>3.25?10:8+Math.floor(s.t*2)%2
 g.save();g.translate(x,376-round(19*sin(PI*slam)));g.scale(running?-s.face:1,1)
 if(!finishing&&s.safe>0)g.globalAlpha=steady ? .65 : Math.floor(s.safe*10)%2 ? .45 : 1
 const kick=steady?0:s.flash>.13?3:s.flash>.06?2:s.flash>0?1:0
 const sprite=kick?poses.kicks[kick-1]:poses
 g.drawImage(sprite[frame],-72,-138,144,144)
 if(wearing&&!steady&&s.t%1.7<.28){
  const y=-57
  box(8,y-5,2,12,'white')
  box(4,y,10,2,'white')
 }
 g.restore()
 if(s.pet)Mochi.draw(g,s.pet,376,2,still,scarf)
 if(s.ids.includes('shield')&&!s.used.includes('shield')){
  for(let i=0;i<3;i++){
   const a=i*2*PI/3+(still?0:s.t*3.6)
   for(let j=still?0:5;j>0;j--){
    const t=a-j*.095
    box(x+round(65*cos(t)),308+round(72*sin(t)),7-j,7-j,j>2?'#6ac759':'#cdff75')
   }
   const dx=x+round(65*cos(a)),dy=308+round(72*sin(a))
   for(let j=-2;j<=2;j++){
    const w=3-abs(j)
    box(dx-2*j-2*w-2,dy+j*3-2,4*w+4,7,'#166042')
   }
   for(let j=-2;j<=2;j++)box(dx-2*j-6+abs(j)*2,dy+j*3,12-abs(j)*4,3,'#a9ed43')
   box(dx-2,dy-2,5,4,'#fffcb0')
  }
 }
 if(s.ids.includes('revive')&&!s.used.includes('revive'))label('♥',x+49,255,20,pink,true)
 if(s.power===100){
  const side=s.moving?s.face:-1
  const glow=x+side*42
  g.save()
  g.globalAlpha=steady ? .85 : .55+.35*sin(s.t*7)
  box(glow-9,291,18,4,'#fffdaa')
  box(glow-2,284,4,18,'white')
  g.restore()
 }
 if(stage===4)for(const m of s.sweets){
  if(m.kind!==0||m.role!=='gummy')continue
  const twin=Chain.partner(m,s.sweets)
  if(twin)Gummy.link(g,m,twin,still?0:s.world)
 }
 s.sweets.forEach(sweet)
 if(Gear.frozen(s.ids,s.ice)){
  box(0,0,800,376,'#6bdfff44')
  box(96,402,116,34)
  label(hud.freeze,154,420,17,'#a5f6ff')
 }
 for(const b of s.shots){
  if(b.pet){box(round(b.x)-6,round(b.y)-6,12,12,ink);box(round(b.x)-4,round(b.y)-4,8,8,gold);continue}
  if(b.pierce){
   g.drawImage(carrot,round(b.x)-9,round(b.y)-12,18,24)
   continue
  }
  const r=b.chain?20:10
  g.drawImage(items[3],round(b.x-r),round(b.y-r),2*r,2*r)
  if(b.stitch){
   const x=round(b.x),y=round(b.y)
   for(const side of [-1,1]){
    box(x+side*22-6,y-2,12,4,'#ab48f5')
    box(x+side*22-2,y-7,4,14,'#ffdcff')
   }
  }
 }
 for(const link of s.links)drawLink(link,steady)
 for(const o of s.fx){
  if(!still)for(let i=0;i<9;i++){
   const r=10+o.age*83
   box(round(o.x+r*cos(i*.7)),round(o.y+r*sin(i*.7)),4,4,i%2?gold:pink)
  }
  const inset=textWidth(o.label,18)/2+4
  const y=o.y-14-(still?0:65*o.age)
  const nearSign=ventLane&&y>188&&y<243&&abs(o.x-s.boss.lanes[0].x)<inset+15
  label(o.label,max(inset,min(800-inset,o.x)),nearSign?y-56:y,18,o.col,true)
 }
 const chainButton=get('chain'),ready=s.power===100
 const chainText=ready?ui.readyChain:msg('ui','power',{percent:s.power})
 if(chainButton.textContent!==chainText)chainButton.textContent=chainText
 chainButton.classList.toggle('ready',ready)
 const disabled=!ready||state!=='play'
 if(chainButton.disabled!==disabled)chainButton.disabled=disabled
 const toast=s.chainToast
 if(toast&&s.t<toast.until){
  const tint=toast.parry?pink:gold
  if(toast.thread){
   box(608,57,176,52,ink)
   box(611,60,170,21,'#b52852')
   Mastery.star(g,623,69,true)
   Mastery.star(g,766,69,true)
   label(hud.thread,696,71,15,'white',false,120)
  }else box(608,57,176,29,ink)
  const y=toast.thread?95:72
  label(msg('hud','chain',{count:toast.n}),651,y,16,tint,false,80)
  label('+'+toast.points,739,y,18)
 }
 if(s.practice){g.restore();return Practice.hud()}
 if(ventLane)ventBubbles(s.boss)
 if(warning)dangerLanes(s.hazard||s.boss,warning)
 g.restore()
 encounterHud(damage)
 box(15,14,174,39)
 for(let i=0;i<maxLife();i++)label('♥',31+20*i,34,19,i<s.life?pink:'#83566d')
 box(111,29,65,10,'#805669')
 box(111,29,round(65*s.power/100),10,s.parry?pink:'#cafa69')
 if(s.parry)label('2x',144,34,14,'white',true)
 box(608,14,176,39)
 label(hud.score,640,34,15,pink,false,54)
 const score=s.rushRun?s.rushRun.score+(['play','pause'].includes(state)?s.score:0):s.score
 label(String(score).padStart(6,'0'),725,34,20,'white',false,106)
 if(s.power===100&&!finishing){
  box(285,402,230,34,s.parry?pink:'#cafa69')
  box(293,407,27,24)
  label('X',306,420,19)
  const prompt=damage?msg('hud','direct',{damage}):
   aim.length&&!s.parry?msg('hud','chain',{count:aim.length}):s.parry?hud.berry:hud.ready
  label(prompt,415,420,20,ink)
  if(Chain.threaded(s)){
   box(285,436,230,8,ink)
   const width=max(1,round(222*(s.threadUntil-s.t)/Chain.threadSeconds))
   box(289,438,width,4,'#ff4266')
   box(289+width-2,437,4,6,gold)
  }
 }else{
  box(270,402,260,34);label(s.evil?English.evil.title:String(stage).padStart(2,'0')+'  '+levels[stage],400,420,17)
 }
 if(s.rush>0){
  box(630,402,154,34)
  label(msg('hud','rush',{seconds:s.rush.toFixed(1)}),707,416,16,gold)
  box(638,428,round(138*s.rush/5),4,pink)
 }else if(!s.picked){
  box(630,402,154,34)
  label(hud.xp,657,420,16,gold)
  for(let i=0;i<8;i++)box(680+12*i,413,10,12,s.xp>i?'#cafa69':'#805669')
 }
 if(state!=='ready'){
  const remaining=max(0,Math.ceil((s.evil?.limit??60)-s.t))
  const finalSeconds=!bossArrival[stage]&&!s.practice&&remaining<=5
  box(15,402,72,34,finalSeconds?gold:ink)
  label(Math.floor(remaining/60)+':'+String(remaining%60).padStart(2,'0'),51,420,finalSeconds?22:18,finalSeconds?ink:'white')
 }
 if(s.evil)return Evil.hud()
 if(s.rushRun)return BossRush.hud()
 if(s.rehearsal)return Rehearsal.hud()
 if(state==='lost')return lossFrame()
 if(state==='pause'){
  box(0,0,800,450,'#24132788');box(160,115,480,220)
  label(English.practice.paused,400,157,34,gold)
  label(msg('hud','run',{score:s.score,chain:s.best}),400,200,19,'white',false,456)
  label(msg('hud',s.record?'record':'personal',{score:records[stage]}),400,231,18,gold)
  label(get('start').textContent,400,304,18)
 }
}
// Sample collisions at the same rate as the charged-shot preview, even at 144 Hz.
function simulateFrame(dt){
 if(state!=='play')return
 s.pendingTicks=(s.pendingTicks||0)+dt*120
 while(state==='play'&&s.pendingTicks>=1-1e-9){
  s.pendingTicks=max(0,s.pendingTicks-1)
  advance(1/120)
 }
 if(state!=='play')s.pendingTicks=0
}
function loop(now){
 let dt=max(0,min(.1,(now-last)/1000));last=now
 if(away||document.hidden){requestAnimationFrame(loop);return}
 // Reconcile media-query changes even if a background tab missed the event.
 if(lastSystemMotion!==motion.matches)syncMotion()
 if(watchingStory()){
  tickStorybook(dt)
  requestAnimationFrame(loop)
  return
 }
 sceneTime+=dt
 if(state==='map'){
  if(reduced())Route.skip(route)
  else Route.step(route,dt)
 }
 if(state==='intro'&&!holdIntro&&sceneTime>=5&&autoStory.checked&&!reduced()&&
    document.activeElement!==get('rehearse'))status('enter')
 if(state==='enter'&&(reduced()||sceneTime>=1.2)){status('play');dt=0}
 simulateFrame(dt)
 const frozen=state==='pause'||state==='draft'||state==='lost'||state==='practiced'||
  (state==='won'&&(s.celebrating?sceneTime>=2.1:s.rehearsal))
 if(!frozen||!frozenDrawn)draw()
 frozenDrawn=!!frozen
 if(state==='enter')pixelDissolve(sceneTime/1.2,()=>{
  const t=dissolveFrom+sceneTime
  if(fromTitle)titleFrame(t)
  else storyFrame(t,false)
 })
 requestAnimationFrame(loop)
}
get('start').onclick=()=>toggle()
get('rehearse').onclick=Rehearsal.start
get('evil').onclick=Evil.start
get('bossRush').onclick=BossRush.start
get('endRehearsal').onclick=()=>s.evil?Evil.exit():s.rushRun?BossRush.exit():Rehearsal.exit()
function back(){
 if(s.rehearsal)return
 if(state==='won'&&stage===finalStage)return status('recap')
 if(state==='intro')return s.evilIntro?travel(11,11):travel(stage,stage)
 if(state==='map'||state==='recap'){
  stage=1
  checkpoint=[]
  reset()
  status('ready')
 }
}
get('back').onclick=back
get('leave').onclick=()=>get('leaveRun').showModal()
get('stay').onclick=()=>get('leaveRun').close()
get('leaveConfirm').onclick=()=>{
 if(state!=='pause'||s.practice||!get('leaveRun').open)return
 get('leaveRun').close()
 reset()
 travel(stage,stage)
}
get('practice').onclick=()=>{
 get('practice').blur()
 if(s.practice?.role)return Practice.leaveDrill()
 if(s.practice){reset();status('ready')}
 else if(state==='ready')Practice.start()
}
get('chain').onclick=special
get('sound').onclick=()=>{
 muted=!muted
 try{localStorage.setItem('taro.muted',muted?'yes':'no')}catch{}
 syncAudio()
}
const keys={ArrowLeft:'left',ArrowRight:'right'}
window.onkeydown=e=>{
 if(!plate)return
 if(document.querySelector('dialog[open]')||e.target===get('other'))return
 if(e.altKey||e.metaKey||e.ctrlKey||e.isComposing)return
 const button=e.target instanceof HTMLButtonElement
 if(state==='recap'&&['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.code)){
  e.preventDefault()
  if(e.repeat)return
  const offset={ArrowLeft:-1,ArrowRight:1,ArrowUp:-5,ArrowDown:5}[e.code]
  const candidate=recapStop+offset
  const next=candidate<1||candidate>lastStop()?recapStop:candidate
  get('revisits').children[next-1].focus({preventScroll:true})
  return
 }
 if((state==='won'||state==='lost')&&e.code==='Space'&&(!button||e.target===get('start')||s.rehearsal)){
  e.preventDefault()
  return
 }
 if(state==='won'&&stage===finalStage&&!s.rehearsal&&e.code==='Enter'&&!button)return
 // A mouse click can leave focus on Pause or Mute. Space must still fire.
 const activate=e.code==='Enter'||(e.code==='Space'&&state!=='play')
 // Carry only a physical hold into combat. A tap that ends during the
 // transition still starts/skips the scene without queuing a stray shot.
 if(e.code==='Space'&&['ready','intro','enter'].includes(state)&&(!button||e.target===get('start'))){
  e.preventDefault()
  if(e.repeat||away)return
  toggle()
  if(state==='enter'||state==='play')triggers.add('key')
  return
 }
 if(activate&&button){
  e.preventDefault()
  if(!e.repeat)e.target.click()
  return
 }
 if(!keys[e.code]&&!['Enter','Escape','Space','KeyX'].includes(e.code))return
 e.preventDefault();if(e.repeat)return
 if(e.code==='Escape'&&s.rehearsal&&['won','lost'].includes(state))return get('endRehearsal').click()
 if(e.code==='Escape'&&(['intro','map','recap'].includes(state)||state==='won'&&stage===finalStage))return back()
 if(state==='map'&&keys[e.code]){
  if(button&&e.target!==get('start'))get('start').focus({preventScroll:true})
  const target=stop+(keys[e.code]==='right'?1:-1)
  redirectWalk(target)
  return
 }
 if(keys[e.code]){if(state==='ready')toggle();held.add(keys[e.code])}
 else if(e.code==='Space'&&state==='play')pressFire('key')
 else if(e.code==='KeyX')special()
 else if(e.code!=='Escape'||['pause','play'].includes(state))toggle()
}
window.onkeyup=e=>{
 if(e.code==='Space')releaseFire('key')
 held.delete(keys[e.code])
}
function focusChanged(){
 away=document.hidden||!document.hasFocus()
 if(away){
  held.clear()
  triggers.clear()
 }
 if(away&&state==='play'){status('pause');draw()}
 else syncAudio()
 last=performance.now()
}
window.onblur=window.onfocus=focusChanged
document.addEventListener('visibilitychange',focusChanged)
canvas.onclick=e=>{
 if(state==='recap'||state==='map'&&e.detail>1)return
 if(state==='won'&&stage===finalStage)return
 if(state==='intro'&&e.detail>1)return
 if(state==='map'){
  const rect=canvas.getBoundingClientRect()
  const standing=route.d===route.goal?stop:null
  const n=Route.pick((e.clientX-rect.left)*800/rect.width,(e.clientY-rect.top)*450/rect.height,lastStop(),standing)
  if(!n)return
  if(n===stop&&route.d===route.goal)return visit(stop)
  return redirectWalk(n)
 }
 if(state!=='play'&&state!=='draft')toggle()
}
Promise.all(['ASSET:village.png','ASSET:items.png','ASSET:kitchen.png','ASSET:journey.png'].map(load)).then(([bg,atlas,film,sheet])=>{
 journey=sheet
 kitchen=film
 const bgCtx=surface(267,150)
 bgCtx.drawImage(bg,2,2,832,466,0,0,267,150)
 plate=bgCtx.canvas
 items=[[34,59,258,257],[332,108,275,170],[653,86,261,220],[963,60,270,250]].map(r=>cut(atlas,...r))
 reset();status('ready');requestAnimationFrame(loop)
}).catch(()=>{
 plate=null
 canvas.hidden=true
 canvas.style.display='none'
 document.querySelector('footer').hidden=true
 document.querySelector('footer').style.display='none'
 get('startup').hidden=false
 get('reload').onclick=()=>location.reload()
 get('reload').focus()
})
