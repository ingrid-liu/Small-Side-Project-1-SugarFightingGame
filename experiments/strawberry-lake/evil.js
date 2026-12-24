'use strict'
const BlackCell=(()=>{
 function create(){
  return {cell:true,x:400,y:140,hp:144,maxHp:144,flash:0,time:0,next:2.1,warning:1.3,
   lanes:[],hatch:1.4,brood:0,enraged:false,flames:[],burn:0}
 }
 function step(b,dt,spawn,x){
  if(!b.hp)return
  b.time+=dt
  b.flash=Math.max(0,b.flash-dt)
  b.x=Math.round(400+208*Math.sin(b.time*.83))
  b.y=Math.round(142+13*Math.sin(b.time*2))
  if(b.time>=b.hatch){
   const n=Math.min(8,2+b.brood++)
   for(let i=0;i<n;i++){
    const vx=(i-(n-1)/2)*55
    spawn(b.x+Math.round(vx*.36),b.y+36-19*(i%2),0,{role:'hatch',vx})
   }
   b.hatch=b.time+(b.enraged?2.45:3.3)
  }
  if(!b.lanes.length&&b.time>=b.next-b.warning){
   b.lanes=[{x:Math.round(x)}]
   if(b.enraged)b.lanes.push({x:Math.round(x)+(x<400?180:-180)})
  }
  if(b.time>=b.next){
   b.flames=b.lanes.map(l=>l.x)
   b.burn=b.time+.36
   b.lanes=[]
   b.next=b.time+(b.enraged?2.45:3.2)
   return b.flames
  }
 }
 function chainDamage(shot){return (shot.parry?6:3)+(shot.stitch?2:0)}
 function hit(b,shot){
  if(!b.hp||Math.hypot((shot.x-b.x)/104,(shot.y-b.y)/73)>1)return false
  if(shot.volley&&shot.volley.hits>=2)return false
  if(shot.volley)shot.volley.hits++
  b.hp=Math.max(0,b.hp-(shot.chain?chainDamage(shot):1))
  b.flash=.1
  b.enraged=b.hp<=b.maxHp/2
  return true
 }
 function draw(g,b,still){
  const t=still?0:b.time
  g.save()
  g.translate(b.x,b.y)
  const red=b.enraged?'#ff3914':'#ff1260'
  const rect=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),w,h)}
  const oval=(x,y,w,h,c)=>{
   for(let j=-h+2;j<h;j+=4){
    const r=4*Math.round(w*Math.sqrt(1-(j/h)**2)/4)
    rect(x-r,y+j-2,r*2,4,c)
   }
  }
  for(let i=0;i<22;i++){
   const a=i*Math.PI/11+.055*Math.sin(t*4+i)
   for(let j=0;j<5;j++){
    const r=84+j*(5+2*Math.sin(i+t*5))
    oval(Math.cos(a)*r*1.22,Math.sin(a)*r*.78,18-j*3,14-j*2,j===4?red:'#130a21')
   }
  }
  oval(0,0,110,76,b.flash?'#ffe2aa':red)
  oval(0,0,105,72,'#100a19')
  for(let i=0;i<24;i++){
   const a=i*2.4+t*.16
   oval(84*Math.cos(a),52*Math.sin(a),10+i%7,8+i%6,i%3?'#26112f':'#401733')
  }
  for(const sign of [-1,1]){
   for(let i=0;i<10;i++)rect(sign*(22+i*5)-3,-20-i*2,6,10+i,red)
   rect(sign*48-4,-32,8,14,'#fff3bb')
  }
  const mouth=b.lanes.length||b.time<b.burn?32:18
  oval(0,25,57,mouth,'#6e1232')
  oval(0,25,49,mouth-4,b.time<b.burn?'#ffbc30':'#060511')
  for(let i=-3;i<=3;i++)for(let j=0;j<3;j++){
   const x=i*12-5+j*2
   rect(x,25-mouth+Math.abs(i)*2+3+j*3,10-3*j,3,'#ffe4ad')
   rect(x,25+mouth-Math.abs(i)*2-5-j*3,10-3*j,3,'#ffad7c')
  }
  g.restore()
 }
 function fire(g,b,still){
  if(b.time>=b.burn)return
  for(const x of b.flames){
   for(const [ratio,color] of [[1,'#c80e34'],[.78,'#ff5c0b'],[.44,'#ffe464'],[.2,'#fffde0']]){
    for(let i=0;i<=180;i++){
     const t=i/180,w=Math.round(12+26*t+5*Math.sin(i*.45+(still?0:b.time*50)))
     const cx=Math.round(b.x+(x-b.x)*Math.min(1,t*1.85)),y=Math.round(b.y+25+(367-b.y)*t)
     const r=Math.round(w*ratio)
     g.fillStyle=color;g.fillRect(cx-r,y-7,2*r,13)
    }
   }
  }
 }
 return {create,step,chainDamage,hit,draw,fire}
})()

const Evil=(()=>{
 const stages=[1,3,5,7,10,10],hp=[24,32,42,54,76,144]
 let origin,kit
 const text=()=>English.evil
 function title(){return s.boss.cell?text().boss:campaign.stages[stage].boss}
 function start(){
  if(!completed||!(state==='recap'||state==='won'&&stage===10&&!s.rehearsal))return
  travel(10,11)
 }
 function enter(){
  if(!completed||s.rehearsal)return
  origin={s,stage}
  kit=[...(evilKit??entries[10])]
  startAudio()
  stage=10
  reset(kit)
  s.evilIntro=true
  status('intro')
  canvas.setAttribute('aria-label',text().title)
  get('encounter').textContent=[text().title,text().intro,text().goal].join('. ')
 }
 function restart(){
  stage=10
  reset(kit)
  Object.assign(s,{evil:{index:-1,limit:180},rehearsal:true,picked:true})
  next()
  status('play')
  soundEffect('arrival')
 }
 function next(){
  const index=++s.evil.index
  stage=stages[index]
  s.encounter=index===5?BlackCell:Chain.encounterFor(stage)
  s.boss=s.encounter.create(stage)
  s.boss.hp=s.boss.maxHp=hp[index]
  s.impact=null
  s.sweets=[];s.shots=[];s.links=[];s.fx=[]
  s.safe=1
  s.evil.rain=s.world+1.2
  s.evil.wave=0
  if(index===5)s.life=min(maxLife(),s.life+1)
  if(index>0){
   controls()
   syncAudio()
   soundEffect('arrival')
  }
 }
 function exit(){
  if(!origin||!s.evil)return
  ;({s,stage}=origin)
  origin=null
  refreshKit()
  status('recap')
  get('evil').focus()
 }
 function controls(){
  const name=msg('evil','round',{round:s.evil.index+1,name:title()})
  canvas.setAttribute('aria-label',name)
  get('encounter').textContent=name
  get('endRehearsal').textContent=ui.exit
  if(state==='won'){
   s.record=s.score>evilRecord.score
   evilKit=[...kit]
   evilRecord={cleared:true,score:max(evilRecord.score,s.score),...Mastery.update(evilRecord,s)}
   saveProgress()
  }
  if(state==='lost'||state==='won'){
   get('start').textContent=text().retry
   get('encounter').textContent=state==='won'?text().win:text().lost
  }
 }
 function rain(){
  const run=s.evil
  if(s.world<run.rain)return
  const roles=['bounce','spitter','cannon','triple']
  const i=run.wave++
  const role=roles[(i+run.index)%4]
  const x=80+Math.floor(Math.random()*640)
  spawn(x,-28,0,{role})
  if(s.boss.cell)spawn(800-x,-74,1,{role:roles[(i+2)%4]})
  run.rain=s.world+(s.boss.enraged?2.05:2.8)
 }
 function result(){
  if(!s.life)return 'lost'
  if(!s.boss.hp&&s.boss.cell)return 'won'
  if(s.t>=s.evil.limit)return 'lost'
  return s.boss.hp?null:'next'
 }
 function hud(){
  box(15,57,174,26)
  label(msg('evil','phase',{round:s.evil.index+1}),102,71,16,gold)
  if(state==='play'||s.celebrating)return
  box(0,0,800,450,'#160b25ac')
  box(177,109,446,232,ink)
  const won=state==='won'
  label(won?text().win:state==='pause'?English.practice.paused:s.life?English.practice.timeout:text().lost,400,154,30,gold,false,420)
  for(let i=0;i<6;i++)Mastery.star(g,300+i*40,204,i<s.evil.index+Number(won),4)
  label(msg('hud','run',{score:s.score,chain:s.best}),400,258,19)
  label(won?text().ending:msg('evil','round',{round:s.evil.index+1,name:title()}),400,303,17,pink,false,418)
 }
 return {start,enter,restart,exit,controls,rain,result,next,hud,title}
})()
if(typeof module!=='undefined')module.exports=BlackCell
