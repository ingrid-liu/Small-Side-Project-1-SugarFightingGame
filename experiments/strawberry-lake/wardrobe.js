const Wardrobe=(()=>{
 const names=(typeof module!=='undefined'?require('./locales/en.json'):English).collection
 const items=[
  {stage:4,slot:'boots',name:names.mint,edge:'#176b65',fill:'#56dfb8'},
  {stage:5,slot:'clip',name:names.copper,edge:'#853f26',fill:'#e78c56'},
  {stage:6,slot:'boots',name:names.glacier,edge:'#345799',fill:'#76cbff'},
  {stage:7,slot:'clip',name:names.ruby,edge:'#92203a',fill:'#fa5069'},
  {stage:8,slot:'boots',name:names.lavender,edge:'#643f8e',fill:'#c59bff'},
  {stage:9,slot:'clip',name:names.gold,edge:'#95541c',fill:'#ffce58'},
  {stage:10,slot:'boots',name:names.golden,edge:'#945322',fill:'#ffca42'}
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
