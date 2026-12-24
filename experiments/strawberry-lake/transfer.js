'use strict'
function initTransfer(){
 const panel=get('transfer'),code=get('saveCode'),message=get('saveMessage')
 let pending=null,revision=0
 function describe(data){
  const stage=data.highest
  return (data.completed?'All clear':'Stage '+stage)+' / '+levels[stage]+
   '\nStars: '+Mastery.total(data.completed?finalStage:stage-1,data.mastery)+
   ' / Cards: '+data.entries[stage-1].length+' / Best: '+data.records.reduce((a,b)=>a+b,0)
 }
 function close(){
  revision++
  pending=null
  code.hidden=false
  code.value=''
  panel.hidden=true
  get('saveMenu').hidden=false
 }
 function open(backup){
  close()
  panel.hidden=false
  get('saveMenu').hidden=true
  get('copySave').hidden=!backup
  get('reviewSave').hidden=backup
  get('confirmSave').hidden=true
  code.readOnly=backup
  code.placeholder=backup?'':'Paste a Sugar Journey save code'
  if(backup)code.value=JSON.stringify(snapshot())
  message.textContent=backup?describe(snapshot()):'Current: '+describe(snapshot())
  code.focus()
  code.select()
 }
 get('exportSave').onclick=()=>open(true)
 get('importSave').onclick=()=>open(false)
 get('cancelSave').onclick=()=>{close();get('exportSave').focus()}
 get('mixer').addEventListener('close',close)
 get('copySave').onclick=async()=>{
  const request=revision
  code.select()
  try{
   await navigator.clipboard.writeText(code.value)
   if(request===revision)message.textContent='Save code copied.'
  }catch{
   if(request!==revision)return
   code.focus()
   code.select()
   message.textContent='Code selected. Use Copy from the context menu.'
  }
 }
 get('reviewSave').onclick=()=>{
  try{pending=saves.parseImport(code.value)}catch{
   message.textContent='Invalid or unsupported save code. No changes made.'
   return
  }
  code.readOnly=true
  code.hidden=true
  get('reviewSave').hidden=true
  get('confirmSave').hidden=false
  message.textContent='CURRENT\n'+describe(snapshot())+'\n\nBACKUP\n'+describe(pending)+
   '\n\nReplace progress and restart?'
  get('cancelSave').focus()
 }
 get('confirmSave').onclick=()=>{
  if(!pending)return
  if(!saves.store(pending,true)){
   message.textContent='Save changed or storage unavailable. No changes made. Back up before reloading.'
   return
  }
  location.reload()
 }
}
initTransfer()
