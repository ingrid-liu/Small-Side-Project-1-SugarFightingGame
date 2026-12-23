'use strict'
const get=id=>document.getElementById(id)
const canvas=document.querySelector('canvas'),g=canvas.getContext('2d')
g.imageSmoothingEnabled=false
const {round,abs,min,max,sin,cos,PI,hypot}=Math
const ink='#401730',pink='#ff8faf',gold='#ffe777'
const load=async src=>{const im=new Image();im.src=src;await im.decode();return im}
const surface=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c.getContext('2d')}
let plate,poses,items,state='ready',s,audio,muted=false,drag=null,last=0
const held=new Set()
let stage=1,unlocked=false,musicBox=false,kitchen,sceneTime=0
const records=[0,0,0]
try{
 unlocked=localStorage.getItem('taro.stage2')==='yes'
 musicBox=unlocked&&localStorage.getItem('taro.musicBox')==='yes'
 for(const n of [1,2])records[n]=Number(localStorage.getItem('taro.best.'+n))||0
}catch{}
function cut(im,x,y,w,h){
 const a=surface(w,h)
 a.drawImage(im,-x,-y)
 const pixels=a.getImageData(0,0,w,h),b=pixels.data
 for(let i=0;i<b.length;i+=4)if(min(b[i],b[i+1],b[i+2])>225)b[i+3]=0
 a.putImageData(pixels,0,0)
 return a.canvas
}
function tone(freq,length=.09){
 if(muted||!audio)return
 const osc=audio.createOscillator(),gain=audio.createGain()
 osc.type='triangle';osc.frequency.value=freq;osc.connect(gain).connect(audio.destination)
 gain.gain.setValueAtTime(.09,audio.currentTime)
 gain.gain.exponentialRampToValueAtTime(.0001,audio.currentTime+length)
 osc.start();osc.stop(audio.currentTime+length)
}
let checkpoint=[]
function reset(){
 s={ids:[...checkpoint],used:[],xp:0,picked:false,rush:0,world:0,ice:0,
    x:458,t:0,life:3,score:0,power:0,best:0,dist:0,face:1,moving:false,
    shot:.42,flash:0,safe:0,wave:0,next:1.45,rain:6,shots:[],fx:[],links:[],sweets:[]}
 refreshKit()
 ;[[426,117,0],[627,205,1],[267,296,2],[585,26,2],[202,-34,0]].forEach(([x,y,k])=>spawn(x,y,k))
}
function spawn(x,y,kind){
 s.sweets.push({x,y,kind,v:87+s.t*1.35,passed:false,origin:x,born:s.world})
}
const room=get('home')
function showToy(n,play=false){
 const owned=n===1?unlocked:musicBox
 const name=n===1?'Strawberry Shortcake':'Candy Music Box'
 const level=n===1?'Strawberry Lake':'Candy Waltz'
 get('note').textContent=owned?name+'  /  '+level:'Clear '+level+' to collect the '+name+'.'
 if(owned&&play){
  if(!audio&&window.AudioContext)audio=new AudioContext()
  audio?.resume()
  const notes=n===1?[659,988]:[523,659,784,1047,988,784]
  notes.forEach((hz,i)=>setTimeout(()=>{if(room.open)tone(hz,.24)},i*145))
 }
}
function openRoom(){
 get('cake').classList.toggle('locked',!unlocked)
 get('carousel').classList.toggle('locked',!musicBox)
 get('count').textContent=Number(unlocked)+Number(musicBox)+' / 2'
 get('go').textContent=state==='won'&&stage===1?'Next stage':state==='ready'&&unlocked?'Candy Waltz':get('start').textContent
 room.showModal()
 showToy(state==='won'?stage:unlocked?2:1,state==='won')
}
get('cake').onclick=()=>showToy(1,true)
get('carousel').onclick=()=>showToy(2,true)
get('room').onclick=openRoom
get('close').onclick=()=>room.close()
get('go').onclick=()=>{room.close();toggle(state==='ready'&&unlocked)}
function status(next){
 sceneTime=0
 state=next;held.clear();drag=null
 get('room').hidden=['play','enter','draft'].includes(state)
 for(const id of ['left','right','chain'])get(id).hidden=!['play','pause','draft'].includes(state)
 canvas.style.imageRendering=state==='ready'||(state==='won'&&stage===1)?'auto':'pixelated'
 get('room').disabled=false
 get('room').textContent='Toy Room'
 if(next==='won'||next==='lost'){
  const first=next==='won'&&!(stage===1?unlocked:musicBox)
  if(next==='won'&&stage===1)unlocked=true
  if(next==='won'&&stage===2)musicBox=true
  if(first)get('room').textContent='New gift!'
  s.record=s.score>records[stage]
  records[stage]=max(records[stage],s.score)
  try{
   localStorage.setItem('taro.best.'+stage,records[stage])
   if(unlocked)localStorage.setItem('taro.stage2','yes')
   if(musicBox)localStorage.setItem('taro.musicBox','yes')
  }catch{}
 }
 get('other').hidden=!unlocked||['play','pause','enter','draft'].includes(state)
 get('other').textContent=state==='won'&&stage===1?'Replay':'Lv '+(3-stage)
 get('start').textContent=({ready:'Strawberry Lake',enter:'Skip',play:'Pause',draft:'Pause',pause:'Resume',won:stage===1?'Next':'Replay',lost:'Retry'})[state]
}
function toggle(alternate=false){
 if(!plate)return
 if(!audio&&window.AudioContext)audio=new AudioContext()
 audio?.resume()
 if(state==='ready'&&!alternate&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
  tone(660,.35)
  return status('enter')
 }
 const advanceStage=state==='won'&&stage===1
 if(advanceStage&&!alternate)checkpoint=[...s.ids]
 else if(alternate)checkpoint=[]
 if(unlocked&&advanceStage!==alternate)stage=3-stage
 if(alternate||state==='lost'||state==='won')reset()
 status(state==='play'?'pause':'play')
}
function burst(x,y,label,col){
 s.fx.push({x,y,label,col,age:0})
}
function special(){
 if(state!=='play'||s.power<2)return
 s.power=0;s.flash=.18;tone(620)
 s.shots.push({x:s.x,y:261,v:460,chain:true})
}
function hit(m,n){
 s.xp+=n>1?2:1
 if(n>1)s.rush=3
 m.dead=true;s.score+=100*n;tone(430*1.26**n)
 burst(m.x,m.y,n===1?'+100':n+'x CHAIN',n===1?'white':gold)
 if(n>1)s.best=max(s.best,n)
}
function advance(dt){
 s.t+=dt;s.safe-=dt;s.flash-=dt;s.rush-=dt
 s.ice+=dt
 const enemyDt=Gear.frozen(s.ids,s.ice)?0:dt
 s.world+=enemyDt
 const speed=Gear.speed(s.ids,s.rush)
 const walk=Number(held.has('right'))-Number(held.has('left'))
 const dx=drag===null?walk*speed*dt:max(-speed*dt,min(speed*dt,drag-s.x))
 const prev=s.x;s.x=max(62,min(738,s.x+dx))
 s.moving=abs(s.x-prev)>.01
 if(s.moving){s.face=Math.sign(dx);s.dist+=abs(s.x-prev)}
 if(stage===1&&s.t>=40){
  if(!s.boss){s.boss=Shortcake.create();tone(220,.35)}
  if(enemyDt)Shortcake.step(s.boss,enemyDt,spawn)
 }
 if(!s.boss&&s.world>=s.rain){
  spawn(s.x,-33,0)
  s.rain+=s.t<30?6:4
 }
 if(!s.boss&&s.world>=s.next){
  // Fixed, staggered clusters alternate with open lanes.
  const i=s.wave++,late=s.t>=45
  const base=[290,510,205,605,410,170,535,345][i%8]
  const count=late?5:s.t>=15?4:3
  for(let j=0;j<count;j++){
   const x=base+(j-(count-1)/2)*71
   spawn(x,-32-(j%2)*47,(i+j)%3)
  }
  s.next+=late?1.35:s.t>=15?2.05:2.85
 }
 s.shot-=dt
 if(s.shot<=0){
  s.shot=Gear.cooldown(s.ids);s.flash=.1
  for(const vx of Gear.volley(s.ids)){
   s.shots.push({x:s.x+(s.moving?s.face: -1)*34,y:282,v:328,vx,chain:false})
  }
 }
 for(const m of s.sweets){
  m.y+=enemyDt*m.v
  // Settle into a predictable lane before reaching the character.
  if(stage===2)m.x=max(30,min(770,m.origin+54*sin(2.4*(s.world-m.born))*min(1,max(0,(269-m.y)/90))))
 }
 for(const b of s.shots){
  b.y-=dt*b.v
  b.x+=dt*(b.vx||0)
  const m=s.sweets.find(m=>!m.dead&&hypot(m.x-b.x,m.y-b.y)<(b.chain?42:30))
  if(!m){
   if(s.boss&&Shortcake.hit(s.boss,b)){
    b.dead=true
    s.score+=b.chain?300:100
    tone(b.chain?990:530)
    burst(b.x,b.y,b.chain?'Triple!':'+100',gold)
   }
   continue
  }
  b.dead=true;hit(m,1)
  if(b.chain){
   let from=m
   for(let n=2;n<=4;n++){
    const distance=o=>hypot(o.x-from.x,o.y-from.y)
    const to=s.sweets.filter(o=>!o.dead&&o.y>0&&o.y<375&&distance(o)<145)
      .sort((a,b)=>distance(a)-distance(b))[0]
    if(!to)break
    s.links.push({from,to,delay:(n-1)*.09,age:0,n})
    to.dead=true;from=to
   }
  }
 }
 for(const link of s.links){
  link.age+=dt
  if(link.age>=link.delay&&!link.done){hit(link.to,link.n);link.done=true}
 }
 for(const m of s.sweets){
  if(m.dead||m.passed||m.y<269)continue
  const gap=abs(m.x-s.x)
  if(gap<45&&m.y<370){
   m.dead=true
   if(s.safe<=0)takeHit()
  }else if(m.y>=331){
   m.passed=true
   if(gap<87)s.xp++
   if(gap<87&&s.power<2){s.power++;tone(720+s.power*130);burst(s.x,242,s.power===2?'READY!':'GRAZE',gold)}
  }
 }
 s.sweets=s.sweets.filter(m=>!m.dead&&m.y<490)
 s.shots=s.shots.filter(b=>!b.dead&&b.y>-30)
 s.fx=s.fx.filter(o=>(o.age+=dt)<.52)
 s.links=s.links.filter(l=>l.age<l.delay+.25)
 const result=outcome(stage,s)
 if(result){
  if(result==='won')tone(1047,.6)
  status(result)
 }else if(!s.picked&&s.xp>=8)draft()
}
function box(x,y,w,h,col=ink){g.fillStyle=col;g.fillRect(x,y,w,h)}
function label(str,x,y,z,col='white',outline=false){
 g.textAlign='center';g.textBaseline='middle';g.font='bold '+z+'px Menlo,monospace'
 if(outline){g.strokeStyle=ink;g.lineWidth=4;g.strokeText(str,x,y)}
 g.fillStyle=col;g.fillText(str,x,y)
}
function sweet(m){
 const w=[52,62,50][m.kind],h=[52,36,42][m.kind]
 g.drawImage(items[m.kind],round(m.x-w/2),round(m.y-h/2),w,h)
}
function draw(){
 if(state==='ready')return kitchenFrame(false)
 if(state==='won'&&stage===1)return kitchenFrame(true)
 g.drawImage(plate,0,0,800,450)
 if(s.boss)Shortcake.draw(g,s.boss)
 const x=round(s.x)
 g.fillStyle='#561b4350';g.beginPath();g.ellipse(x,376,54,7,0,0,PI*2);g.fill()
 // 42 native rows at integer 3x scale. Anchor the soles at y=376.
 const frame=s.moving?Math.floor(s.dist/16)%8:s.t%3.4>3.25?10:8+Math.floor(s.t*2)%2
 g.save();g.translate(x,376);g.scale(s.moving?-s.face:1,1)
 if(s.safe>0&&Math.floor(s.safe*10)%2)g.globalAlpha=.45
 g.drawImage(poses[frame],-72,-138+(s.flash>0?3:0),144,144)
 g.restore()
 if(s.power===2)g.drawImage(items[3],x-12,219+round(sin(s.t*6)*4),24,24)
 s.sweets.forEach(sweet)
 if(Gear.frozen(s.ids,s.ice)){
  box(0,0,800,376,'#6bdfff44')
  label('FREEZE',400,56,17,'white',true)
 }
 for(const b of s.shots){
  const r=b.chain?20:10
  g.drawImage(items[3],round(b.x-r),round(b.y-r),2*r,2*r)
 }
 for(const {from,to,age,delay} of s.links){
  if(age<delay){sweet(to);continue}
  g.strokeStyle='#e5ff71';g.lineWidth=7;g.beginPath();g.moveTo(from.x,from.y);g.lineTo(to.x,to.y);g.stroke()
 }
 for(const o of s.fx){
  for(let i=0;i<9;i++){
   const r=10+o.age*83
   box(round(o.x+r*cos(i*.7)),round(o.y+r*sin(i*.7)),4,4,i%2?gold:pink)
  }
  label(o.label,o.x,o.y-14-65*o.age,18,o.col,true)
 }
 box(15,14,174,39)
 for(let i=0;i<3;i++)label('♥',40+24*i,34,21,i<s.life?pink:'#83566d')
 box(111,29,65,10,'#805669')
 for(let i=0;i<s.power;i++)box(111+i*33,29,32,10,'#cafa69')
 box(608,14,176,39);label('SCORE',650,34,15,pink);label(String(s.score).padStart(6,'0'),730,34,20)
 box(285,402,230,34);label(stage===1?'01  Strawberry Lake':'02  Candy Waltz',400,420,17)
 if(!s.picked){
  box(630,402,154,34)
  label('XP',657,420,16,gold)
  for(let i=0;i<8;i++)box(680+12*i,413,10,12,s.xp>i?'#cafa69':'#805669')
 }
 if(state!=='ready'){
  const remaining=max(0,Math.ceil(60-s.t))
  box(15,402,72,34);label(remaining===60?'1:00':'0:'+String(remaining).padStart(2,'0'),51,420,18)
 }
 if(['pause','lost','won'].includes(state)){
  box(0,0,800,450,'#24132788');box(160,115,480,220)
  label(state==='pause'?'Paused':state==='won'?'Stage Clear!':s.life>0?"Time's up!":'Game Over',400,157,34,gold)
  label('Score '+s.score+'   Best chain '+s.best,400,200,19)
  label((s.record?'New record!  ':'Personal best  ')+records[stage],400,231,18,gold)
  if(state==='won')label('Candy Music Box',400,268,21,pink)
  if(state==='lost'&&s.boss)label('Shortcake: '+s.boss.hp+' HP left',400,268,21,pink)
  label(state==='pause'?'Resume':state==='won'?'Replay':'Try again',400,304,18)
 }
 get('chain').textContent=s.power===2?'Chain!':'Chain '+s.power+'/2'
 get('chain').classList.toggle('ready',s.power===2)
}
function loop(now){
 let dt=min(.1,(now-last)/1000);last=now
 sceneTime+=dt
 if(state==='enter'&&sceneTime>=1.2){status('play');tone(880,.3);dt=0}
 while(state==='play'&&dt>0){advance(min(dt,1/120));dt-=1/120}
 draw()
 if(state==='enter')pixelDissolve(sceneTime/1.2)
 requestAnimationFrame(loop)
}
get('start').onclick=()=>toggle()
get('other').onclick=()=>toggle(true)
get('chain').onclick=special
get('sound').onclick=()=>{
 muted=!muted;get('waves').setAttribute('d',muted?'M16 9l6 6m0-6-6 6':'M15 9q3 3 0 6M18 5q7 7 0 14')
 get('sound').ariaLabel=get('sound').title=muted?'Unmute':'Mute'
}
const keys={ArrowLeft:'left',ArrowRight:'right',KeyA:'left',KeyD:'right'}
window.onkeydown=e=>{
 if(room.open||state==='draft')return
 if(!keys[e.code]&&!['Enter','Escape','Space'].includes(e.code))return
 e.preventDefault();if(e.repeat)return
 if(keys[e.code]){if(state==='ready')toggle();held.add(keys[e.code])}
 else if(e.code==='Space'&&state==='play')special()
 else if(e.code!=='Escape'||['pause','play'].includes(state))toggle()
}
window.onkeyup=e=>held.delete(keys[e.code])
window.onblur=()=>{if(state==='play'||state==='enter')status('pause')}
for(const id of ['left','right']){
 const btn=get(id)
 btn.onpointerdown=e=>{btn.setPointerCapture(e.pointerId);if(state==='ready')toggle();held.add(id)}
 btn.onlostpointercapture=()=>held.delete(id)
}
const point=e=>(e.clientX-canvas.getBoundingClientRect().left)*800/canvas.clientWidth
canvas.onpointerdown=e=>{
 if(state!=='play'){toggle();return}
 canvas.setPointerCapture(e.pointerId);drag=point(e)
}
canvas.onpointermove=e=>{if(canvas.hasPointerCapture(e.pointerId))drag=point(e)}
canvas.onlostpointercapture=()=>drag=null
Promise.all(['ASSET:village.png','ASSET:items.png','ASSET:kitchen.png'].map(load)).then(([bg,atlas,film])=>{
 kitchen=film
 const bgCtx=surface(267,150)
 bgCtx.drawImage(bg,2,2,832,466,0,0,267,150)
 plate=bgCtx.canvas;poses=classicTaro()
 items=[[34,59,258,257],[332,108,275,170],[653,86,261,220],[963,60,270,250]].map(r=>cut(atlas,...r))
 reset();status('ready');requestAnimationFrame(loop)
})
