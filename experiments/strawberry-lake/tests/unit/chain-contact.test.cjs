const {test}=require('node:test')
const assert=require('node:assert/strict')
const Chain=require('../../chain.js')

test('twins ignore missing, spent and unrelated partners, including pair zero',()=>{
 const left={pair:0,x:200,y:100}
 const right={pair:0,x:304,y:100}
 const other={pair:2,x:600,y:100}
 assert.equal(Chain.partner(left,[left,other]),undefined)
 assert.equal(Chain.partner(left,[left,other,right]),right)
 assert.equal(Chain.partner({},[{},{}]),undefined)
 right.dead=true
 assert.equal(Chain.partner(left,[left,other,right]),undefined)
 assert.deepEqual(Chain.path(left,[left,other,right],[]),[left])
})

test('vertical rejection preserves strict circular contact and target order',()=>{
 for(const chain of [false,true]){
  for(const radius of [undefined,18,36]){
   const reach=(radius||30)+(chain?12:0)
   const previous={x:100,y:150}
   const shot={...previous,chain,previous}
   for(const side of [-1,1]){
    const edge={x:100,y:150+side*reach,radius}
    const inside={...edge,y:edge.y-side*.001}
    const outside={...inside,x:102}
    const ignored=[previous,{...previous,dead:true},edge,outside]
    assert.equal(Chain.contact(ignored,shot),undefined)
    assert.equal(Chain.contact([...ignored,inside,{...previous}],shot),inside)
   }
  }
 }
})
