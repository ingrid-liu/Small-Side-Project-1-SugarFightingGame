import * as T from 'three'
import {Play,Pause,RotateCcw,RotateCw,Focus} from 'lucide'
import village from '../../docs/art/strawberry-lake/village.png'

const {sin,cos,PI,abs,max,min,sqrt}=Math, tau=PI*2
const V=(...v)=>new T.Vector3(...v), up=V(0,1,0)
const ease=x=>.5-.5*cos(PI*max(0,min(1,x)))
const pulse=(t,a,b,c,d)=>ease((t-a)/(b-a))-ease((t-c)/(d-c))
const el=id=>document.getElementById(id)
const scene=new T.Scene(),camera=new T.OrthographicCamera(-4.4,4.4,2.475,-2.475,.1,80)
camera.position.set(0,2.8,15);camera.lookAt(0,1.68,0)
const view=document.querySelector('canvas'),ctx=view.getContext('2d')
const renderer=new T.WebGLRenderer({alpha:true,antialias:true,preserveDrawingBuffer:true})
renderer.setSize(view.width,view.height)
const bg=new Image();bg.src=village
const light=(x,y,z,color,n)=>{
 const l=new T.DirectionalLight(color,n);l.position.set(x,y,z);scene.add(l)
}
scene.add(new T.HemisphereLight(0xfff7ed,0xf2b5a3,1.5))
light(4,6,4,0xffebce,2.05);light(-3,3,-3,0xffdeb1,3.1)
light(-4,1,3,0xdbebff,.55)

// Repeating V stitches give every garment a continuous knit at its own gauge.
function knit(){
 const c=document.createElement('canvas');c.width=256;c.height=256
 const g=c.getContext('2d');g.fillStyle='#515151';g.fillRect(0,0,256,256)
 let seed=9
 for(let i=-1;i<=8;i++)for(let j=-1;j<=8;j++)for(let s of [-1,1]){
  for(let k=0;k<12;k++){
   let x=i*32+16+s*(k-5),y=j*32
   let tone=110+137*sin(PI*k/12)
   g.strokeStyle='rgb('+tone+','+tone+','+tone+')';g.lineWidth=2.4;g.lineCap='round'
   g.beginPath();g.moveTo(x+s*12,y-4);g.quadraticCurveTo(x+s*12,y+15,x+s*3,y+28);g.stroke()
  }
 }
 for(let i=0;i<25000;i++){
  seed=seed*16807%2147483647;g.fillStyle=i%2?'#fff3':'#0002';g.fillRect(seed%256,(seed>>9)%256,1,2)
 }
 const map=new T.CanvasTexture(c);map.wrapS=map.wrapT=T.RepeatWrapping;map.repeat.set(4,2);return map
}
const stitches=knit(),mats=new Map()
function mat(color){
 if(!mats.has(color)){
  const knitted=['#ffce70','#c29ae8','#e57a87','#8dad49','#bfdb61','#ad6241','#502630'].includes(color)
  mats.set(color,new T.MeshStandardMaterial({color,roughness:.93,...(knitted?{map:stitches,bumpMap:stitches,bumpScale:.085}:{})}))
 }
 return mats.get(color)
}
function place(p,m,x=0,y=0,z=0){p.add(m);m.position.set(x,y,z);return m}
const group=(p,...pos)=>place(p,new T.Group(),...pos)
const sphere=new T.SphereGeometry(1,24,18)
function oval(p,col,x,y,z,w,h=w,d=w){
 const m=place(p,new T.Mesh(sphere,mat(col)),x,y,z);m.scale.set(w,h,d);return m
}
function cord(p,col,r,pts){
 const path=new T.CatmullRomCurve3(pts.map(a=>V(...a)))
 return place(p,new T.Mesh(new T.TubeGeometry(path,Math.max(8,pts.length*3),r,7),mat(col)))
}
function star(p,x,y,z,r,col){
 const shape=new T.Shape()
 for(let i=0;i<10;i++){let a=PI*i/5,m=r*(i%2?.59:1);shape[i?'lineTo':'moveTo'](m*sin(a),m*cos(a))}
 shape.closePath()
 return place(p,new T.Mesh(new T.ExtrudeGeometry(shape,{depth:.036,bevelSize:.016,bevelThickness:.012,bevelSegments:2}),mat(col)),x,y,z)
}
const cream='#ffd6ae',hair='#502630',yarn='#733d30',eye='#36192a',gold='#ffce70',lilac='#c29ae8',red='#e57a87'
const root=group(scene),body=group(root),head=group(body,0,1.47,0)
oval(body,lilac,0,.015,0,.55,.36,.41)
const sweater=oval(body,gold,0,.43,0,.56,.54,.42)
oval(body,gold,0,.15,0,.594,.14,.443)
star(body,0,.61,.415,.145,'#ad6dce')
oval(head,hair,0,.04,-.16,1.01,.93,.85)
oval(head,cream,0,-.065,.1,.93,.78,.82)
const locks=group(head,0,.3,-.47)
for(let n=-5;n<=5;n++){
 let x=n*.145
 let tip=[x*1.35,-1.36+.04*cos(n),.02]
 cord(locks,n%2?hair:yarn,.125,[[x,.1,0],[x*1.14,-.64,-.18],[x*1.13,-1.24,-.13],tip])
 oval(locks,n%2?hair:yarn,...tip,.126)
}
for(let n=-6;n<=6;n++){
 let x=n*.128,r=abs(x)
 let tip=[x+.045,.423-r*r*.4+.041*cos(n*1.8),.84-r*r*.57]
 cord(head,n%2?hair:'#653329',.113,[[x*.46,.828,.04],[x*.95,.68-r*r*.3,.55-r*r*.32],tip])
 oval(head,n%2?hair:'#653329',...tip,.114)
}
cord(head,eye,.022,[[-.134,-.268,.897],[0,-.33,.88],[.134,-.268,.897]])
const parts=[]
for(const s of [-1,1]){
 const ear=group(head,.82*s,.14,-.08)
 oval(ear,cream,s*.19,0,0,.366,.172,.135)
 oval(ear,'#f59a94',s*.205,0,.063,.275,.12,.092)
 const bun=group(head,s*.74,.629,-.2)
 oval(bun,hair,0,0,0,.36)
 for(let j=0;j<14;j++){
  let a=j*tau/14
  cord(bun,j%2?yarn:'#603025',.045,Array.from({length:10},(_,k)=>{
   let b=.08+PI*k/9.5;return [.347*sin(b)*sin(a+b),.34*cos(b),.347*sin(b)*cos(a+b)]}))
 }
 for(let q=0;q<2;q++){
  let tip=[s*(q?.31:.59),q?1.06:1.17,-.016]
  cord(head,'#d6924c',.077,[[s*.43,.71,0],[s*.46,.945,0],tip])
  oval(head,'#d6924c',...tip,.078)
 }
 const lid=group(head,s*.35,-.056,.86)
 oval(lid,eye,0,0,0,.073,.152,.048)
 oval(lid,'#fff5db',.018,.064,.045,.021)
 cord(head,eye,.024,[[s*.25,.142,.893],[s*.35,.177,.865],[s*.445,.226,.803]])
 const cheek=oval(head,'#f68680',s*.535,-.238,.744,.128,.079,.034);cheek.rotation.y=s*.55
 for(let k=0;k<3;k++)oval(head,'#b6474e',s*(.49+.045*k),-.237-.025*cos(k*3),.807-k*.027,.014)
 const arm=oval(body,gold,0,0,0,.16),sleeve=oval(body,gold,0,0,0,.17),hand=oval(body,cream,0,0,0,.148)
 const thigh=oval(root,lilac,0,0,0,.239),shin=oval(root,cream,0,0,0,.134),boot=group(root)
 oval(boot,red,0,0,.058,.19,.17,.255);oval(boot,red,0,.112,0,.181,.106,.18)
 oval(boot,'#993f55',0,-.105,.061,.19,.062,.25)
 parts.push({s,arm,sleeve,hand,thigh,shin,boot,ear,bun,lid})
}
const gun=group(body),barrel=group(gun,0,0,.395)
oval(gun,'#8dad49',0,0,0,.31,.293,.35)
for(let i=0;i<7;i++){
 let a=tau*i/7,leaf=oval(gun,i%2?'#bfdb61':'#8dad49',.198*sin(a),.198*cos(a),.022,.181,.15,.346)
 leaf.rotation.z=-a
}
let muzzle=place(barrel,new T.Mesh(new T.CylinderGeometry(.145,.165,.36,24),mat('#90bc32')))
muzzle.rotation.x=PI/2
oval(barrel,'#325130',0,0,.185,.119,.119,.012)
const ball=oval(scene,'#9fda35',0,0,0,.15),flash=star(scene,0,0,0,.25,'#ffec79')
const candy=group(scene)
oval(candy,'#b35cd4',0,0,0,.315,.278,.27)
for(let s of [-1,1]){
 const end=place(candy,new T.Mesh(new T.ConeGeometry(.219,.27,8),mat('#d482f0')),s*.375)
 end.rotation.z=s*PI/2
 oval(candy,eye,s*.096,0,.26,.027,.06,.018)
}
// Two rigid segments meet on the perpendicular bisector of the joint targets.
function segment(m,a,b){
 const dir=b.clone().sub(a);m.position.lerpVectors(a,b,.5)
 m.scale.y=dir.length()*.5+.084;m.quaternion.setFromUnitVectors(up,dir.normalize())
}
function joint(a,b,len,bend){
 const dir=b.clone().sub(a).normalize()
 bend.addScaledVector(dir,-bend.dot(dir)).normalize()
 return a.clone().lerp(b,.5).addScaledVector(bend,sqrt(max(0,len*len-a.distanceToSquared(b)/4)))
}
// Seeded short fibers follow each animated part without changing between frames.
function addNap(parent) {
 let seed=43
 const random=()=> (seed=seed*16807%2147483647)/2147483647
 const fibers=new T.LineBasicMaterial({vertexColors:true,transparent:true,opacity:.22,depthWrite:false})
 const surfaces=[]
 parent.traverse(m=>{if(m.isMesh)surfaces.push(m)})
 for(const m of surfaces){
  const base=m.material.color, hex='#'+base.getHexString()
  if(![hair,yarn,'#653329',gold,red,lilac,'#8dad49','#bfdb61'].includes(hex))continue
  const tube=m.geometry.type==='TubeGeometry'
  const {x,y,z}=m.scale
  const count=tube?380:Math.round(4300*(x*y+y*z+z*x))
  const points=[],colors=[]
  for(let i=0;i<count;i++){
   const u=random(),v=random()*tau
   let normal,origin
   if(tube){
    const {path,radius}=m.geometry.parameters
    const tangent=path.getTangent(u)
    normal=V(cos(v),sin(v),random()-.5).cross(tangent).normalize()
    origin=path.getPoint(u).addScaledVector(normal,radius)
   }else{
    const r=sqrt(4*u*(1-u))
    origin=V(r*cos(v),2*u-1,r*sin(v))
    normal=origin.clone().divide(m.scale).normalize()
   }
   const length=.026*(.35+random())
   const offset=normal.add(V(random()-.5,random()-.5,random()-.5)).divide(m.scale)
   const end=origin.clone().addScaledVector(offset,length)
   const shade=base.clone().multiplyScalar(.45+random()*1.35)
   points.push(...origin.toArray(),...end.toArray())
   colors.push(...shade.toArray(),...shade.lerp(new T.Color(0xffe3c5),random()*.12).toArray())
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(points,3))
  geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  m.add(new T.LineSegments(geo,fibers))
 }
}
addNap(root)
// Follow the sweater surface with paired strands along each knitted column.
for(let column=0;column<30;column++){
 for(let side of [-1,1]){
  const path=[]
  for(let n=0;n<=42;n++){
   const y=-.56+n*.03
   const angle=column*tau/30+side*(.053+.031*cos(n*tau/7))
   const r=sqrt(1-y*y)+.012*sin(n*tau/7)
   path.push([r*sin(angle),y,r*cos(angle)])
  }
  cord(sweater,'#fac774',.036,path)
 }
}
function swingFreeArm(shoulder, elbow, hand, phase, weight) {
 if (!weight) return
 // Local +Z is forward. Lead with the opposite foot and keep the wrist ahead of the elbow.
 const swing = cos(phase)
 const upper = -.48 + .66 * swing
 const lower = 1.06 + .53 * cos(phase - .19)
 const bent = shoulder.clone().add(V(.218, -.329*cos(upper), .329*sin(upper)))
 const wrist = bent.clone().add(V(.035, -.392*cos(lower), .392*sin(lower)))
 elbow.lerp(bent, weight)
 hand.lerp(wrist, weight)
}
function draw(t){
 const beat=t*tau/3
 const go=(a,b)=>pulse(t,a,a+.28,b-.28,b)
 const run=go(1.1,3.15)+go(7,9.55)+go(10.15,11.75)
 const x=-2.08*ease((t-1.1)/2.05)+4.1*ease((t-7)/2.55)-2.02*ease((t-10.15)/1.6)
 const stride=(2.08*ease((t-1.1)/2.05)+4.1*ease((t-7)/2.55)+2.02*ease((t-10.15)/1.6))/.975
 const phase=stride*tau
 const duck=pulse(t,5.32,5.68,6.32,6.82)
 const aim=pulse(t,3.03,3.7,4.82,5.31)
 let recoil=0
 for(let start of [3.8,4.49])recoil+=pulse(t,start,start+.075,start+.1,start+.39)
 root.position.x=x
 root.rotation.y=-1.16*go(1.02,3.05)+.98*pulse(t,2.78,3.45,9.21,9.89)-1.12*go(10,11.83)+.04*sin(beat)
 const hip=.866+.017*sin(beat*2)+run*(.064*cos(phase*2)-.04)-duck*.395
 body.position.set(0,hip,-.12*duck-.07*recoil)
 body.rotation.x=.2*run+.85*duck+.04*aim-.19*recoil
 body.rotation.z=.035*sin(beat)+.067*run*sin(phase)
 sweater.scale.y=.53+.018*sin(beat*2)
 head.rotation.set(-.08*run-.42*duck+.085*recoil-.046*sin(beat*2),-.18*root.rotation.y,.063*sin(beat+.4))
 locks.rotation.x=.14*run+.09*sin(phase*2-.63)*run+.13*duck+.05*sin(beat)
 gun.position.set(-.56+.51*aim-.14*duck,.287+.26*aim+.12*run*sin(phase)+.11*duck,.57+.23*aim-.13*recoil-.24*duck)
 gun.rotation.set(-.17-.24*aim-.32*recoil-.86*duck,-.8*(1-aim),.1*sin(beat))
 gun.updateMatrix()
 for(let {s,arm,sleeve,hand,thigh,shin,boot,ear,bun,lid} of parts){
  const cycle=(stride+(s===1?.5:0))%1,air=max(0,sin((cycle-.5)*tau))
  const z=run*(cycle<.5?.244-.975*cycle:-.244*cos((cycle-.5)*tau))
  boot.position.set(.266*s+duck*.12*s,.167+.265*air*run,z+duck*.13*s)
  boot.rotation.x=run*air*.5
  let a=V(.25*s,hip,0),b=boot.position,k=joint(a,b,.36,V(.25*s,0,1))
  segment(thigh,a,k);segment(shin,k,b)
  const shoulder=V(s*.418,.604,0),target=V(s*.23,-.16,.03).applyMatrix4(gun.matrix)
  if(s===1)target.lerp(V(.66,.22,.14-.43*duck),1-aim)
  const elbow=joint(shoulder,target,.394,V(s,-1,-.1))
  if(s===1)swingFreeArm(shoulder,elbow,target,phase,run*(1-aim))
  segment(arm,shoulder,elbow);segment(sleeve,elbow,target);hand.position.copy(target)
  ear.rotation.z=s*(.26+.065*sin(beat*2)+.16*run*sin(phase*2-.8)-.31*duck+.22*recoil)
  bun.position.y=.64+.049*run*cos(phase*2-1)+.018*sin(beat*2)+.036*recoil
  lid.scale.y=1-.96*max(duck,...[.82,3.17,4.48,9.85,11.86].map(u=>max(0,1-abs(t-u)/.085)))
 }
 const elapsed=t-(t>=4.49?4.49:3.8)
 ball.visible=elapsed>=0&&elapsed<.68;flash.visible=elapsed>=0&&elapsed<.13
 if(ball.visible){
  const pos=gun.localToWorld(V(0,0,.52))
  flash.position.copy(pos);flash.rotation.z=t*13
  ball.position.copy(pos).addScaledVector(V(.91,.34,.44),elapsed*10)
 }
 candy.visible=t>4.82&&t<6.86;candy.position.set(-2.08+(6-t)*6.72,3.12,.55);candy.rotation.z=.36*sin(8*t)
 scene.rotation.y=angle;scene.position.set(x*(1-cos(angle)),0,x*sin(angle))
 renderer.render(scene,camera)
 ctx.drawImage(bg,838,472,832,466,0,0,960,540)
 ctx.save();ctx.translate(480+x*109,454);ctx.scale(1,.158)
 const shade=ctx.createRadialGradient(0,0,0,0,0,103);shade.addColorStop(0,'#371327ac');shade.addColorStop(1,'#37132700')
 ctx.fillStyle=shade;ctx.fillRect(-105,-105,210,210);ctx.restore()
 ctx.drawImage(renderer.domElement,0,0)
 el('action').textContent=t<1.1?'Idle':t<3.05?'Run':t<3.79?'Aim':t<5.32?'Fire':t<6.86?'Dodge':t<11.75?'Run':'Idle'
 el('track').value=t;el('time').textContent=t.toFixed(1)+' / 12s'
}
let angle=0,time=0,paused=false,speed=1,last=0
function icon(id,[tag,attrs,children],label){
 const svg=document.createElementNS('http://www.w3.org/2000/svg',tag)
 for(let [k,v] of Object.entries(attrs))svg.setAttribute(k,v)
 for(let [name,props] of children){let n=document.createElementNS(svg.namespaceURI,name);for(let [k,v] of Object.entries(props))n.setAttribute(k,v);svg.append(n)}
 el(id).replaceChildren(svg);el(id).title=label;el(id).setAttribute('aria-label',label)
}
function pause(v){paused=v;icon('play',v?Play:Pause,v?'Play':'Pause')}
pause(false);el('play').onclick=()=>pause(!paused)
el('slow').onclick=()=>{speed=speed===1?.5:1;el('slow').setAttribute('aria-pressed',speed===.5)}
for(let [id,svg,amount] of [['left',RotateCcw,-1],['right',RotateCw,1],['reset',Focus,0]]){
 icon(id,svg,el(id).title);el(id).onclick=()=>{angle=amount?angle+amount*PI/6:0;draw(time)}
}
el('track').oninput=e=>{pause(true);draw(time=+e.target.value)}
view.onpointerdown=e=>view.setPointerCapture(e.pointerId)
view.onpointermove=e=>{if(view.hasPointerCapture(e.pointerId)){angle+=e.movementX*.012;draw(time)}}
function loop(now){
 if(!paused){time=(time+Math.min(100,now-last)*.001*speed)%12;draw(time)}
 last=now;requestAnimationFrame(loop)
}
bg.decode().then(()=>{draw(0);window.previewFrame=t=>{pause(true);angle=0;draw(time=t)};requestAnimationFrame(loop)})
