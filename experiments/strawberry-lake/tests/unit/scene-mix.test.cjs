const {test}=require('node:test')
const assert=require('node:assert/strict')
const {scenePreset,sceneGains}=require('../../mixer.js')

test('play, pause and draft keep the encounter preset',()=>{
 for(const state of ['play','pause','draft']){
  assert.equal(scenePreset(state,false),'Battle',state)
  assert.equal(scenePreset(state,true),'Boss',state)
 }
})

test('story scenes ignore boss presence',()=>{
 for(const state of ['intro','enter','map','won','recap']){
  assert.equal(scenePreset(state,false),'Story',state)
  assert.equal(scenePreset(state,true),'Story',state)
 }
})

test('ready, practice results, defeat and unknown states use Menu',()=>{
 for(const state of ['ready','practiced','lost','unknown']){
  assert.equal(scenePreset(state,false),'Menu',state)
  assert.equal(scenePreset(state,true),'Menu',state)
 }
})

test('scene presets have the expected three-band gains',()=>{
 assert.deepEqual(sceneGains,{
  Story:[1,-2,-5],
  Menu:[-2,0,2],
  Battle:[-3,-3,1],
  Boss:[3,-1,-2]
 })
})
