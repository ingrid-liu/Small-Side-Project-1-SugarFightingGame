'use strict'
const icons={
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
 poses=classicTaro(s.ids,wearing)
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
  s.life--;tone(125,.28);burst(s.x,290,'-1',pink)
 }
}
