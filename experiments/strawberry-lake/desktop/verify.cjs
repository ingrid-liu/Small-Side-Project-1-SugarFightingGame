'use strict'
const {execFileSync:run}=require('node:child_process')
const path=require('node:path')
const fs=require('node:fs')
const assert=require('node:assert/strict')
const browser=require('./browser-archive.cjs')
if(process.argv.includes('--launch')){
 assert.ok(process.platform==='darwin'&&process.arch==='arm64'&&!process.argv.includes('--browser-only'),
  'Native launch requires an Apple silicon Mac and cannot use --browser-only.')
}
const tmp=fs.mkdtempSync(path.join(require('node:os').tmpdir(),'sugar-verify-'))
const output=path.resolve(process.argv.slice(2).find(arg=>!arg.startsWith('--'))||'dist')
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
 const folder=browser.extract(path.join(output,browser.name),path.join(tmp,'Browser'))
 assert.deepEqual(fs.readFileSync(path.join(folder,'README.txt')),fs.readFileSync(path.join(__dirname,'README.txt')))
 const guide=fs.readFileSync(path.join(__dirname,'../PLAYER.md'))
 assert.deepEqual(fs.readFileSync(path.join(folder,'PLAYER.md')),guide)
 const game='Sugar-Journey.html'
 const expected=path.join(tmp,game)
 run(process.execPath,[path.join(__dirname,'../build.cjs'),expected])
 const html=fs.readFileSync(expected)
 assert.ok(fs.readFileSync(path.join(folder,game)).equals(html))
 console.log('Browser archive matches current game sources.')
 if(process.argv.includes('--web')){
  run(process.execPath,[path.join(__dirname,'playtest.cjs'),path.join(output,browser.name),'--web'],{stdio:'inherit',timeout:120000})
 }
 if(process.argv.includes('--play')){
  run(process.execPath,[path.join(__dirname,'playtest.cjs'),path.join(output,browser.name)],{stdio:'inherit',timeout:120000})
 }
 if(process.platform==='darwin'&&!process.argv.includes('--browser-only')){
  const mac=unpack('Mac-arm64')
  assert.deepEqual(fs.readFileSync(path.join(mac,'README.txt')),fs.readFileSync(path.join(__dirname,'README.txt')))
  assert.deepEqual(fs.readFileSync(path.join(mac,'PLAYER.md')),guide)
  const app=path.join(mac,'Sugar Journey.app')
  const contents=path.join(app,'Contents')
  const executable=path.join(contents,'MacOS','SugarJourney')
  fs.accessSync(executable,fs.constants.X_OK)
  run('codesign',['--verify','--strict',app])
  const info=JSON.parse(run('plutil',['-convert','json','-o','-',path.join(contents,'Info.plist')]))
  assert.equal(info.CFBundleExecutable,'SugarJourney')
  assert.equal(info.LSMinimumSystemVersion,'13.0')
  assert.equal(info.CFBundleIconFile,'Taro.icns')
  assert.equal(fs.readFileSync(path.join(contents,'Resources',info.CFBundleIconFile)).toString('ascii',0,4),'icns')
  assert.equal(run('lipo',['-archs',executable],{encoding:'utf8'}).trim(),'arm64')
  assert.ok(fs.readFileSync(path.join(contents,'Resources',game)).equals(html))
  console.log('Mac signature, bundle and embedded game passed.')
  if(process.argv.includes('--launch')){
   const {checkRelaunch}=require('./relaunch.cjs')
   const major=Number(run('sw_vers',['-productVersion'],{encoding:'utf8'}).split('.')[0])
   console.log(checkRelaunch(executable,major))
  }else console.log('Launch not tested. Run with --launch from a Mac desktop session.')
 }
}finally{
 fs.rmSync(tmp,{recursive:true,force:true})
}
