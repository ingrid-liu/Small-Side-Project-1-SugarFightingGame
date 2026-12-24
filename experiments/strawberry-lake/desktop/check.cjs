'use strict'
const path=require('node:path')
const os=require('node:os')
const {execFileSync}=require('node:child_process')

const output=path.resolve(process.argv[2]||'dist')
const native=process.platform==='darwin'&&process.arch==='arm64'
const flags=native?[]:['--browser-only']
console.log(os.type(),os.release(),process.arch,process.version)
console.log('Playwright',require('playwright/package.json').version)
function run(file,...args){
 execFileSync(process.execPath,[path.join(__dirname,file),output,...flags,...args],{stdio:'inherit'})
}
run('package.cjs')
run('verify.cjs','--play','--web')
const fs=require('node:fs')
const temp=fs.mkdtempSync(path.join(os.tmpdir(),'sugar-web-'))
try{
 const site=path.join(temp,'preview')
 require('./export-web.cjs').exportWeb(site)
 execFileSync(process.execPath,[path.join(__dirname,'playtest.cjs'),site,'--split'],{stdio:'inherit',timeout:120000})
}finally{
 fs.rmSync(temp,{recursive:true,force:true})
}
