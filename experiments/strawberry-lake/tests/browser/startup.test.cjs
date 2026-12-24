const {test}=require('node:test')
const assert=require('node:assert/strict')
const page=require('./game-fixture.cjs').useGame()

test('a failed texture decode explains the problem and offers a working retry',async()=>{
 const p=page()
 await p.addInitScript(()=>{
  if(sessionStorage.getItem('failedOnce'))return
  sessionStorage.setItem('failedOnce','yes')
  Image.prototype.decode=()=>Promise.reject(Error('Broken asset'))
 })
 await p.reload()
 await p.waitForSelector('#startup:visible')
 assert.equal(await p.isVisible('#start'),false)
 assert.equal(await p.evaluate(()=>document.activeElement.id),'reload')
 await p.keyboard.press('Enter')
 await p.waitForSelector('#room:enabled')
 assert.equal(await p.isVisible('#startup'),false)
 assert.equal(await p.evaluate(()=>state),'ready')
})
