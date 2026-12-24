'use strict'
const test=require('node:test')
const assert=require('node:assert/strict')
const http=require('node:http')
const fs=require('node:fs/promises')
const path=require('node:path')
const {serve}=require('../../desktop/static.cjs')

const hash='0123456789abcdef'.repeat(4)

async function fixture(t){
 const temp=await fs.mkdtemp(path.join(__dirname,'static-'))
 const root=path.join(temp,'site')
 const assets=path.join(root,'assets')
 let server
 t.after(async()=>{
  if(server)await new Promise(resolve=>server.close(resolve))
  await fs.rm(temp,{recursive:true,force:true})
 })
 await fs.mkdir(assets,{recursive:true})
 await fs.writeFile(path.join(root,'index.html'),'Lake')
 const site=await serve(root)
 server=site.server
 assert.ok(server instanceof http.Server)
 assert.equal(server.address().address,'127.0.0.1')
 assert.equal(site.url,'http://127.0.0.1:'+server.address().port+'/')

 // Send the exact request target, including unnormalized traversal attempts.
 function request(route,method='GET'){
  return new Promise((resolve,reject)=>{
   http.request(site.url,{path:route,method,agent:false},res=>{
    const chunks=[]
    res.on('data',chunk=>chunks.push(chunk))
    res.on('error',reject)
    res.on('end',()=>resolve({status:res.statusCode,headers:res.headers,body:Buffer.concat(chunks)}))
   }).on('error',reject).end()
  })
 }
 return {temp,root,assets,request}
}

test('loopback index is never cached and HEAD omits the body',async t=>{
 const {request}=await fixture(t)
 for(const route of ['/','/index.html']){
  const {status,headers,body}=await request(route)
  assert.equal(status,200)
  assert.equal(headers['content-type'],'text/html; charset=utf-8')
  assert.equal(headers['cache-control'],'no-store')
  assert.equal(headers['x-content-type-options'],'nosniff')
  assert.equal(body.toString(),'Lake')
 }
 const head=await request('/','HEAD')
 assert.equal(head.status,200)
 assert.equal(head.headers['content-length'],'4')
 assert.equal(head.body.length,0)
 assert.equal((await request('/','POST')).status,405)
})

test('hashed assets preserve bytes and cache for one year',async t=>{
 const {assets,request}=await fixture(t)
 const bytes=Buffer.from([255,0,1])
 for(const [ext,type] of Object.entries({png:'image/png',wav:'audio/wav',flac:'audio/flac',X9:'application/octet-stream'})){
  const name=hash+'.'+ext
  await fs.writeFile(path.join(assets,name),bytes)
  const {status,headers,body}=await request('/assets/'+name)
  assert.equal(status,200)
  assert.equal(headers['content-type'],type)
  assert.equal(headers['cache-control'],'public, max-age=31536000, immutable')
  assert.deepEqual(body,bytes)
 }
})

test('only exact routes to existing regular files are served',async t=>{
 const {root,assets,request}=await fixture(t)
 await fs.writeFile(path.join(root,'private.txt'),'private')
 for(const name of [hash.toUpperCase()+'.png',hash.slice(1)+'.png',hash+'0.png',hash+'.a-b',hash+'.png.js']){
  await fs.writeFile(path.join(assets,name),'private')
  assert.equal((await request('/assets/'+name)).status,404)
 }
 await fs.mkdir(path.join(assets,hash+'.flac'))
 for(const route of ['/private.txt','/assets/../index.html','/assets/%2e%2e/index.html',
  '/%69ndex.html','//index.html','/assets/','/assets/'+hash+'.flac','/assets/'+hash+'.wav']){
  assert.equal((await request(route)).status,404,route)
 }
})

test('rejects symlinks at the file and assets directory boundaries',async t=>{
 const {temp,assets,request}=await fixture(t)
 const name=hash+'.png'
 await fs.writeFile(path.join(temp,name),'private')
 if(process.platform!=='win32'){
  await fs.symlink(path.join(temp,name),path.join(assets,name))
  assert.equal((await request('/assets/'+name)).status,404)
 }
 await fs.rm(assets,{recursive:true})
 await fs.symlink(temp,assets,'junction')
 assert.equal((await request('/assets/'+name)).status,404)
})
