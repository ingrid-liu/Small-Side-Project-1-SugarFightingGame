function hasScarves(){
 return Mastery.total(clearedStages(),mastery)>=15
}
function hasOpal(){
 return completed&&Mastery.total(finalStage,mastery)===finalStage*3
}
function initBackpack(selection){
 const outfit=()=>({...Wardrobe.outfit(selection),prism,scarf})
 const room=get('home')
 const clearedStages=()=>completed?finalStage:highest-1
 let temporary=false
 function tint(node,item){
  node.hidden=!item
  if(!item)return
  node.style.setProperty('--edge',item.edge)
  node.style.setProperty('--fill',item.fill)
 }
 function showOutfit(item){
  const worn=selection[item.slot]===item.stage
  const level=levels[item.stage]
  const text=msg('collection','detail',{item:item.name,status:worn?collection.equipped:level})
  get('note').textContent=item.stage>clearedStages()
   ?msg('collection','unlock',{level,item:item.name}):sessionNote(text)
 }
 function sessionNote(text){
  return temporary?msg('collection','temporary',{text}):text
 }
 function updateOutfit(){
  const outfit=Wardrobe.outfit(selection)
  tint(get('hairpin'),outfit.clip)
  tint(get('feltShoes'),outfit.boots)
  for(const item of Wardrobe.items){
   const button=get('gift'+item.stage)
   const locked=item.stage>clearedStages()
   button.classList.toggle('locked',locked)
   button.setAttribute('aria-pressed',String(selection[item.slot]===item.stage))
   button.title=button.ariaLabel=locked?msg('collection','locked',{item:item.name,level:levels[item.stage]}):item.name
  }
 }
 for(const item of Wardrobe.items){
  const button=document.createElement('button')
  button.id='gift'+item.stage
  const boots=item.slot==='boots'
  const column=(item.stage-(boots?4:5))/2
  button.style.left=(boots?64+column*8:62+column*10)+'%'
  button.style.top=(boots?33+column*.5:63+column*1)+'%'
  const icon=document.createElement('span')
  icon.className=boots?'bootPair':'sewn'
  tint(icon,item)
  button.append(icon)
  button.onfocus=()=>showOutfit(item)
  button.onmouseenter=()=>showOutfit(item)
  button.onclick=()=>{
   if(item.stage<=clearedStages()){
    selection=Wardrobe.toggle(selection,item.stage,clearedStages())
    temporary=!saveProgress()
    updateOutfit()
    poses=playerSprites(s.ids,wearing,outfit())
   }
   showOutfit(item)
  }
  get('garments').append(button)
 }
 function shelfPage(outfits){
  get('shelf').classList.toggle('outfits',outfits)
  get('gifts').setAttribute('aria-pressed',String(!outfits))
  get('closet').setAttribute('aria-pressed',String(outfits))
  get('wear').hidden=outfits||!badge
  get('count').textContent=outfits?max(0,clearedStages()-3)+' / '+Wardrobe.items.length:
   (min(3,clearedStages())+Number(hasScarves())+Number(hasOpal()))+' / '+(3+Number(badge)+Number(completed))
  if(outfits){
   const focus=state==='won'&&stage>=4?stage:max(4,clearedStages())
   showOutfit(Wardrobe.items.find(item=>item.stage===focus))
  }else showToy(state==='won'?min(stage,3):musicBox?3:unlocked?2:1)
 }
 get('gifts').onclick=()=>shelfPage(false)
 get('closet').onclick=()=>shelfPage(true)
 function showToy(n,play=false){
  const owned=[false,unlocked,musicBox,badge][n]
  const name=['',ui.pin,ui.musicBox,ui.badge][n]
  const level=levels[n]
  get('note').textContent=owned?msg('collection','detail',{item:name,status:level}):
   msg('collection','collect',{level,item:name})
  if(n===3&&owned)get('note').textContent=sessionNote(msg('collection','detail',{
   item:prism?collection.opal:wearing?name:collection.felt,status:collection.equipped
  }))
  if(owned&&play&&n<3)soundEffect('coin')
 }
 function dress(){
  const scarves=get('scarves')
  scarves.hidden=!badge
  scarves.classList.toggle('locked',!hasScarves())
  scarves.setAttribute('aria-pressed',String(scarf))
  scarves.title=scarves.ariaLabel=hasScarves()?collection.scarves:collection.scarfGoal
  get('knit').hidden=!scarf
  get('badge').classList.toggle('locked',!badge)
  get('badge').classList.toggle('felt',wearing)
  get('badge').ariaLabel=wearing?collection.felt:ui.badge
  get('chest').hidden=!wearing
  get('chest').classList.toggle('prism',prism)
  const extra=get('opal')
  extra.hidden=!completed
  extra.classList.toggle('locked',!hasOpal())
  extra.classList.toggle('prism',!prism&&hasOpal())
  extra.title=extra.ariaLabel=!hasOpal()?collection.opalGoal:prism?ui.badge:collection.opal
  get('wear').hidden=!badge
  get('wear').textContent=wearing?collection.wearFelt:collection.wearGold
 }
 function openRoom(){
  get('pin').classList.toggle('locked',!unlocked)
  get('carousel').classList.toggle('locked',!musicBox)
  dress()
  updateOutfit()
  shelfPage(state==='won'&&stage>=4&&!s.newOpal&&!s.newScarf)
  if(s.newScarf)showScarves()
  if(s.newOpal)showToy(3)
  get('go').textContent=state==='ready'&&unlocked&&!completed?levels[highest]:get('start').textContent
  room.showModal()
 }
 get('pin').onclick=()=>showToy(1,true)
 get('carousel').onclick=()=>showToy(2,true)
 function equipStar(gold,opal){
  if(badge){
   wearing=gold
   prism=opal
   temporary=!saveProgress()
   dress()
   poses=playerSprites(s.ids,wearing,outfit())
  }
  showToy(3)
 }
 get('wear').onclick=get('badge').onclick=()=>equipStar(!wearing,false)
 get('opal').onclick=()=>{
  if(hasOpal())equipStar(true,!prism)
  else get('note').textContent=collection.opalGoal
 }
 function showScarves(){
  get('note').textContent=!hasScarves()?collection.scarfGoal:sessionNote(scarf?
   msg('collection','detail',{item:collection.scarves,status:collection.equipped}):collection.scarfReady)
 }
 get('scarves').onclick=()=>{
  if(hasScarves()){
   scarf=!scarf
   temporary=!saveProgress()
   dress()
   poses=playerSprites(s.ids,wearing,outfit())
  }
  showScarves()
 }
 get('room').onclick=openRoom
 get('close').onclick=()=>room.close()
 get('go').onclick=()=>{room.close();toggle()}
 return {room,clearedStages,outfit,selectedClothes:()=>({...selection})}
}
