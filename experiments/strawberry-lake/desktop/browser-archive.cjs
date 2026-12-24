'use strict'
const assert=require('node:assert/strict')
const fs=require('node:fs')
const path=require('node:path')
const {execFileSync}=require('node:child_process')

const folder='Sugar-Journey'
const name=folder+'-Browser.zip'
const files=['PLAYER.md','README.txt','Sugar-Journey.html']
const entries=files.map(file=>folder+'/'+file)
const tar=process.platform==='win32'?'tar.exe':'bsdtar'
function run(args,cwd){
 const options={cwd,encoding:'utf8',env:{...process.env,COPYFILE_DISABLE:'1'}}
 // Windows tar can lose non-ASCII characters in command-line paths.
 // Node opens the archive using the native path; tar reads its stdin.
 if(process.platform==='win32'&&args[0]!=='-a'){
  const fd=fs.openSync(args[1],'r')
  try{return execFileSync(tar,[args[0],'-'],{...options,stdio:[fd,'pipe','pipe']})}
  finally{fs.closeSync(fd)}
 }
 try{return execFileSync(tar,args,options)}
 catch(error){
  if(error.code!=='ENOENT'||process.platform==='win32')throw error
  // Retain support for Unix builders with Info-ZIP but no BSD tar.
  if(args[0]==='-a')return execFileSync('zip',['-q','-X',...args.slice(2)],options)
  return execFileSync('unzip',[args[0]==='-tf'?'-Z1':'-oq',args[1]],options)
 }
}
function validate(list){
 const actual=list.replace(/\r?\n$/,'').split(/\r?\n/)
 // Older Info-ZIP previews also list the enclosing folder.
 const parent=actual.indexOf(folder+'/')
 if(parent>=0)actual.splice(parent,1)
 actual.sort()
 assert.deepEqual(actual,entries,'Unexpected browser archive contents')
}
function pack(root){
 const zip=path.join(root,name)
 run(['-a','-cf',name,...entries],root)
 validate(run(['-tf',zip],root))
 return zip
}
function extract(zip,dest){
 fs.mkdirSync(dest,{recursive:true})
 validate(run(['-tf',zip],dest))
 run(['-xf',zip],dest)
 const dir=path.join(dest,folder)
 assert.ok(fs.lstatSync(dir).isDirectory())
 assert.deepEqual(fs.readdirSync(dir).sort(),files)
 for(const file of files)assert.ok(fs.lstatSync(path.join(dir,file)).isFile())
 return dir
}
module.exports={pack,extract,name,validate}
