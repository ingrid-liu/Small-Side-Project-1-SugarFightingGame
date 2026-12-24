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
