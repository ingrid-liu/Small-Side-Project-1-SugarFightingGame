'use strict'
const icons={
 parry:['  gg  g','   ggg',' rrgrrr','rrwrrrrr','rwwrrrrr',' rrrrrr','  rrrr','   rr'],
 vine:['     ggg','    ggwg','   g ggg',' gg g','gwgg','ggg ggg','    gwg','     gg'],
 magnet:[' ww   ww',' bb   bb',' rr   rr',' rr   rr',' rr   rr','  rrrrr','   rrr'],
 battery:['   www','  wwwww','  w   w','  wgggw','  wgggw','  wgggw','  wwwww'],
 heart:['  g g g','   ggg',' rrgrr r',' rrrrrrr',' rrwrwrr','  rrrrr','   rrr','    r'],
 pulse:['     g','    gg','  b gg b',' bb gg bb','   ggg','    g','    g'],
 pierce:['   g','  ggg',' ggggg','   g','   g','  ggg',' ggggg','   g'],
 mochi:['w     w','ww   ww','wwwwwww','wkwwwkw','wwwwwww','  wkw','   w'],
 dash:['  rr','  rrr','  rwwr','  rrrrrr','  wwwwwww','  ppppppp'],
 shield:['   ggg',' gggwggg',' gwgwggg',' ggwwwgg','  ggwgg','   ggg','    g'],
 rush:['   p p','  p p',' wwwwww',' wppppwww',' wwwwww w','  wwww w',' ggggggg'],
 shake:['   ggg','  ppppp','  wwwww','  wrrrw','  wrrrw','  wwwww','  ppppp'],
 revive:[' rr  rr','rwrrrrrr','rrrrrrrr',' rrrrrr','  rrrr','   rr'],
 double:[' gg  gg','gwgggwgg','gggggggg',' gg  gg','  g   g','  g   g'],
 storm:['    g',' g  g  g','  g g g','g  ggg  g',' gg g gg','   ggg','    g'],
 freeze:['  b b b','   bbb',' b  b  b','  bbbbb',' b  b  b','   bbb','  b b b']
}
function gearIcon(card){
 const ctx=surface(13,13),rows=icons[card.id]
 for(const outline of [true,false])rows.forEach((row,y)=>[...row].forEach((c,x)=>{
  if(c===' ')return
  ctx.fillStyle=card.id==='mochi'?(outline||c==='k'?'#000000':'#ffffff'):
   outline?ink:({g:'#74cf36',p:'#8a4e97',w:'#fff9ed',b:'#44d8ff',r:'#ff5260'})[c]
  const pad=outline?1:0
  ctx.fillRect(x+2-pad,y+3-pad,1+2*pad,1+2*pad)
 }))
 const img=new Image()
 img.src=ctx.canvas.toDataURL()
 img.title=img.alt=card.name+': '+card.effect
 img.className=card.rarity
 return img
}
function refreshKit(){
 for(const id of s.ids){
  if(s.applied.has(id))continue
  if(id==='battery')charge(100)
  if(id==='heart')s.life++
  s.applied.add(id)
 }
 poses=classicTaro(s.ids,wearing,outfit())
 if(!s.pet&&(stage>1||s.ids.includes('mochi')))s.pet=Mochi.create(s.x)
 const visible=s.pet&&!s.ids.includes('mochi')?[...s.ids,'mochi']:s.ids
 get('kit').replaceChildren(...visible.map(id=>{
  const icon=gearIcon(Gear.cards.find(c=>c.id===id))
  if(s.used.includes(id)){icon.style.opacity=.45;icon.title+=' (spent)'}
  return icon
 }))
}
function cardFace(card,i){
  const btn=document.createElement('button')
  btn.className='card '+card.rarity
  const tier=document.createElement('small'),name=document.createElement('strong'),effect=document.createElement('span')
  tier.textContent=(i+1)+' / '+card.rarity
  name.textContent=card.name
  effect.textContent=card.effect
  btn.append(tier,gearIcon(card),name,effect)
  return btn
}
const gearNotes={
 parry:'Graze to prime your next X shot, even at full charge. Double all points from that shot or deal 6 damage on a direct boss hit. A miss spends it.',
 vine:'Each chain jump reaches 40% farther. Pair with Leaf Pulse to link up to five sweets across wider gaps.',
 magnet:'Widen your graze zone by 30 pixels. Candies can charge your shot from farther away.',
 battery:'Fill your chain meter immediately and start each new stage fully charged.',
 heart:'Gain one heart immediately and start each new stage with one extra heart.',
 pulse:'Your chain shot can jump to one more target.',
 dash:'Move 30% faster at all times. The bonus stacks with Espresso Rush.',
 shield:'Block the first hit each stage. Fiber Shield triggers before Second Chance.',
 rush:'Hit a second target with a chain for +80% move speed and +50% fire rate for 5s. Further chains refresh the timer.',
 shake:'Fire 30% faster. The bonus applies to the whole volley, even with Veggie Storm.',
 pierce:'Each regular projectile can hit two targets. Line up sweets to hit both with one shot.',
 revive:'Survive one fatal hit per stage. You keep your last heart.',
 double:'Split each shot into two. Pair with Veggie Storm for ten shots per volley.',
 storm:'Fire a fan of five shots. Each can pierce a second target with Juicer.',
 freeze:'Freeze foes for 2s every 10s. Keep moving and firing while they stand still.',
 mochi:'Mochi fires at nearby sweets up to once every 2s. Pick this in stage 1 for early help; Mochi joins automatically in stage 2.'
}
function openGuide(){
 if(!s||!['ready','pause','won','lost'].includes(state))return
 const book=get('book'),pages=get('pages')
 const buttons=[...Gear.cards].sort((a,b)=>Gear.unlockStage(a.id)-Gear.unlockStage(b.id)).map(card=>{
  const btn=document.createElement('button')
  btn.className='card '+card.rarity
  const tier=document.createElement('small'),name=document.createElement('strong')
  tier.textContent=card.rarity
  name.textContent=card.name
  const icon=gearIcon(card)
  icon.alt=icon.title=''
  btn.append(tier,icon,name)
  const equipped=s.ids.includes(card.id)||(card.id==='mochi'&&s.pet)
  const spent=s.used.includes(card.id)
  const label=spent?'Spent':equipped?'Equipped':''
  if(label){
   const mark=document.createElement('span')
   mark.className=spent?'equipped spent':'equipped'
   mark.textContent=spent?'\u2212':'\u2713'
   mark.title=label
   mark.setAttribute('aria-label',label)
   btn.append(mark)
  }
  btn.onclick=()=>{
   for(const item of buttons)item.setAttribute('aria-pressed',String(item===btn))
   const heading=document.createElement('strong')
   heading.textContent=card.name+(label?' / '+label:'')
   get('gearDetail').replaceChildren(heading,'Unlocks at stage '+Gear.unlockStage(card.id)+'. '+(gearNotes[card.id]||card.effect))
  }
  return btn
 })
 pages.replaceChildren(...buttons)
 buttons[0].click()
 book.showModal()
 pages.scrollTop=book.scrollTop=0
}
document.getElementById('guide').onclick=openGuide
document.getElementById('closeBook').onclick=()=>get('book').close()
function draft(){
 const modal=get('draft')
 status('draft')
 const buttons=Gear.offer(s.ids,Math.random,stage).map((card,i)=>{
  const btn=cardFace(card,i)
  btn.onclick=()=>{
   if(!modal.open)return
   s.ids.push(card.id)
   if(card.id==='freeze')s.ice=0
   if(card.id==='rush')s.rush=0
   s.picked=true
   refreshKit()
   modal.close()
   status('play')
  }
  return btn
 })
 get('choices').replaceChildren(...buttons)
 modal.oncancel=e=>e.preventDefault()
 modal.onkeydown=e=>{
  e.stopPropagation()
  if(e.code==='Tab')return
  e.preventDefault()
  if(e.repeat||e.altKey||e.ctrlKey||e.metaKey)return
  if(['1','2','3'].includes(e.key))buttons[Number(e.key)-1].click()
 }
 modal.showModal()
 get('choose').focus()
}
function takeHit(){
 const available=id=>s.ids.includes(id)&&!s.used.includes(id)
 s.safe=1.3
 if(available('shield')||s.life===1&&available('revive')){
  const id=available('shield')?'shield':'revive'
  s.used.push(id)
  refreshKit()
  burst(s.x,290,id==='shield'?'Blocked!':'Saved!',gold)
 }else{
  s.damage++
  s.life--;soundEffect('damage');burst(s.x,290,'-1',pink)
 }
}
