'use strict'
const {execFileSync:run}=require('node:child_process')
const path=require('node:path')
const fs=require('node:fs')
const assert=require('node:assert/strict')
const tmp=fs.mkdtempSync(path.join(require('node:os').tmpdir(),'sugar-verify-'))
const output=path.resolve(process.argv[2]||'dist')
function unpack(name){
 const zip=path.join(output,'Sugar-Journey-'+name+'.zip')
 const dest=path.join(tmp,name)
 const list=run('unzip',['-Z1',zip],{encoding:'utf8'}).trim().split('\n')
 for(const file of list){
  assert.ok(file.startsWith('Sugar-Journey/')&&!file.includes('..')&&!file.includes('\\'))
  assert.doesNotMatch(file,/__MACOSX|\.DS_Store/)
 }
 run('unzip',['-q',zip,'-d',dest])
 return path.join(dest,'Sugar-Journey')
}
try{
 const folder=unpack('Browser')
 assert.deepEqual(fs.readdirSync(folder).sort(),['PLAYER.md','README.txt','Sugar-Journey.html'])
 const guide=fs.readFileSync(path.join(__dirname,'../PLAYER.md'))
 assert.deepEqual(fs.readFileSync(path.join(folder,'PLAYER.md')),guide)
 const game='Sugar-Journey.html'
 const expected=path.join(tmp,game)
 run(process.execPath,[path.join(__dirname,'../build.cjs'),expected])
 const html=fs.readFileSync(expected)
 assert.ok(fs.readFileSync(path.join(folder,game)).equals(html))
 console.log('Browser archive matches current game sources.')
 if(process.platform==='darwin'&&!process.argv.includes('--browser-only')){
  const mac=unpack('Mac-arm64')
  assert.deepEqual(fs.readFileSync(path.join(mac,'PLAYER.md')),guide)
  const app=path.join(mac,'Sugar Journey.app')
  const contents=path.join(app,'Contents')
  const executable=path.join(contents,'MacOS','SugarJourney')
  fs.accessSync(executable,fs.constants.X_OK)
  run('codesign',['--verify','--strict',app])
  run('plutil',['-lint',path.join(contents,'Info.plist')])
  assert.ok(fs.readFileSync(path.join(contents,'Resources',game)).equals(html))
  console.log('Mac signature, bundle and embedded game passed.')
  if(process.argv.includes('--launch')){
   const log=run(executable,['--smoke-test'],{encoding:'utf8',timeout:30000})
   assert.match(log,/WebKit: .* passed\./)
   console.log(log.trim())
  }else console.log('Launch not tested. Run with --launch from a Mac desktop session.')
 }
}finally{
 fs.rmSync(tmp,{recursive:true,force:true})
}
