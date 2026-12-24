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
   if(!mark||!Number.isInteger(mark.chain)||mark.chain<0||mark.chain===1||mark.chain>16||typeof mark.clean!=='boolean'||
     (n>cleared&&(mark.chain||mark.clean)))throw Error('Invalid challenge.')
   const ids=entries[n-1]
   if(!Array.isArray(ids)||ids.length>=n||new Set(ids).size!==ids.length||
      ids.some(id=>!validCard(id,n))||(n>highest&&(ids.length||records[n-1])))throw Error('Invalid stage.')
  }
  if(data.scarf!==undefined){
   const stars=typeof module==='undefined'?Mastery:require('./mastery.js')
   if(typeof data.scarf!=='boolean'||data.scarf&&stars.total(cleared,mastery)<15)throw Error('Invalid scarves.')
  }
  if(data.prism!==undefined&&(typeof data.prism!=='boolean'||data.prism&&
    (!wearing||!completed||mastery.some(m=>!m.clean||m.chain<3))))throw Error('Invalid mastery badge.')
  let evil
  if(data.evil!==undefined){
   const {kit,record}=data.evil??{}
   if(!completed||!Array.isArray(kit)||kit.length>10||new Set(kit).size!==kit.length||
      kit.some(id=>!validCard(id,11))||!record||!validScore(record.score)||
      typeof record.cleared!=='boolean'||typeof record.clean!=='boolean'||
      !Number.isInteger(record.chain)||record.chain<0||record.chain===1||record.chain>16||
      (!record.cleared&&(record.clean||record.score||record.chain)))throw Error('Invalid hell stage.')
   const {score,chain,clean,cleared}=record
   evil={kit,record:{score,chain,clean,cleared}}
  }
  return {game:'Sugar Journey',version:1,highest,completed,records,entries,wearing,outfit:clothes,
   ...(evil?{evil}:{}),
   ...(data.prism?{prism:true}:{}),
   ...(data.scarf?{scarf:true}:{}),
   mastery:mastery.map(({chain,clean})=>({chain,clean}))}
 }
 function fits(ids,index){
  const slots=ids.filter(id=>id!=='mochi').map(gear.unlockStage).sort((a,b)=>b-a)
  return slots.every((unlock,i)=>unlock<=index-i)
 }
 function parseImport(text){
  const data=parse(text)
  if(!data.entries.every(fits)||data.evil&&!fits(data.evil.kit,10))throw Error('Not enough drafts.')
  return data
 }
 function portable(snapshot){
  const data=parse(JSON.stringify(snapshot)),omitted=[]
  // Legacy kits can contain two choices from the same draft. Keep the
  // earliest listed choice when they cannot both fit in the available slots.
  data.entries=data.entries.map((ids,index)=>{
   const kit=[]
   for(const id of ids){
    if(fits([...kit,id],index))kit.push(id)
    else omitted.push({stage:index+1,id})
   }
   return kit
  })
  if(data.evil){
   const kit=[]
   for(const id of data.evil.kit){
    if(fits([...kit,id],10))kit.push(id)
    else omitted.push({stage:11,id})
   }
   data.evil.kit=kit
  }
  const text=JSON.stringify(data)
  return {text,data:parseImport(text),omitted}
 }
 function legacyValues(db){
  const keys=['stage2','musicBox','badge','trio','crown','highest','completed','star','outfit',
   ...stages.flatMap(n=>['entry.'+n,'best.'+n])]
  return Object.fromEntries(keys.map(k=>['taro.'+k,db.getItem('taro.'+k)]))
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
    const values=legacyValues(store)
    legacyText=JSON.stringify(values)
    return legacy(name=>values[name])
   }
   try{
    // The local record can contain two snapshots. Portable codes contain one.
    if(previous.length>2*limit+16)throw Error('Invalid local save size.')
    const {restorePoint,...active}=JSON.parse(previous)
    if(active.game==='Sugar Journey'&&active.version===1&&restorePoint){
     try{recovery=parse(JSON.stringify(restorePoint))}catch{
      // A bad recovery point must not hide a valid active campaign.
     }
    }
    return parse(JSON.stringify(active))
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
      (legacyText!==null&&JSON.stringify(legacyValues(db))!==legacyText)){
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
 return {load,store,parse,parseImport,portable,fresh,same,limit,restorePoint:()=>recovery,protected:()=>protectedSave}
}
if(typeof module!=='undefined')module.exports=saveSystem
