'use strict'
function saveSystem(gear,wardrobe,count,storage){
 const key='taro.journey'
 const limit=8192
 const validScore=n=>Number.isSafeInteger(n)&&n>=0&&n<=999999999
 const validCard=(id,n)=>gear.cards.some(card=>card.id===id)&&gear.unlockStage(id)<n
 const stages=Array.from({length:count},(_,i)=>i+1)
 const blank=()=>({chain:0,clean:false})
 function parse(text){
  if(typeof text!=='string'||text.length>limit)throw Error('Invalid backup size.')
  const data=JSON.parse(text)
  if(data?.game!=='Sugar Journey'||data.version!==1)throw Error('Unsupported backup.')
  const {highest,completed,records,entries,wearing,outfit}=data
  const cleared=completed?count:highest-1
  if(!stages.includes(highest)||typeof completed!=='boolean'||(completed&&highest!==count)||
    typeof wearing!=='boolean'||(wearing&&highest<4)||
    !Array.isArray(records)||records.length!==count||!records.every(validScore)||
    !Array.isArray(entries)||entries.length!==count||!outfit)throw Error('Invalid progress.')
  const clothes=wardrobe.restore(JSON.stringify(outfit),cleared)
  const mastery=data.mastery===undefined?stages.map(blank):data.mastery
  if(!Array.isArray(mastery)||mastery.length!==count)throw Error('Invalid challenges.')
  if(outfit.boots!==clothes.boots||outfit.clip!==clothes.clip)throw Error('Invalid outfit.')
  for(const n of stages){
   const mark=mastery[n-1]
   if(!mark||![0,2,3,4,5].includes(mark.chain)||typeof mark.clean!=='boolean'||
     (n>cleared&&(mark.chain||mark.clean)))throw Error('Invalid challenge.')
   const ids=entries[n-1]
   if(!Array.isArray(ids)||ids.length>=n||new Set(ids).size!==ids.length||
      ids.some(id=>!validCard(id,n))||(n>highest&&(ids.length||records[n-1])))throw Error('Invalid stage.')
  }
  return {game:'Sugar Journey',version:1,highest,completed,records,entries,wearing,outfit:clothes,
   mastery:mastery.map(({chain,clean})=>({chain,clean}))}
 }
 function parseImport(text){
  const data=parse(text)
  // Check each checkpoint independently: replay can replace an earlier kit.
  // Reserve stage one for Mochi, then fit late unlocks into the latest drafts.
  for(const [index,ids] of data.entries.entries()){
   const stages=ids.filter(id=>id!=='mochi').map(gear.unlockStage).sort((a,b)=>b-a)
   if(stages.some((unlock,i)=>unlock>index-i))throw Error('Not enough drafts.')
  }
  return data
 }
 function legacy(read){
  const yes=name=>read('taro.'+name)==='yes'
  const badge=yes('stage2')&&yes('musicBox')&&['badge','trio','crown'].some(yes)
  const saved=Number(read('taro.highest'))
  const highest=!yes('stage2')?1:!yes('musicBox')?2:!badge?3:
   stages.includes(saved)&&saved>=4?saved:4
  const completed=highest===count&&yes('completed')
  const records=stages.map(n=>{
   const score=Number(read('taro.best.'+n))
   return n<=highest&&validScore(score)?score:0
  })
  const entries=stages.map(n=>{
   if(n===1||n>highest)return []
   let ids
   try{ids=JSON.parse(read('taro.entry.'+n))}catch{return []}
   if(!Array.isArray(ids)||ids.length>=n||new Set(ids).size!==ids.length)return []
   return ids.filter(id=>validCard(id,n))
  })
  const outfit=wardrobe.restore(read('taro.outfit'),completed?count:highest-1)
  return {game:'Sugar Journey',version:1,highest,completed,records,entries,mastery:stages.map(blank),
   wearing:badge&&read('taro.star')!=='felt',outfit}
 }
 let protectedSave=false,previous=null,recovery=null,legacyText=null
 function load(){
  recovery=null
  protectedSave=false
  legacyText=null
  try{
   const store=storage()
   previous=store.getItem(key)
   if(previous===null){
    const original=legacy(name=>store.getItem(name))
    legacyText=JSON.stringify(original)
    return original
   }
   try{
    // The local record can contain two snapshots. Portable codes contain one.
    if(previous.length>2*limit+16)throw Error('Invalid local save size.')
    const {restorePoint,...active}=JSON.parse(previous)
    const data=parse(JSON.stringify(active))
    if(restorePoint){
     try{recovery=parse(JSON.stringify(restorePoint))}catch{
      // A bad recovery point must not hide a valid active campaign.
     }
    }
    return data
   }catch{
    protectedSave=true
    return legacy(name=>store.getItem(name))
   }
  }catch{
   // Never overwrite an unreadable or newer save on the next stage clear.
   protectedSave=true
   return legacy(()=>null)
  }
 }
 function store(data,current=null){
  if(protectedSave)return false
  try{
   const clean=parse(JSON.stringify(data))
   const db=storage()
   if(db.getItem(key)!==previous||
      (legacyText!==null&&JSON.stringify(legacy(name=>db.getItem(name)))!==legacyText)){
    protectedSave=true
    return false
   }
   // Rotate only on confirmed replacement, never on normal checkpoints.
   const backup=current&&!same(clean,current)?parse(JSON.stringify(current)):recovery
   const text=JSON.stringify(backup?{...clean,restorePoint:backup}:clean)
   db.setItem(key,text)
   previous=text
   legacyText=null
   recovery=backup
   protectedSave=false
   return true
  }catch{return false}
 }
 const fresh=()=>legacy(()=>null)
 function same(a,b){
  const normalized=data=>JSON.stringify(parse(JSON.stringify(data)))
  return normalized(a)===normalized(b)
 }
 return {load,store,parse,parseImport,fresh,same,limit,restorePoint:()=>recovery,protected:()=>protectedSave}
}
if(typeof module!=='undefined')module.exports=saveSystem
