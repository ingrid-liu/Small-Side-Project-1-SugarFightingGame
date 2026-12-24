const {test}=require('node:test')
const assert=require('node:assert/strict')
const {validate,pack,extract}=require('../../desktop/browser-archive.cjs')
const fs=require('node:fs')
const path=require('node:path')
const files=['Sugar-Journey/README.txt','Sugar-Journey/Sugar-Journey.html','Sugar-Journey/PLAYER.md']

test('browser-only checks never report a successful native launch',()=>{
 const verify=path.resolve(__dirname,'../../desktop/verify.cjs')
 const result=require('node:child_process').spawnSync(process.execPath,[verify,'--browser-only','--launch'],{encoding:'utf8'})
 assert.notEqual(result.status,0)
 assert.match(result.stderr,/Native launch requires/)
})

test('current and earlier browser archive layouts accept Windows and Unix listings',()=>{
 for(const eol of ['\n','\r\n']){
  validate(files.join(eol)+eol)
  validate(['Sugar-Journey/',...files].join(eol))
 }
})

test('archive survives extraction and replacement under non-ASCII paths',t=>{
 const root=fs.mkdtempSync(path.join(require('node:os').tmpdir(),'Sugar # \u2605 '))
 t.after(()=>fs.rmSync(root,{recursive:true,force:true}))
 const install=path.join(root,'Games & Treats')
 fs.mkdirSync(path.join(root,'Sugar-Journey'))
 for(const version of [1,2]){
  for(const [index,file] of files.entries()){
   fs.writeFileSync(path.join(root,file),Buffer.from([version,index,13,10,0,255]))
  }
  const archive=pack(root)
  assert.equal(fs.readFileSync(archive).readUInt32LE(0),0x04034b50,'Expected a ZIP archive')
  extract(archive,install)
  for(const file of files){
   assert.deepEqual(fs.readFileSync(path.join(install,file)),fs.readFileSync(path.join(root,file)))
  }
  fs.unlinkSync(archive)
 }
})

test('archive validation rejects missing, duplicate and noncanonical entries',()=>{
 for(const extra of [files[0],'../README.txt','Sugar-Journey/README.txt.',
  'Sugar-Journey/readme.txt','Sugar-Journey\\README.txt','Sugar-Journey/../other']){
  assert.throws(()=>validate([...files,extra].join('\n')))
 }
 assert.throws(()=>validate(files.slice(1).join('\n')))
})
