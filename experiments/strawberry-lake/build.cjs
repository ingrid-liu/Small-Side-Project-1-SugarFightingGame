const fs = require('node:fs')
const path = require('node:path')
const {embed} = require('./media.cjs')
const {createHash}=require('node:crypto')
const read = name => fs.readFileSync(path.join(__dirname, name), 'utf8')
const scripts = ['taro.js', 'boss.js', 'foes.js', 'mastery.js', 'route.js', 'scenes.js', 'opening.js', 'worlds.js','cherry.js',
  'gummy.js',
  'report.js',
  'evil.js',
  'story.js', 'gear.js', 'rush.js', 'wardrobe.js', 'saves.js', 'backpack.js', 'draft.js', 'mochi.js', 'tower.js', 'waves.js', 'chain.js', 'mixer.js', 'practice.js', 'boss-rush.js', 'game.js', 'album.js', 'transfer.js']
const english = require('./locales/en.json')
require('./locales/validate.cjs')(english)
const catalog = JSON.stringify(english).replaceAll('<', '\\u003c').replace(/(ASSET|AUDIO):/g, '$1\\u003a')
const {messages,renderLabels}=require('./locales/messages.js')
const template=renderLabels(read('stage.html'),english)
function build(emit){
 const source=template.replace('/* GAME */', () =>
  "'use strict'\nconst English="+catalog+";\nconst msg=("+messages.toString()+")(English);\n"+scripts.map(read).join('\n'))
 // The same game must identify itself across single-file and split exports.
 const hash=createHash('sha256').update(source)
 for(const entry of require('./media.json').filter(row=>row.scope==='game').map(row=>row.file+':'+row.sha256).sort())hash.update(entry)
 const html=embed(source.replace('GAME_BUILD_ID',hash.digest('hex').slice(0,12)),undefined,'game',emit)
 if(/(?:AUDIO|ASSET):[\w-]+\./.test(html))throw Error('Unresolved media reference in build')
 return html
}
if(require.main===module)fs.writeFileSync(process.argv[2] || 'Sugar-Journey.html', build())
module.exports={build}
