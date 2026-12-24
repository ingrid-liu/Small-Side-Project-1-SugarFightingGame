'use strict'
const http=require('node:http')
const fs=require('node:fs/promises')
const path=require('node:path')
const {once}=require('node:events')
const {pipeline}=require('node:stream')

const types=new Map(Object.entries({
 png:'image/png',jpg:'image/jpeg',jpeg:'image/jpeg',webp:'image/webp',gif:'image/gif',
 wav:'audio/wav',flac:'audio/flac',mp3:'audio/mpeg',ogg:'audio/ogg',
 js:'text/javascript; charset=utf-8',css:'text/css; charset=utf-8',
 json:'application/json',woff2:'font/woff2',wasm:'application/wasm'
}))

async function serve(directory){
 const root=path.resolve(directory)
 const server=http.createServer(async(req,res)=>{
  res.setHeader('X-Content-Type-Options','nosniff')
  res.setHeader('Cache-Control','no-store')
  if(req.method!=='GET'&&req.method!=='HEAD'){
   return res.writeHead(405,{Allow:'GET, HEAD'}).end()
  }
  // Match before decoding or normalizing dot segments.
  const [route]=req.url.split('?',1)
  const asset=/^\/assets\/([a-f0-9]{64}\.([a-zA-Z0-9]+))$/.exec(route)
  if(!asset&&route!=='/'&&route!=='/index.html')return res.writeHead(404).end()

  const folder=asset?path.join(root,'assets'):root
  const file=path.join(folder,asset?asset[1]:'index.html')
  let handle
  try{
   if(asset&&!(await fs.lstat(folder)).isDirectory())return res.writeHead(404).end()
   const stat=await fs.lstat(file)
   if(!stat.isFile())return res.writeHead(404).end()
   handle=await fs.open(file,'r')
   const opened=await handle.stat()
   if(opened.dev!==stat.dev||opened.ino!==stat.ino){
    await handle.close()
    return res.writeHead(404).end()
   }
   res.setHeader('Content-Length',opened.size)
   res.setHeader('Content-Type',asset
    ?types.get(asset[2].toLowerCase())||'application/octet-stream'
    :'text/html; charset=utf-8')
   if(asset)res.setHeader('Cache-Control','public, max-age=31536000, immutable')
   if(req.method==='HEAD'){
    await handle.close()
    return res.end()
   }
   pipeline(handle.createReadStream(),res,()=>{})
  }catch{
   await handle?.close().catch(()=>{})
   res.writeHead(404).end()
  }
 })
 server.listen(0,'127.0.0.1')
 await once(server,'listening')
 return {server,url:'http://127.0.0.1:'+server.address().port+'/'}
}

module.exports={serve}
