const Wardrobe=(()=>{
 const items=[
  {stage:4,slot:'boots',name:'Mint Boots',edge:'#176b65',fill:'#56dfb8'},
  {stage:5,slot:'clip',name:'Copper Button',edge:'#853f26',fill:'#e78c56'},
  {stage:6,slot:'boots',name:'Glacier Boots',edge:'#345799',fill:'#76cbff'},
  {stage:7,slot:'clip',name:'Ruby Button',edge:'#92203a',fill:'#fa5069'},
  {stage:8,slot:'boots',name:'Lavender Boots',edge:'#643f8e',fill:'#c59bff'},
  {stage:9,slot:'clip',name:'Gold Button',edge:'#95541c',fill:'#ffce58'},
  {stage:10,slot:'boots',name:'Golden Boots',edge:'#945322',fill:'#ffca42'}
 ]
 function restore(raw,cleared){
  const selection={boots:0,clip:0}
  let saved
  try{saved=JSON.parse(raw)}catch{return selection}
  for(const {stage,slot} of items){
   if(stage<=cleared&&saved?.[slot]===stage)selection[slot]=stage
  }
  return selection
 }
 function toggle(selection,stage,cleared){
  const item=items.find(i=>i.stage===stage)
  if(!item||stage>cleared)return selection
  return {...selection,[item.slot]:selection[item.slot]===stage?0:stage}
 }
 function outfit(selection){
  const equipped=slot=>items.find(i=>i.slot===slot&&selection[slot]===i.stage)||null
  return {boots:equipped('boots'),clip:equipped('clip')}
 }
 return {items,restore,toggle,outfit}
})()
if(typeof module!=='undefined')module.exports=Wardrobe
