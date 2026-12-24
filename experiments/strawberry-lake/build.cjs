const fs = require('node:fs')
const path = require('node:path')
const folder = path.join(__dirname, '../../docs/art/strawberry-lake')
const read = name => fs.readFileSync(path.join(__dirname, name), 'utf8')
const scripts = ['taro.js', 'boss.js', 'foes.js', 'mastery.js', 'route.js', 'scenes.js', 'opening.js', 'worlds.js',
  'story.js', 'gear.js', 'wardrobe.js', 'saves.js', 'backpack.js', 'draft.js', 'mochi.js', 'tower.js', 'waves.js', 'mixer.js', 'practice.js', 'game.js', 'album.js', 'transfer.js']
const english = require('./locales/en.json')
require('./locales/validate.cjs')(english)
const catalog = JSON.stringify(english).replaceAll('<', '\\u003c').replace(/(ASSET|AUDIO):/g, '$1\\u003a')
const html = read('stage.html').replace('/* GAME */', () =>
  "'use strict'\nconst English="+catalog+";\n"+scripts.map(read).join('\n'))
  .replace(/AUDIO:([\w-]+\.(wav|flac))/g, (_, name,format) =>
    'data:audio/'+format+';base64,' + fs.readFileSync(path.join(__dirname,'../../sound',name)).toString('base64'))
  .replace(/ASSET:([\w-]+\.png)/g, (_, name) =>
    'data:image/png;base64,' + fs.readFileSync(path.join(folder, name)).toString('base64'))
if(/(?:AUDIO|ASSET):[\w-]+\./.test(html))throw Error('Unresolved media reference in offline build')
fs.writeFileSync(process.argv[2] || 'Sugar-Journey.html', html)
