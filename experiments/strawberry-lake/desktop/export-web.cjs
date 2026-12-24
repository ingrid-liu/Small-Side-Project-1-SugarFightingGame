'use strict'
const fs=require('node:fs')
const path=require('node:path')
const {createHash}=require('node:crypto')
const {build}=require('../build.cjs')

function exportWeb(directory){
 // Never mix a preview with another release or with the source tree.
 fs.mkdirSync(directory)
 try{
  fs.mkdirSync(path.join(directory,'assets'))
  const html=build((bytes,extension)=>{
   const file='assets/'+createHash('sha256').update(bytes).digest('hex')+'.'+extension
   fs.writeFileSync(path.join(directory,file),bytes)
   return file
  })
  fs.writeFileSync(path.join(directory,'index.html'),html)
 }catch(error){
  fs.rmSync(directory,{recursive:true,force:true})
  throw error
 }
}
if(require.main===module){
 exportWeb(process.argv[2]||'Sugar-Web')
 console.log('Private preview only. Media review required before publishing.')
}
module.exports={exportWeb}
