const test=require('node:test')
const assert=require('node:assert/strict')
const page=require('./game-fixture.cjs').useGame()

test('narrow guide paints eight enemies without advancing combat or losing gear',async()=>{
 const p=page()
 await p.setViewportSize({width:335,height:580})
 const before=await p.evaluate(()=>{
  toggle(9)
  status('pause')
  return JSON.stringify(s)
 })
 await p.click('#guide')
 await p.click('#guideEnemies')
 const portraits=await p.locator('#pages canvas').evaluateAll(nodes=>nodes.map(c=>{
  const pixels=c.getContext('2d').getImageData(0,0,c.width,c.height).data
  const name=c.nextElementSibling.getBoundingClientRect()
  const bounds=c.parentElement.getBoundingClientRect()
  return pixels.some((v,i)=>i%4===3&&v>0)&&c.clientWidth>0&&
   name.left>=bounds.left&&name.right<=bounds.right&&name.bottom<=bounds.bottom
 }))
 assert.deepEqual(portraits,Array(8).fill(true))
 await p.locator('#pages button').filter({hasText:'Cherry Cannon'}).click()
 assert.match(await p.innerText('#gearDetail'),/one second/)
 assert.ok(await p.evaluate(()=>get('book').scrollWidth<=get('book').clientWidth))
 await p.click('#guideGear')
 assert.equal(await p.locator('#pages .card').count(),18)
 await p.keyboard.press('Escape')
 assert.deepEqual(await p.evaluate(()=>[state,JSON.stringify(s)]),['pause',before])
})
