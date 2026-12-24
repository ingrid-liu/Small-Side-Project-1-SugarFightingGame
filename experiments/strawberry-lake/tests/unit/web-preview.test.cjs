const test=require('node:test')
const assert=require('node:assert/strict')
const {serveGame}=require('../../desktop/web-preview.cjs')
const fs=require('node:fs')

test('web check exposes one compressed document and no neighboring files',async t=>{
 const web=await serveGame(__filename)
 t.after(()=>web.close())
 assert.equal(new URL(web.url).hostname,'127.0.0.1')
 const response=await fetch(web.url)
 assert.equal(response.status,200)
 assert.equal(response.headers.get('content-encoding'),'gzip')
 assert.match(response.headers.get('content-type'),/text\/html/)
 assert.equal(await response.text(),fs.readFileSync(__filename,'utf8'))
 for(const url of ['../','/','README.txt','PLAYER.md']){
  assert.equal((await fetch(new URL(url,web.url))).status,404)
 }
 assert.equal((await fetch(web.url,{method:'POST'})).status,404)
})
