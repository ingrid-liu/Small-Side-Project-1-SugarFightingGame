'use strict'
const fs=require('node:fs')
const path=require('node:path')
const {createHash}=require('node:crypto')
const inventory=require('./media.json')

function review(rows=inventory){
 const issues=[]
 for(const row of rows){
  for(const key of ['credit','permission']){
   if(typeof row[key]!=='string'||!row[key].trim())issues.push(row.file+': missing '+key)
  }
 }
 return issues
}

function mediaSource(file,scope,rows=inventory){
 const matches=rows.filter(row=>row.file===file&&row.scope===scope)
 if(matches.length!==1||!/^[-\w]+\.(png|wav|flac)$/.test(file))throw Error('Unregistered or duplicate media: '+file)
 const [row]=matches
 if(!row.role?.trim()||!row.origin?.trim())throw Error('Incomplete provenance: '+file)
 const folder=file.endsWith('.png')?'docs/art/strawberry-lake':'sound'
 const source=row.localAudio?path.join(__dirname,'audio',file):path.join(__dirname,'../..',folder,file)
 const bytes=fs.readFileSync(source)
 if(createHash('sha256').update(bytes).digest('hex')!==row.sha256)throw Error('Media changed; review '+file)
 return {source,bytes}
}

function embed(html,rows=inventory,target='game',emit){
 const used=new Set()
 const result=html.replace(/(ASSET|AUDIO):([-\w]+\.(png|wav|flac))/g,(_,kind,file,extension)=>{
  if((kind==='ASSET')!==(extension==='png'))throw Error('Incorrect media type: '+file)
  used.add(file)
  const type=extension==='png'?'image/png':'audio/'+extension
  const scope=target==='lab'&&rows.some(row=>row.file===file&&row.scope==='lab')?'lab':'game'
  const {bytes}=mediaSource(file,scope,rows)
  if(emit)return emit(bytes,extension)
  return 'data:'+type+';base64,'+bytes.toString('base64')
 })
 for(const row of rows){
  if((row.scope==='game'||target==='lab'&&row.scope==='lab')&&!used.has(row.file))throw Error('Unused media: '+row.file)
 }
 return result
}

if(require.main===module){
 for(const row of inventory)mediaSource(row.file,row.scope)
 const issues=review()
 console.log(inventory.length+' source files verified.')
 if(issues.length){
  console.error('Media review incomplete. Private preview only.')
  console.error(issues.join('\n'))
  process.exitCode=1
 }
}
module.exports={embed,mediaSource,review}
