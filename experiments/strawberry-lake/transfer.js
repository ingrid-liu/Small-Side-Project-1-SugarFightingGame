'use strict'
function initTransfer(){
 const panel=get('transfer'),code=get('saveCode'),message=get('saveMessage')
 let pending=null,revision=0,origin
 get('previousSave').hidden=!saves.restorePoint()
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
  code.hidden=false
  code.value=''
  panel.hidden=true
  get('saveMenu').hidden=false
 }
 function open(backup){
  close()
  origin=get(backup?'exportSave':'importSave')
  panel.hidden=false
  get('saveMenu').hidden=true
  get('copySave').hidden=!backup
  get('reviewSave').hidden=backup
  get('confirmSave').hidden=true
  code.readOnly=backup
  code.placeholder=backup?'':English.transfer.paste
  if(backup)code.value=JSON.stringify(snapshot())
  const summary=describe(snapshot())
  message.textContent=backup?summary:msg('transfer','current',{summary})
  code.focus()
  code.select()
 }
 get('exportSave').onclick=()=>open(true)
 get('importSave').onclick=()=>open(false)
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
  try{review(saves.parseImport(code.value),'confirm')}catch{
   message.textContent=English.transfer.invalid
  }
 }
 function review(data,key){
  pending=data
  code.readOnly=true
  code.hidden=true
  get('reviewSave').hidden=true
  get('confirmSave').hidden=false
  message.textContent=msg('transfer',key,{current:describe(snapshot()),backup:describe(pending)})
  get('cancelSave').focus()
 }
 get('confirmSave').onclick=()=>{
  if(!pending)return
  if(!saves.store(pending,snapshot())){
   message.textContent=English.transfer.failed
   return
  }
  location.reload()
 }
}
initTransfer()
