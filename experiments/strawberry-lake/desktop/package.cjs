'use strict'
const fs=require('node:fs')
const path=require('node:path')
const {execFileSync:run}=require('node:child_process')
const {tmpdir}=require('node:os')
const browser=require('./browser-archive.cjs')
const output=path.resolve(process.argv.slice(2).find(arg=>!arg.startsWith('--'))||'dist')
const tmp=fs.mkdtempSync(path.join(tmpdir(),'sugar-build-'))
const folder=path.join(tmp,'Sugar-Journey')
const html=path.join(folder,'Sugar-Journey.html')
fs.mkdirSync(output,{recursive:true})
fs.mkdirSync(folder)

function archive(name){
 const archive=path.join(tmp,name+'.zip')
 run('zip',['-q','-X','-r',archive,'Sugar-Journey'],{cwd:tmp})
 run('unzip',['-tq',archive])
 fs.copyFileSync(archive,path.join(output,name+'.zip'))
 console.log(name+'.zip',fs.statSync(archive).size,'bytes')
}

function mac(){
 const app=path.join(folder,'Sugar Journey.app')
 const contents=path.join(app,'Contents')
 const resources=path.join(contents,'Resources')
 const bin=path.join(contents,'MacOS','SugarJourney')
 fs.mkdirSync(resources,{recursive:true})
 fs.mkdirSync(path.dirname(bin))
 fs.renameSync(html,path.join(resources,'Sugar-Journey.html'))
 // Share the deterministic browser inputs without loading a script from disk at launch.
 const replay=require('../tests/browser/replay.cjs')
 const driver=path.join(tmp,'Campaign.swift')
 fs.writeFileSync(driver,'let campaignReplay = #"""\n'+replay.toString()+'\n"""#\n')
 const info=path.join(contents,'Info.plist')
 const properties={
  CFBundleName:'Sugar Journey',CFBundleDisplayName:'Sugar Journey',
  CFBundleIdentifier:'com.ingridliu.sugarjourney.preview',
  CFBundleExecutable:'SugarJourney',CFBundlePackageType:'APPL',
  CFBundleShortVersionString:'0.1.0',CFBundleVersion:'1',
  CFBundleIconFile:'Taro.icns',LSMinimumSystemVersion:'13.0',
  NSHighResolutionCapable:true,NSPrincipalClass:'NSApplication'
 }
 run('plutil',['-convert','xml1','-o',info,'-'],{input:JSON.stringify(properties)})
 // ICNS stores PNG representations prefixed by a type and big-endian record length.
 function record(type,payload){
  const header=Buffer.alloc(8)
  header.write(type)
  header.writeUInt32BE(payload.length+8,4)
  return Buffer.concat([header,payload])
 }
 const icons=[]
 const icon=require('../media.cjs').mediaSource('H-Taro.png','mac').source
 for(const [pixel,type] of Object.entries({16:'icp4',32:'icp5',64:'icp6',128:'ic07',256:'ic08',512:'ic09',1024:'ic10'})){
  const file=path.join(tmp,pixel+'.png')
  run('sips',['-Z',pixel,'-p',pixel,pixel,icon,'--out',file])
  const png=fs.readFileSync(file)
  if(png.readUInt32BE(16)!==Number(pixel)||png.readUInt32BE(20)!==Number(pixel))throw Error('Invalid icon size')
  icons.push(record(type,png))
 }
 fs.writeFileSync(path.join(resources,'Taro.icns'),record('icns',Buffer.concat(icons)))
 run('xcrun',['swiftc','-parse-as-library','-swift-version','5','-target','arm64-apple-macosx13.0',
  '-module-cache-path',path.join(output,'build','swift-cache'),path.join(__dirname,'SugarJourney.swift'),driver,'-o',bin],
  {stdio:'inherit'})
 run('codesign',['--force','--sign','-',app])
 run('codesign',['--verify','--strict',app])
 archive('Sugar-Journey-Mac-arm64')
}
try{
 run(process.execPath,[path.join(__dirname,'../build.cjs'),html])
 fs.copyFileSync(path.join(__dirname,'README.txt'),path.join(folder,'README.txt'))
 fs.copyFileSync(path.join(__dirname,'../PLAYER.md'),path.join(folder,'PLAYER.md'))
 const zip=browser.pack(tmp)
 fs.copyFileSync(zip,path.join(output,browser.name))
 console.log(browser.name,fs.statSync(zip).size,'bytes')
 if(process.platform==='darwin'&&!process.argv.includes('--browser-only'))mac()
}finally{
 fs.rmSync(tmp,{recursive:true,force:true})
}
