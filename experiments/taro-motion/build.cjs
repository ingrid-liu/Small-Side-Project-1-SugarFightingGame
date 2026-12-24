const fs = require('node:fs')
const result = require('esbuild').buildSync({
  entryPoints: ['motion.js'],
  bundle: true,
  write: false,
  minify: true,
  loader: { '.png': 'dataurl' }
})
const page = fs.readFileSync('index.html', 'utf8')
fs.writeFileSync('Taro.html', page.replace('<script src="motion.js"></script>',
  () => '<script>' + result.outputFiles[0].text + '</script>'))
