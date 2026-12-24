const test=require('node:test')
const assert=require('node:assert/strict')
const M=require('../../mastery.js')

test('unlabelled ratings fill left to right without moving labelled goals',()=>{
 for(const chain of [0,3])for(const clean of [false,true]){
  const marks=M.marks(true,{chain,clean})
  const pixels=new Map()
  const ctx={save(){},restore(){},fillRect(x,y){if(y===20)pixels.set(x,this.fillStyle)}}
  M.row(ctx,50,20,marks)
  const expected=[true,clean||chain>=3,clean&&chain>=3]
  assert.deepEqual([33,50,67].map(x=>pixels.get(x)==='#ffea65'),expected)
  assert.deepEqual(marks,[true,chain>=3,clean])
 }
})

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
