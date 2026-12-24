function initBackpack(){
 const room=get('home')
 const clearedStages=()=>completed?finalStage:highest-1
 let savedOutfit=null
 try{savedOutfit=localStorage.getItem('taro.outfit')}catch{}
 let selection=Wardrobe.restore(savedOutfit,clearedStages())
 let temporary=false
 function tint(node,item){
  node.hidden=!item
  if(!item)return
  node.style.setProperty('--edge',item.edge)
  node.style.setProperty('--fill',item.fill)
 }
 function showOutfit(item){
  const worn=selection[item.slot]===item.stage
  get('note').textContent=item.stage>clearedStages()
   ?'Clear '+levels[item.stage]+' to unlock '+item.name+'.'
   :item.name+'  /  '+(worn?'Equipped':levels[item.stage])+(temporary?' (session only)':'')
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
   button.title=button.ariaLabel=item.name+(locked?' - Clear '+levels[item.stage]:'')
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
    try{
     localStorage.setItem('taro.outfit',JSON.stringify(selection))
     temporary=false
    }catch{temporary=true}
    updateOutfit()
    poses=classicTaro(s.ids,wearing,Wardrobe.outfit(selection))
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
  get('count').textContent=outfits?max(0,clearedStages()-3)+' / '+Wardrobe.items.length:min(3,clearedStages())+' / 3'
  if(outfits){
   const focus=state==='won'&&stage>=4?stage:max(4,clearedStages())
   showOutfit(Wardrobe.items.find(item=>item.stage===focus))
  }else showToy(state==='won'?min(stage,3):musicBox?3:unlocked?2:1)
 }
 get('gifts').onclick=()=>shelfPage(false)
 get('closet').onclick=()=>shelfPage(true)
 function showToy(n,play=false){
  const owned=[false,unlocked,musicBox,badge][n]
  const name=['','Strawberry Pin','Candy Music Box','Starlight Badge'][n]
  const level=levels[n]
  get('note').textContent=owned?name+'  /  '+level:'Clear '+level+' to collect the '+name+'.'
  if(n===3&&owned)get('note').textContent=(wearing?name:'Felt Star')+'  /  Equipped'
  if(owned&&play&&n<3)soundEffect('coin')
 }
 function dress(){
  get('badge').classList.toggle('locked',!badge)
  get('badge').classList.toggle('felt',wearing)
  get('badge').ariaLabel=wearing?'Felt Star':'Starlight Badge'
  get('chest').hidden=!wearing
  get('wear').hidden=!badge
  get('wear').textContent=wearing?'Wear felt star':'Wear gold star'
 }
 function openRoom(){
  get('pin').classList.toggle('locked',!unlocked)
  get('carousel').classList.toggle('locked',!musicBox)
  dress()
  updateOutfit()
  shelfPage(state==='won'&&stage>=4)
  get('go').textContent=state==='ready'&&unlocked?levels[highest]:get('start').textContent
  room.showModal()
 }
 get('pin').onclick=()=>showToy(1,true)
 get('carousel').onclick=()=>showToy(2,true)
 get('wear').onclick=get('badge').onclick=()=>{
  if(badge){
   wearing=!wearing
   try{localStorage.setItem('taro.star',wearing?'gold':'felt')}catch{}
   dress()
   poses=classicTaro(s.ids,wearing,Wardrobe.outfit(selection))
  }
  showToy(3)
 }
 get('room').onclick=openRoom
 get('close').onclick=()=>room.close()
 get('go').onclick=()=>{room.close();toggle()}
 return {room,clearedStages,outfit:()=>Wardrobe.outfit(selection)}
}
