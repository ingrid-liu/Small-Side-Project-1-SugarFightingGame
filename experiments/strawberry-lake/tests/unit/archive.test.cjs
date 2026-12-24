const {test}=require('node:test')
const assert=require('node:assert/strict')
const {validate}=require('../../desktop/browser-archive.cjs')
const files=['Sugar-Journey/README.txt','Sugar-Journey/Sugar-Journey.html','Sugar-Journey/PLAYER.md']

test('current and earlier browser archive layouts accept Windows and Unix listings',()=>{
 for(const eol of ['\n','\r\n']){
  validate(files.join(eol)+eol)
  validate(['Sugar-Journey/',...files].join(eol))
 }
})

test('archive validation rejects missing, duplicate and noncanonical entries',()=>{
 for(const extra of [files[0],'../README.txt','Sugar-Journey/README.txt.',
  'Sugar-Journey/readme.txt','Sugar-Journey\\README.txt','Sugar-Journey/../other']){
  assert.throws(()=>validate([...files,extra].join('\n')))
 }
 assert.throws(()=>validate(files.slice(1).join('\n')))
})
