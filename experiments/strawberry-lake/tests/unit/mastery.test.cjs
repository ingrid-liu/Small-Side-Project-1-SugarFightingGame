const test=require('node:test')
const assert=require('node:assert/strict')
const M=require('../../mastery.js')

test('clear, three-target chain and no damage can be earned on separate runs',()=>{
 let record={chain:0,clean:false}
 for(const best of [0,2,3,4,5]){
  record=M.update(record,{best,damage:1})
  assert.deepEqual(M.marks(true,record),[true,best>=3,false])
 }
 record=M.update(record,{best:0,damage:0})
 assert.deepEqual(record,{chain:5,clean:true})
 assert.deepEqual(M.marks(false,record),[false,false,false])
 const ten=Array(10).fill(record)
 assert.equal(M.total(9,ten),27)
 assert.equal(M.total(10,ten),30)
})
test('map stars fit above the footer even on the lowest stop',()=>{
 const ctx={save(){},restore(){},fillRect(x,y,w,h){assert.ok(x>=0&&x+w<=800&&y>=0&&y+h<=400)}}
 for(const x of [84,470])M.row(ctx,x,389,[true,false,true])
})
