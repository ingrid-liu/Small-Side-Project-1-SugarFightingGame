const fs = require('node:fs')
const path = require('node:path')
const {embed} = require('./media.cjs')
const read = name => fs.readFileSync(path.join(__dirname, name), 'utf8')
const scripts = ['taro.js', 'boss.js', 'foes.js', 'mastery.js', 'route.js', 'scenes.js', 'opening.js', 'worlds.js',
  'story.js', 'gear.js', 'wardrobe.js', 'saves.js', 'backpack.js', 'draft.js', 'mochi.js', 'tower.js', 'waves.js', 'mixer.js', 'practice.js', 'game.js', 'album.js', 'transfer.js']
const english = require('./locales/en.json')
require('./locales/validate.cjs')(english)
const catalog = JSON.stringify(english).replaceAll('<', '\\u003c').replace(/(ASSET|AUDIO):/g, '$1\\u003a')
const html = embed(read('stage.html').replace('/* GAME */', () =>
  "'use strict'\nconst English="+catalog+";\n"+scripts.map(read).join('\n')))
if(/(?:AUDIO|ASSET):[\w-]+\./.test(html))throw Error('Unresolved media reference in offline build')
fs.writeFileSync(process.argv[2] || 'Sugar-Journey.html', html)
