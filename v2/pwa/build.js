import { assetPath } from './pages-path.js'
import { originDefinition, originForBuild } from './origin.js'
import { build } from 'vite'
import { createHash } from 'node:crypto'
import { copyFileSync, readFileSync, readdirSync, writeFileSync } from 'node:fs'

for (const font of ['@fontsource-variable/nunito', '@fontsource-variable/fredoka', '@fontsource/patrick-hand', '@fontsource/opendyslexic']) {
  copyFileSync('node_modules/' + font + '/LICENSE', 'dist/' + font.split('/')[1] + '-LICENSE.txt')
}

const assets = {}
const origin = originForBuild(process.env.LUMELAN_ORIGIN)
for (const path of readdirSync('dist', { recursive: true, withFileTypes: true })) {
  if (!path.isFile() || path.name === 'sw-v2.js') continue
  const file = path.parentPath + '/' + path.name
  const pathKey = assetPath(file.slice(4).replaceAll('\\', '/'), origin)
  assets[pathKey] = 'sha256-' +
    createHash('sha256').update(readFileSync(file)).digest('base64')
}
const manifest = JSON.stringify(assets, Object.keys(assets).sort())
// Incorporer le même accès transactionnel que la page dans un worker autonome.
const [bundle] = await build({
  configFile:false, publicDir:false,
  define: originDefinition(),
  build:{write:false, minify:false, lib:{entry:'pwa/worker.js',formats:['iife'],name:'cartable'}},
})
const source = bundle.output[0].code
const version = createHash('sha256').update(manifest).update(source).digest('hex')
writeFileSync('dist/sw-v2.js', `const assets = ${manifest}\nconst version = "${version}";\n${source}`)
