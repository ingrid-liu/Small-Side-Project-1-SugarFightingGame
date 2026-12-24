const test=require('node:test')
const assert=require('node:assert/strict')
const {messages,renderLabels}=require('../../locales/messages.js')
const english=require('../../locales/en.json')

test('menu labels are escaped in text and attributes before scripts run',()=>{
 const sample={ui:{quote:'"A" & <B>\'s'}}
 const encoded='&quot;A&quot; &amp; &lt;B&gt;&#39;s'
 assert.equal(renderLabels('<p title="{{ui.quote}}">{{ui.quote}}</p>',sample),
  '<p title="'+encoded+'">'+encoded+'</p>')
 assert.throws(()=>renderLabels('{{ui.missing}}',sample),/Missing/)
 assert.throws(()=>renderLabels('{{ui.quote}',sample),/Malformed/)
 assert.throws(()=>renderLabels('{{ui.power}}',english),/percent/)
 assert.equal(renderLabels('{{transfer.previous}}',english),'Previous save')
 assert.throws(()=>renderLabels('{{other.missing}}',english),/Malformed/)
})

test('message fields preserve zero and literal braces without recursive substitution',()=>{
 const msg=messages(english)
 assert.equal(msg('ui','power',{percent:0}),'Chain 0%')
 assert.equal(msg('ui','bossPractice',{title:'{title}'}),'Boss practice: {title}')
 assert.throws(()=>msg('ui','power',Object.create({percent:2})),/Missing percent/)
 assert.throws(()=>msg('ui','noSuchLabel'),/Missing ui/)
})
