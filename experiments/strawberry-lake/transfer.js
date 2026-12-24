'use strict'
function initTransfer(){
 const panel=get('transfer'),code=get('saveCode'),message=get('saveMessage')
 const notice=get('replaceNotice'),allow=get('replacePrevious'),confirm=get('confirmSave')
 let pending=null,revision=0,origin
 const exportNotice=get('exportNotice')
 get('previousSave').hidden=!saves.restorePoint()||saves.protected()
 get('backupPrevious').hidden=!saves.restorePoint()
 function describe(data){
  const stage=data.highest
  return msg('transfer','summary',{
   progress:data.completed?English.transfer.complete:msg('transfer','stage',{number:stage}),
   title:levels[stage],stars:Mastery.total(data.completed?finalStage:stage-1,data.mastery),
   cards:data.entries[stage-1].length,score:data.records.reduce((a,b)=>a+b,0)
  })
 }
 function close(){
  revision++
  pending=null
  exportNotice.hidden=true
  exportNotice.textContent=''
  notice.hidden=true
  allow.checked=false
  confirm.disabled=false
  confirm.textContent=ui.replace
  code.hidden=false
  code.value=''
  panel.hidden=true
  get('saveMenu').hidden=false
 }
 function open(backup,previous=false){
  close()
  origin=get(previous?'backupPrevious':backup?'exportSave':'importSave')
  panel.hidden=false
  get('saveMenu').hidden=true
  get('copySave').hidden=!backup
  get('reviewSave').hidden=backup
  get('confirmSave').hidden=true
  code.readOnly=backup
  code.placeholder=backup?'':English.transfer.paste
  if(backup){
   try{
    const {text,data,omitted}=saves.portable(previous?saves.restorePoint():snapshot())
    code.value=text
    message.textContent=(previous?English.transfer.previous+'\n':'')+describe(data)
    if(omitted.length){
     const cards=omitted.map(({stage,id})=>msg('transfer','excludedCard',{number:stage,name:English.gear[id].name}))
     exportNotice.textContent=msg('transfer','omitted',{cards:cards.join('\n')})
     exportNotice.hidden=false
    }
   }catch{
    code.hidden=true
    get('copySave').hidden=true
    message.textContent=English.transfer.unavailable
    get('cancelSave').focus()
    return
   }
  }else message.textContent=msg('transfer','current',{summary:describe(snapshot())})
  code.focus()
  code.select()
 }
 get('exportSave').onclick=()=>open(true)
 get('backupPrevious').onclick=()=>open(true,true)
 get('importSave').onclick=()=>open(false)
 get('newJourney').onclick=()=>{
  if(!completed||get('newJourney').hidden)return
  close()
  origin=get('newJourney')
  panel.hidden=false
  get('saveMenu').hidden=true
  get('copySave').hidden=true
  review(saves.fresh(),'fresh')
 }
 get('previousSave').onclick=()=>{
  close()
  origin=get('previousSave')
  panel.hidden=false
  get('saveMenu').hidden=true
  get('copySave').hidden=true
  review(saves.restorePoint(),'compare')
 }
 get('cancelSave').onclick=()=>{close();origin.focus()}
 get('mixer').addEventListener('close',close)
 get('copySave').onclick=async()=>{
  const request=revision
  code.select()
  try{
   await navigator.clipboard.writeText(code.value)
   if(request===revision)message.textContent=English.transfer.copied
  }catch{
   if(request!==revision)return
   code.focus()
   code.select()
   message.textContent=English.transfer.manual
  }
 }
 get('reviewSave').onclick=()=>{
  try{
   const data=saves.parseImport(code.value)
   if(saves.restorePoint()&&saves.same(data,snapshot())){
    message.textContent=English.transfer.identical
    return
   }
   review(data,'confirm')
  }catch{
   message.textContent=English.transfer.invalid
  }
 }
 function review(data,key){
  pending=data
  code.readOnly=true
  code.hidden=true
  get('reviewSave').hidden=true
  get('confirmSave').hidden=false
  const current=describe(snapshot())
  if(key==='fresh'){
   message.textContent=msg('transfer',key,{current})
   confirm.textContent=English.transfer.restart
  }else message.textContent=msg('transfer',key,{current,backup:describe(pending)})
  const previous=saves.restorePoint()
  if(previous&&key!=='compare'){
   message.textContent+='\n\n'+msg('transfer','replacing',{backup:describe(previous)})
   notice.hidden=false
   confirm.disabled=true
  }
  get('cancelSave').focus()
 }
 allow.onchange=()=>{confirm.disabled=!allow.checked}
 get('confirmSave').onclick=()=>{
  if(!pending||(!notice.hidden&&!allow.checked))return
  if(!saves.store(pending,snapshot())){
   message.textContent=English.transfer.failed
   return
  }
  location.reload()
 }
}
initTransfer()
