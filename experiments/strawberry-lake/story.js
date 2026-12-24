'use strict'
const campaign=typeof module!=='undefined'?require('./locales/en.json'):English
const finalStage=10
function battleText(key,stage,values={}){
 const fields={boss:campaign.stages[stage].boss,...values}
 return campaign.battle[key].replace(/\{(\w+)\}/g,(_,field)=>{
  if(fields[field]==null)throw Error('Missing '+field+' for '+key)
  return fields[field]
 })
}
const bossArrival={1:40,3:30,5:30,7:21,10:30}
function outcome(stage,run){
 if(run.life<=0)return 'lost'
 if(bossArrival[stage]&&run.boss?.hp===0)return 'won'
 if(run.t>=60)return bossArrival[stage]?'lost':'won'
 return null
}

function retryTip(stage,run){
 if(!run.life&&run.boss?.hp===0)return 'trade'
 if(run.life>0&&run.boss){
  if(run.power===100){
   const damage=run.encounter.chainDamage({parry:run.parry,stitch:run.ids.includes('stitch')})
   return run.boss.hp<=damage?'finish':'direct'
  }
  return run.fired?'lead':'fire'
 }
 if(run.fatal==='volley')return 'volley'
 if(run.fatal==='strike')return 'strike'
 if(run.fatal==='bolt')return 'bolt'
 if(run.fatal==='double')return 'shell'
 if(run.fatal==='chocolate')return 'chocolate'
 if(!run.fired)return 'fire'
 if(!run.dist)return 'move'
 if(stage===6)return 'ice'
 if(stage===9)return 'shift'
 if(run.power===100&&!run.best)return 'chain'
 return 'graze'
}

function lossFrame(){
 const tips=campaign.retryTips
 box(0,0,800,450,'#24132788')
 box(146,94,508,262)
 box(150,98,500,254,'#622745')
 box(152,100,496,250)
 label(s.life>0?English.practice.timeout:hud.over,400,134,32,gold)
 label(msg('hud','run',{score:s.score,chain:s.best}),400,175,19,'white',false,464)
 label(msg('hud',s.record?'record':'personal',{score:records[stage]}),400,204,17,gold,false,464)
 if(s.boss)label(battleText('left',stage,{health:s.boss.hp}),400,234,18,pink)
 box(166,258,468,78,'#622745')
 Mastery.star(g,335,279,true)
 label(tips.title,400,280,16,gold)
 Mastery.star(g,463,279,true)
 label(tips[s.tip],400,311,16,'white',false,452)
}

function mapRecords(){
 const cleared=clearedStages()
 const record=stopRecords()[stop-1]
 const marks=Mastery.marks(stop===11?record.cleared:stop<=cleared,record)
 const total=Mastery.total(cleared,mastery)
 box(0,400,800,50)
 label(String(stop).padStart(2,'0')+'  '+levels[stop],126,415,16,gold,false,240)
 label(msg('hud','mapBest',{score:stop===11?record.score:records[stop],chain:record.chain}),126,436,14,'white',false,240)
 const goals=[hud.goalClear,hud.goalChain,hud.goalClean]
 const centers=[295,404,541]
 marks.forEach((earned,i)=>{
  Mastery.star(g,centers[i]-textWidth(goals[i],15)/2-15,424,earned)
  label(goals[i],centers[i],426,15,earned?gold:'#ebcedf')
 })
 if(stop===11){
  label(English.evil.rank+' '+Mastery.count(marks)+' / 3',710,425,16,gold)
 }else if(total===finalStage*3){
  box(634,406,157,38,gold)
  label(hud.master,712,418,15,ink)
  label('30 / 30',712,435,14,ink)
 }else{
  Mastery.star(g,675,424,true,3)
  label(total+' / '+finalStage*3,737,426,18,gold)
 }
}

function resultStars(x,y){
 const marks=Mastery.marks(true,mastery[stage-1])
 box(x-144,y-16,288,32,ink)
 Mastery.rating(g,x-99,y-1,marks,25,3)
 const total=Mastery.total(clearedStages(),mastery)
 const reward=s.newOpal?collection.opal:s.newScarf?collection.scarves:total===finalStage*3?hud.master:s.newStars?msg('hud','newStars',{count:s.newStars}):hud.stars
 label(reward,x+1,y,14,s.newOpal?'#79ffff':gold,false,92)
 label(total+' / '+finalStage*3,x+98,y,16)
}

function journeyPhoto(ctx,n,time,phase,still,photoOnly=false){
 if(n===11){
  Scenes.draw(ctx,journey,10,time,phase,still,true)
  if(phase==='intro'){
   ctx.save()
   ctx.fillStyle='#39002077'
   ctx.fillRect(0,0,800,450)
   ctx.translate(573,201)
   ctx.filter='blur(4px)'
   ctx.globalAlpha=still ? .62 : .58+.12*Math.sin(time*2)
   ctx.scale(.72,.56)
   const shadow=surface(340,240)
   BlackCell.draw(shadow,{...BlackCell.create(),x:170,y:120,time},still)
   shadow.globalCompositeOperation='source-in'
   shadow.fillStyle='#17071c'
   shadow.fillRect(0,0,340,240)
   ctx.drawImage(shadow.canvas,-170,-120)
   ctx.restore()
  }
  return
 }
 if(n===1&&phase==='return'){
  ctx.save()
  ctx.imageSmoothingEnabled=true
  Opening.returnToKitchen(ctx,kitchen,time,still)
  ctx.restore()
  return
 }
 Scenes.draw(ctx,phase==='ending'?kitchen:journey,n,time,phase,still,photoOnly)
 if(n===2&&!still)rainOnGlass(ctx,time)
}
function lakeClear(){
 journeyPhoto(g,1,sceneTime,'return',reduced())
 box(15,397,416,35,'#36152cef')
 label(campaign.stages[1].return,223,415,15,'white',false,396)
 resultStars(614,341)
 box(447,364,334,68,ink)
 label(msg('hud','next',{level:levels[2]}),575,386,17,pink,false,240)
 label(hud.mochi,575,410,15,'white',false,240)
 // A separate portrait keeps the celebration independent of combat cooldowns.
 const t=reduced()?1.2:Math.max(0,sceneTime-1)
 const dog=Mochi.create(0)
 dog.x=742+96*Math.max(0,1-t/.45)
 dog.running=t<.45
 dog.wag=t*12
 dog.time=t
 dog.cheer=t<.45?0:Math.max(0,.79-t)
 g.save()
 g.beginPath()
 g.rect(698,364,83,68)
 g.clip()
 Mochi.draw(g,dog,425,2,false,scarf)
 g.restore()
}

function bossShards(encounter,boss){
 const sprite=surface(192,160)
 encounter.draw(sprite,{...boss,x:96,y:80,hp:1,flash:0,lanes:[]})
 return sprite.canvas
}

function scatterBoss(sprite,boss,t){
 if(t>=1)return
 g.save()
 g.imageSmoothingEnabled=false
 g.beginPath()
 g.rect(0,54,800,322)
 g.clip()
 const spread=1-(1-t)**2
 const size=round(16*(1-t*t))
 // Split on the four-pixel sprite grid. No combat RNG is consumed.
 for(let row=0;row<10;row++)for(let col=0;col<12;col++){
  const dx=col*16-88,dy=row*16-72
  const seed=(col*47+row*31+col*row*7)%53
  const x=boss.x+dx+spread*(dx*.68+seed-26)
  const y=boss.y+dy+spread*(dy*.46-52-seed)+t*t*160
  if(size)g.drawImage(sprite,col*16,row*16,16,16,round(x-size/2),round(y-size/2),size,size)
 }
 g.restore()
}

function showClear(){
 const modal=get('celebrate'),button=get('clearContinue')
 const marks=Mastery.marks(true,{chain:s.best,clean:s.damage===0})
 const count=Mastery.count(marks)
 s.clearCount=count
 s.clearBeat=0
 get('clearLevel').textContent=s.evil?English.evil.title:String(stage).padStart(2,'0')+' / '+levels[stage]
 get('clearTitle').textContent=hud.clear
 get('clearObjective').textContent=s.evil?
  msg('hud','defeated',{boss:English.evil.boss,seconds:s.t.toFixed(1)}):bossArrival[stage]?
  msg('hud','defeated',{boss:campaign.stages[stage].boss,seconds:min(60,s.t).toFixed(1)}):hud.survived
 get('clearArt').setAttribute('aria-label',msg('hud','thisRun',{count}))
 get('clearGoals').replaceChildren(...[hud.goalClear,hud.goalChain,hud.goalClean].map((title,i)=>{
  const span=document.createElement('span')
  span.className=marks[i]?'earned':''
  span.textContent=(marks[i]?'\u2713 ':'\u2013 ')+title
  span.setAttribute('aria-label',title+': '+(marks[i]?hud.goalMet:hud.goalMiss))
  return span
 }))
 const score=get('clearScore')
 score.textContent=s.record?msg('hud','record',{score:s.score}):hud.score+'  '+s.score
 const high=s.evil?evilRecord.score:records[stage]
 if(!s.record&&high>0){
  const best=document.createElement('small')
  best.textContent=msg('hud','personal',{score:high})
  score.append(best)
 }
 get('clearStats').replaceChildren(...[[hud.topChain,s.best],[hud.dodges,s.grazes],[hud.hearts,s.life+' / '+maxLife()]].map(([title,value])=>{
  const span=document.createElement('span'),b=document.createElement('b')
  span.textContent=title
  b.textContent=value
  span.append(b)
  return span
 }))
 modal.oncancel=e=>e.preventDefault()
 modal.onkeydown=e=>{
  if(e.code==='Space'||e.repeat)e.preventDefault()
 }
 button.onclick=()=>{
  if(button.disabled)return
  modal.close()
  s.celebrating=false
  frozenDrawn=false
  s.shards=null
  sceneTime=0
  get('start').blur()
  draw()
 }
 button.disabled=true
 modal.classList.add('waiting')
 modal.showModal()
 drawClear()
}

function drawClear(){
 const still=reduced(),modal=get('celebrate'),button=get('clearContinue')
 const t=sceneTime-(still?0:s.shards ? .56 : .18)
 g.drawImage(s.lastFrame,0,0)
 if(!still&&!quiet.checked&&s.shards)scatterBoss(s.shards,s.boss,sceneTime/.52)
 if(t<0)return
 modal.classList.remove('waiting')
 if(button.disabled&&sceneTime>=.65&&t>=(s.clearCount-1)*.2+.18){
  button.disabled=false
  button.focus({preventScroll:true})
 }
 const art=get('clearArt').getContext('2d')
 art.clearRect(0,0,432,108)
 art.imageSmoothingEnabled=false
 const beat=min(s.clearCount,1+Math.floor(t/.2))
 if(beat>s.clearBeat){
  soundEffect(beat===1?'coin':'chain')
  s.clearBeat=beat
 }
 const visible=still?s.clearCount:beat
 for(let i=0;i<3;i++){
  const age=t-i*.2
  const pop=!still&&i<visible&&age<.18?1:0
  Mastery.star(art,212+(i-1)*74,i===1?41:56,i<visible,(i===1?9:7)+pop)
 }
 const hop=still||t>.6?0:round(10*sin(t*PI/.6))
 art.drawImage(poses[8],0,10-hop,96,96)
 const dog=Mochi.create(0)
 dog.x=382;dog.wag=still?0:min(t,1.5)*12
 Mochi.draw(art,dog,88,2,still,scarf)
 if(!quiet.checked&&!still&&t<1.5){
  for(let i=0;i<44;i++){
   const y=round(116-((i*37)%85+80)*t*2+120*t*t)
   art.fillStyle=[gold,pink,'#8cf9dd','#faf2ff'][i%4]
   art.fillRect(round((i*97+36*sin(i+4*t))%432),y,5,7)
  }
 }
}

function victoryFrame(){
 if(s.celebrating)return drawClear()
 const still=reduced()
 if(stage===1)lakeClear()
 else if(stage===finalStage)homecoming()
 else if(stage===8){
  journeyPhoto(g,stage,sceneTime,'return',still)
  g.save()
  g.translate(0,-12)
  resultStars(629,249)
  box(469,267,320,38,'#36152cef')
  label(msg('hud','next',{level:levels[stage+1]}),629,286,17,pink,false,302)
  if(s.gift){
   box(469,195,320,34,'#36152cef')
   label(msg('hud','gift',{name:s.gift.name}),629,212,16,gold,false,302)
  }
  g.restore()
 }
 else{
  journeyPhoto(g,stage,sceneTime,'return',still)
  const x=stage===3?170:630
  box(x-148,54,296,40,'#36152cef')
  resultStars(x,36)
  label(msg('hud','next',{level:levels[stage+1]}),x,74,17,pink,false,276)
  if(s.gift||stage===3){
   box(x-148,98,296,36,'#36152cef')
   label(s.gift?msg('hud','gift',{name:s.gift.name}):ui.badge,x,116,17,gold,false,276)
  }
 }
 if(!still&&s.lastFrame&&sceneTime<1.2){
  const burst=s.shards&&!quiet.checked
  const delay=burst ? .32 : 0
  pixelDissolve((sceneTime-delay)/(1.2-delay),()=>{
   g.drawImage(s.lastFrame,0,0)
   if(s.shards)scatterBoss(s.shards,s.boss,burst?sceneTime/.52:0)
  })
 }
}

function nextChallenge(){
 return mastery.findIndex(record=>!record.clean||record.chain<3)+1
}
function recapSpot(i){
 if(i===10)return {x:478,y:252}
 return {x:610+67*(i%5-2),y:139+57*Math.floor(i/5)}
}
function replayGoals(n){
 const record=stopRecords()[n-1]
 if(n===11&&!record.cleared)return English.evil.goal
 const goals=[]
 if(record.chain<3)goals.push(hud.goalChain)
 if(!record.clean)goals.push(hud.goalClean)
 return goals.length?msg('hud','missing',{goals:goals.join(' / ')}):hud.threeStars
}
function recapSummary(){
 const total=Mastery.total(finalStage,mastery)
 const best=Math.max(...mastery.map(m=>m.chain))
 return msg('hud','summary',{title:campaign.ending.title,total,chain:best})
}
function recapFrame(){
 Scenes.draw(g,kitchen,finalStage,sceneTime,'ending',reduced())
 const x=610
 box(435,34,350,260,'#36152cee')
 label(nextChallenge()?hud.complete:hud.perfect,x,66,25,gold)
 const total=Mastery.total(finalStage,mastery)
 const best=Math.max(...mastery.map(m=>m.chain))
 label(msg('hud','recap',{total,chain:best}),x,99,17)
 stopRecords().forEach((record,i)=>{
  const {x:col,y:row}=recapSpot(i)
  const selected=recapStop===i+1
  if(selected){
   box(col-31,row-15,63,50,gold)
   box(col-29,row-13,59,46,'#703251')
  }
  if(i===10&&!selected)box(col-31,row-15,62,50,'#87173c')
  label(String(i+1).padStart(2,'0'),col,row,15,selected?gold:'white')
  Mastery.row(g,col,row+20,Mastery.marks(i!==10||record.cleared,record))
 })
 label(levels[recapStop],647,251,18,gold,false,260)
 label(replayGoals(recapStop),647,276,15,'#adf5dc',false,260)
 BossRush.recap()
}

function homecoming(){
 const still=reduced()
 Scenes.draw(g,kitchen,stage,sceneTime,'ending',still)
 box(479,54,300,52,'#36152ce6')
 resultStars(629,36)
 label(Mastery.total(clearedStages(),mastery)===finalStage*3?hud.perfect:hud.allClear,629,80,22,gold)
 if(s.gift){
  box(479,110,300,36,'#36152ce6')
  label(msg('hud','gift',{name:s.gift.name}),629,128,16,gold,false,280)
 }
}

function objective(stage){
 return battleText(bossArrival[stage]?'defeat':'survive',stage)
}
function forecast(stage){
 if(bossArrival[stage])return battleText('arrival',stage,{seconds:bossArrival[stage]})
 return campaign.stages[stage].wave
}
function countdown(stage,time){
 const left=Math.ceil(bossArrival[stage]-time)
 return left>0&&left<=5?left:0
}
// Waves.resolveStrike keeps each impact alive for 180 ms of enemy time.
function impactProgress(impact){
 return Math.max(0,Math.min(1,1-(impact.until-s.world)/.18))
}
function stormWeather(){
 if(quiet.checked||reduced()||(!s.hazard&&!s.impact))return
 g.save()
 if(s.hazard){
  const h=s.hazard
  const progress=Math.max(0,Math.min(1,1-(h.next-s.world)/h.warning))
  g.globalAlpha=.22*progress
  box(0,0,800,450,'#211d53')
  g.globalAlpha=.55*Math.min(1,progress*5)
  for(let i=0;i<72;i++){
   const fall=Math.floor(s.world*(310+i%3*60))
   const x=(i*191-Math.floor(fall/4)%800+800)%800
   const y=(i*73+fall)%470-18
   for(let j=0;j<3;j++)box(x-j*2,y+j*5,2,5,'#bceaff')
  }
 }else{
  // One continuous transition from cloud cover to a soft, fading sky light.
  const p=impactProgress(s.impact)
  const light=Math.min(p/.25,(1-p)/.75)
  g.globalAlpha=.22*Math.max(0,1-4*p)
  box(0,0,800,450,'#211d53')
  g.globalAlpha=.16*light
  box(0,0,800,450,'#e1faff')
 }
 g.restore()
}
function ventFlames(x,rise,impact){
 const frame=Math.floor(s.world*15)
 const p=impact?impactProgress(impact):0
 const height=impact?156+42*Math.sin(Math.PI*p):38+58*rise
 for(const i of [-1,1,0]){
  const center=x+i*27
  const flicker=Math.sin(frame*2+i*4)
  const tip=376-Math.max(36,Math.round(height*(i ? .66 : 1)+9*flicker))
  for(const [pad,color] of [[4,ink],[0,'#ef4925'],[-4,'#ff9633'],[-8,'#fff48a']]){
   const y=tip-2*pad
   const w=14+pad
   box(center-w,y+18,w*2,376-y-18,color)
   box(center-w+4,y+8,w*2-6,11,color)
   box(center+Math.round(4*flicker)-3,y,7,10,color)
  }
  box(center+Math.round(7*flicker)-3,tip-24,6,8,gold)
 }
}
function caramelVent(boss,impact){
 const x=impact?impact.centers[0]:boss.lanes[0].x
 const rise=impact?1:1-(boss.next-boss.time)/boss.warning
 if(!quiet.checked&&!reduced())ventFlames(x,rise,impact)
 else for(const [offset,height] of [[-26,22],[26,34],[0,0]]){
  const y=impact?244+height:Math.min(364,345+height)
  box(x+offset-16,y,32,377-y,ink)
  box(x+offset-12,y+4,24,372-y,'#ef4925')
  box(x+offset-6,y+8,12,368-y,gold)
  box(x+offset-4,y-12,8,8,ink)
  box(x+offset-2,y-10,4,4,gold)
 }
 box(x-45,368,90,12,ink)
 box(x-41,371,82,6,'#ff9633')
}
function ventBubbles(boss){
 const x=boss.lanes[0].x
 const rise=quiet.checked||reduced()?1:1-(boss.next-boss.time)/boss.warning
 for(const side of [-1,1]){
  const edge=x+side*39
  for(let i=0;i<3;i++){
   const y=361-i*15-Math.round(10*rise)
   box(edge-6,y,12,12,ink)
   box(edge-3,y+3,6,6,i===1?gold:'#ff8033')
  }
 }
}
function pressShockwave(x,impact){
 const p=impactProgress(impact)
 g.save()
 g.globalAlpha=1-p*p
 for(const side of [-1,1]){
  const edge=x+side*45
  const front=edge+side*Math.round(58*p)
  for(let j=0;j<3;j++)box(front-side*j*7-5,373+j*4,10,3,'#fff4ba')
  for(let i=0;i<5;i++){
   const dx=Math.round((18+i*13)*p)
   const dy=Math.round((24+i%3*17)*4*p*(1-p))
   const left=edge+side*dx-4
   box(left,368-dy,8,8,ink)
   box(left+2,370-dy,4,4,i%2?gold:'#a5adce')
  }
 }
 g.restore()
}
function stageStrike(stage,hazard,impact){
 for(const x of (hazard||impact).centers){
  if(stage===10){
   const progress=impact?1:1-(hazard.next-hazard.time)/hazard.warning
   const y=impact?370:118+Math.round(50*progress)
   for(const [pad,color] of [[4,ink],[0,'#ffab30']]){
    box(x-38-pad,y-21-pad,76+pad*2,21+pad*2,color)
    for(let i=-1;i<=1;i++)for(let j=0;j<5;j++){
     const w=4+j*2
     box(x+26*i-w-pad,y-41+4*j-pad+Math.abs(i)*5,w*2+2*pad,5+pad*2,color)
    }
   }
   box(x-38,y-6,76,4,gold)
   for(const i of [-26,0,26]){
    box(x+i-6,y-19,12,12,ink)
    box(x+i-3,y-16,6,6,i?'#70e7ff':pink)
    box(x+i-3,y-41+(i?5:0),6,6,gold)
   }
  }else if(stage===8){
   for(const [pad,color] of [[3,ink],[0,'#785197']]){
    for(const [dx,y,w,h] of [[-35,108,70,20],[-19,96,30,26],[-11,90,16,14],[7,101,19,18],[-41,114,82,9]]){
     box(x+dx-pad,y-pad,w+2*pad,h+2*pad,color)
    }
   }
   box(x-13,98,17,4,'#d4a4ee')
   box(x-21,112,7,7,ink)
   box(x+14,112,7,7,ink)
   for(let i=0;i<(impact?6:1);i++){
    const y=129+i*41
    for(const [pad,color] of [[3,ink],[0,gold]]){
     for(let j=0;j<10;j++){
      const left=x+5-(j%5)*4
      box(left-pad,y+j*4-pad,(j===4?26:9)+2*pad,5+2*pad,color)
     }
    }
   }
  }else{
   const y=impact?376:142
   box(x-11,0,22,y,ink)
   box(x-7,0,14,y,'#a5adce')
   box(x-45,y-29,90,29)
   box(x-42,y-26,84,18,'#ab4555')
   for(let i=-40;i<40;i+=16)box(x+i,y-23,9,12,gold)
   if(stage===9&&impact&&!quiet.checked&&!reduced())pressShockwave(x,impact)
  }
  if(impact)box(x-45,376,90,6,gold)
 }
}
function dangerLanes(b,{centers,bands,opening}){
 const fill=Math.max(0,Math.min(1,1-(b.next-b.time)/b.warning))
 for(const {start,end} of bands){
  box(start,380,end-start,12)
  box(start+2,382,end-start-4,8,'#b52349')
  for(let x=start+4;x<end-9;x+=12){
   box(x,386,5,3,pink)
   box(x+3,383,5,3,pink)
  }
 }
 // Keep Truffle's lane markers above the moving escort.
 for(const x of centers){
  const y=b.stage===5?(x<205||x>595?114:57):201
  if(x===b.lockedX){
   for(const side of [-1,1]){
    const edge=x+side*22
    box(edge-2,y-3,5,39,ink)
    box(edge-1,y,3,32,'#fff2cb')
    for(const dy of [0,30])box(side<0?edge:edge-8,y+dy,9,3,'#fff2cb')
   }
  }
  box(x-12,y,24,32)
  box(x-15,y+3,30,26)
  box(x-3,y+4,6,14,gold)
  box(x-3,y+22,6,6,gold)
  box(x-24,380,48,12)
  box(x-22,383,Math.round(44*fill),5,gold)
 }
 if(opening){
  const x=Waves.escapeX(b,{centers,opening})
  for(let i=0;i<5;i++)box(x-17+i*3,375+i*3,34-i*6,8)
  for(let i=0;i<4;i++)box(x-13+i*3,378+i*3,26-i*6,3,'#74ffcf')
  box(x-9,378,18,2,'white')
 }
}
function encounterHud(damage=0){
 const b=s.boss
 if(!b){
  const left=countdown(stage,s.t)
  if(!left)return
  box(256,14,288,35)
  label(battleText('countdown',stage,{seconds:left}),400,32,18,gold)
  return
 }
 box(239,9,322,36)
 const color=b.enraged?'#ff415b':pink
 label(b.cell?English.evil.boss:b.enraged?battleText('rage',stage):campaign.stages[stage].boss,352,22,16,b.enraged?gold:'white',false,210)
 label(battleText('health',stage,{remaining:b.hp,total:b.maxHp}),508,22,15,gold,false,88)
 box(245,33,310,7,'#805669')
 const width=Math.ceil(310*b.hp/b.maxHp)
 box(245,33,width,7,color)
 if(damage){
  const loss=Math.min(width,Math.ceil(310*damage/b.maxHp))
  box(245+width-loss,33,loss,7,gold)
  box(245+width-loss,31,2,11,'white')
 }
}
function storyFrame(time,still){
 if(s.evilIntro){
  journeyPhoto(g,11,time,'intro',still,true)
  box(0,338,800,112,'#210e26eb')
  label(English.evil.title,400,363,25,gold)
  label(English.evil.intro,400,399,18)
  label(English.evil.goal,400,428,17,pink)
  return
 }
 journeyPhoto(g,stage,time,'intro',still)
 const goal=objective(stage)
 const detail=forecast(stage)
 const width=Math.min(360,Math.max(textWidth(goal,16),textWidth(detail,14))+28)
 const left=[3,8,10].includes(stage)?18:782-width
 box(left,16,width,58,'#36152ce6')
 label(goal,left+width/2,34,16,gold,false,width-24)
 label(detail,left+width/2,57,14,'white',false,width-24)
}

// Stay inside the upper right window pane.
function rainOnGlass(ctx,time){
 ctx.save()
 ctx.beginPath()
 ctx.rect(513,51,280,151)
 ctx.clip()
 ctx.lineCap='round'
 for(let i=0;i<42;i++){
  const phase=(time*(.28+(i%7)*.12)+(i*97%127)/127)%1
  const x=524+(i*73)%265-10*phase
  const y=44+phase*171
  ctx.globalAlpha=.36*Math.sin(phase*Math.PI)
  ctx.lineWidth=i%4===0?1.7:.9
  ctx.strokeStyle='#b8eaff'
  ctx.beginPath()
  ctx.moveTo(x,y)
  ctx.lineTo(x+1,y-4-(i%5)*2)
  ctx.stroke()
 }
 ctx.restore()
}

// The red thread travels from the photo into the game, then unwinds on victory.
// Only the narrow band beside the stitches is pixelated.
let incoming,tiles
function pixelDissolve(progress,outgoing){
 if(progress>=1)return
 if(progress<=0)return outgoing()
 incoming??=surface(800,450)
 incoming.drawImage(canvas,0,0)
 outgoing()
 const returning=state==='won'
 const photo=returning?incoming.canvas:canvas
 tiles??=surface(80,45)
 tiles.drawImage(photo,0,0,80,45)
 const t=returning?progress:1-progress
 const edge=-100+1000*t
 g.save()
 g.imageSmoothingEnabled=false
 const seam=new Path2D()
 let previous
 for(let row=0;row<45;row++){
  const y=row*10
  const x=10*Math.round((edge+30*Math.sin(row*.21)+.14*(225-y))/10)
  if(!row)seam.moveTo(x,0)
  else if(previous!==x)seam.lineTo(x,y)
  seam.lineTo(x,y+10)
  previous=x
  const bound=Math.max(0,Math.min(800,x))
  const start=returning?0:bound
  const width=returning?bound:800-bound
  if(width)g.drawImage(incoming.canvas,start,y,width,10,start,y,width,10)
  if(x<0||x>840)continue
  const size=2+(row*17%5)
  g.drawImage(tiles.canvas,x/10-size,row,size,1,x-size*10,y,size*10,10)
 }
 g.lineJoin='round'
 for(const [color,width] of [['#491732',9],['#ff315e',6],['#ffd3a9',2]]){
  g.strokeStyle=color
  g.lineWidth=width
  if(width===2)g.setLineDash([10,7])
  g.stroke(seam)
 }
 if(!quiet.checked&&!reduced()){
  for(let i=0;i<8;i++){
   const y=i*60+10
   const x=round(edge+30*sin(y*.021)+.14*(225-y)+20+i*23%41)
   const r=2+(i%3)
   box(x-r,y-r,r*2,r*2,gold)
   box(x-1,y-r*2,2,r*4,'white')
   box(x-r*2,y-1,r*4,2,'white')
  }
 }
 g.restore()
}

if(typeof module!=='undefined')module.exports={outcome,objective,rainOnGlass,countdown,forecast,bossArrival,finalStage,retryTip}
