'use strict'
const http=require('node:http')
const fs=require('node:fs')
const {once}=require('node:events')
const {pipeline}=require('node:stream')
const {createGzip}=require('node:zlib')

// Exercise a subdirectory deployment without exposing any other local files.
async function serveGame(html){
 const route='/games/sugar-journey/'
 const server=http.createServer((req,res)=>{
  if(req.url==='/favicon.ico')return res.writeHead(204).end()
  if(req.url!==route||req.method!=='GET')return res.writeHead(404).end()
  const gzip=/\bgzip\b/.test(req.headers['accept-encoding']||'')
  res.writeHead(200,{
   'Content-Type':'text/html; charset=utf-8',
   'Cache-Control':'no-store',
   'X-Content-Type-Options':'nosniff',
   'Content-Security-Policy':"default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data:; media-src data:; connect-src 'none'",
   ...(gzip?{'Content-Encoding':'gzip'}:{})
  })
  const streams=[fs.createReadStream(html)]
  if(gzip)streams.push(createGzip({level:1}))
  pipeline(...streams,res,error=>{if(error)res.destroy()})
 })
 server.listen(0,'127.0.0.1')
 await once(server,'listening')
 return {
  url:'http://127.0.0.1:'+server.address().port+route,
  close(){
   server.close()
   server.closeAllConnections()
  }
 }
}
module.exports={serveGame}
