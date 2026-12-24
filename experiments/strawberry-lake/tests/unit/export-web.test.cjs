'use strict'
const test=require('node:test')
const assert=require('node:assert/strict')
const fs=require('node:fs')
const path=require('node:path')
const {createHash}=require('node:crypto')
const {exportWeb}=require('../../desktop/export-web.cjs')
const media=require('../../media.json')

test('web preview references only verified game media and cannot overwrite an existing directory',t=>{
 const root=fs.mkdtempSync(path.join(require('node:os').tmpdir(),'sugar-export-'))
 t.after(()=>fs.rmSync(root,{recursive:true,force:true}))
 const dir=path.join(root,'preview')
 exportWeb(dir)
 assert.throws(()=>exportWeb(dir),{code:'EEXIST'})
 const html=fs.readFileSync(path.join(dir,'index.html'),'utf8')
 const id=html.match(/const buildId='([a-f0-9]{12})'/)?.[1]
 assert.ok(id)
 assert.ok(require('../../build.cjs').build().includes("const buildId='"+id+"'"))
 assert.doesNotMatch(html,/data:(image|audio)\/|(?:AUDIO|ASSET):[\w-]+\./)
 const expected=new Set(media.filter(m=>m.scope==='game').map(m=>m.sha256+path.extname(m.file)))
 const files=fs.readdirSync(path.join(dir,'assets'))
 assert.deepEqual(new Set(files),expected)
 for(const file of files){
  assert.ok(html.includes('assets/'+file))
  const bytes=fs.readFileSync(path.join(dir,'assets',file))
  assert.equal(createHash('sha256').update(bytes).digest('hex'),path.parse(file).name)
 }
})
