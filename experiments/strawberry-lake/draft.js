'use strict'
const icons={
 mint:['  ggggg',' gggwggg','ggggwgggg','ggwwwwwgg','ggggwgggg',' gggwggg','  ggggg'],
 stitch:['    w','   pwp','   pwp','ppwwwwwpp',' pwwwwwp','  pwwwp','  wwpww',' pw   wp'],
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
 frozenDrawn=false
 for(const id of s.ids){
  if(s.applied.has(id))continue
  if(id==='battery')charge(100)
  if(id==='heart')s.life++
  s.applied.add(id)
 }
 poses=playerSprites(s.ids,wearing,outfit())
 if(!s.pet&&(stage>1||s.ids.includes('mochi')))s.pet=Mochi.create(s.x)
 const visible=s.pet&&!s.ids.includes('mochi')?[...s.ids,'mochi']:s.ids
 get('kit').replaceChildren(...visible.map(id=>{
  const icon=gearIcon(Gear.cards.find(c=>c.id===id))
  if(s.used.includes(id)){icon.style.opacity=.45;icon.alt=icon.title=msg('collection','spentItem',{item:icon.title})}
  return icon
 }))
}
function cardFace(card,i){
  const btn=document.createElement('button')
  btn.className='card '+card.rarity
  const tier=document.createElement('small'),name=document.createElement('strong'),effect=document.createElement('span')
  tier.textContent=(i+1)+' / '+collection[card.rarity]
  name.textContent=card.name
  effect.textContent=card.effect
 const icon=gearIcon(card)
 icon.alt=icon.title=''
 btn.setAttribute('aria-keyshortcuts',String(i+1))
 btn.append(tier,icon,name,effect)
  return btn
}
function enemyPages(selected){
 const entries=[
  ['basic',1,{kind:2}],['double',3,{type:'double',hp:2}],
  ['chocolate',3,{type:'chocolate'}],['gummy',4,{role:'gummy',kind:0}],
  ['triple',5,{type:'triple',hp:3}],
  ['guard',5,{role:'guard',type:'chocolate'}],
  ['iced',6,{kind:0,iced:true}],['bounce',6,{role:'bounce',kind:0}],
  ['spitter',8,{role:'spitter',kind:1,cast:1}],['cannon',9,{role:'cannon'}]
 ]
 const active=state==='pause'?s.sweets.filter(m=>!m.dead):[]
 const index=selected?entries.findIndex(([id])=>id===selected):entries.findLastIndex(([id])=>active.some(m=>
  m.role===id||m.type===id||(id==='iced'&&m.iced)||(id==='cannon'&&m.role==='bolt')||
  (id==='spitter'&&m.role==='drop')))
 const buttons=entries.map(([id,level,sample])=>{
  const enemy=English.enemies[id]
  const btn=document.createElement('button')
  btn.className='card'
  const tier=document.createElement('small'),name=document.createElement('strong')
  tier.textContent=msg('transfer','stage',{number:level})
  name.textContent=enemy.name
  const ctx=surface(88,88)
  ctx.imageSmoothingEnabled=false
  ctx.canvas.setAttribute('aria-hidden','true')
  drawSweet(ctx,{x:44,y:44,...sample},level)
  btn.append(tier,ctx.canvas,name)
  btn.onclick=()=>{
   for(const item of buttons)item.setAttribute('aria-pressed',String(item===btn))
   const heading=document.createElement('strong')
   heading.textContent=enemy.name
   get('gearDetail').replaceChildren(heading,enemy.note)
   if(['ready','pause'].includes(state)&&['bounce','spitter','cannon'].includes(id)){
    const drill=document.createElement('button')
    drill.id='tryEnemy'
    drill.textContent=ui.practice
    drill.onclick=()=>{
     get('book').close()
     Practice.drill(id,level)
    }
    get('gearDetail').prepend(drill)
   }
  }
  return btn
 })
 return {buttons,index:Math.max(0,index)}
}
function openGuide(selected=null){
 if(!s||!['ready','pause','won','lost','recap'].includes(state))return
 const book=get('book'),pages=get('pages')
 const buttons=[...Gear.cards].sort((a,b)=>Gear.unlockStage(a.id)-Gear.unlockStage(b.id)).map(card=>{
  const btn=document.createElement('button')
  btn.className='card '+card.rarity
  const tier=document.createElement('small'),name=document.createElement('strong')
  tier.textContent=collection[card.rarity]
  name.textContent=card.name
  const icon=gearIcon(card)
  icon.alt=icon.title=''
  btn.append(tier,icon,name)
  const equipped=s.ids.includes(card.id)||(card.id==='mochi'&&s.pet)
  const spent=s.used.includes(card.id)
  const label=spent?collection.spent:equipped?collection.equipped:''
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
   get('gearDetail').replaceChildren(heading,msg('collection','unlockGear',{stage:Gear.unlockStage(card.id),note:card.note}))
  }
  return btn
 })
 function show(enemies){
  const list=enemies?enemyPages(selected):{buttons,index:0}
  get('guideGear').setAttribute('aria-pressed',String(!enemies))
  get('guideEnemies').setAttribute('aria-pressed',String(enemies))
  pages.setAttribute('aria-label',enemies?ui.enemies:ui.gear)
  pages.replaceChildren(...list.buttons)
  pages.scrollTop=0
  const chosen=list.buttons[list.index]
  chosen.click()
  if(list.index)chosen.scrollIntoView({block:'nearest'})
 }
 get('guideGear').onclick=()=>show(false)
 get('guideEnemies').onclick=()=>show(true)
 book.showModal()
 pages.scrollTop=book.scrollTop=0
 show(!!selected)
 if(selected)get('tryEnemy').focus()
}
document.getElementById('guide').onclick=()=>openGuide()
document.getElementById('closeBook').onclick=()=>get('book').close()
function draft(offer,heading,onPick,onExit){
 const modal=get('draft')
 status('draft')
 get('choose').textContent=heading||ui.pick
 const exit=get('exitDraft')
 exit.hidden=!s.rushRun&&!onExit
 exit.textContent=onExit?ui.exit:English.rush.exit
 exit.onclick=()=>{
  if(exit.hidden||!modal.open)return
  modal.close()
  if(onExit)onExit()
  else BossRush.exit()
 }
 const buttons=(offer||Gear.offer(s.ids,Math.random,stage)).map((card,i)=>{
  const btn=cardFace(card,i)
  btn.onclick=()=>{
   if(!modal.open)return
   if(onPick){
    modal.close()
    return onPick(card.id)
   }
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
  // Focus may still be on the heading for a frame after a keyboard pick.
  if(!modal.open)return
  e.stopPropagation()
  if(e.code==='Tab')return
  if(e.target===exit&&e.code==='Enter'&&!e.repeat)return
  e.preventDefault()
  if(e.repeat||e.isComposing||e.keyCode===229||e.altKey||e.ctrlKey||e.metaKey||e.shiftKey)return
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
  if(id==='revive')s.life=2
  refreshKit()
  burst(s.x,290,id==='shield'?hud.blocked:hud.saved,gold)
 }else{
  s.damage++
  s.life--;soundEffect('damage');burst(s.x,290,'-1',pink)
 }
}
