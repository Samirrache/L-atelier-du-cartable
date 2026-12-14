import { createHash } from 'node:crypto'
import { copyFileSync, readFileSync, readdirSync, writeFileSync } from 'node:fs'

for (const font of ['@fontsource-variable/nunito', '@fontsource-variable/fredoka', '@fontsource/patrick-hand']) {
  copyFileSync('node_modules/' + font + '/LICENSE', 'dist/' + font.split('/')[1] + '-LICENSE.txt')
}

const assets = {}
for (const path of readdirSync('dist', { recursive: true, withFileTypes: true })) {
  if (!path.isFile() || path.name === 'sw-v2.js') continue
  const file = path.parentPath + '/' + path.name
  assets[file.slice(4).replaceAll('\\', '/')] = 'sha256-' +
    createHash('sha256').update(readFileSync(file)).digest('base64')
}
const manifest = JSON.stringify(assets, Object.keys(assets).sort())
const source = readFileSync('pwa/worker.js', 'utf8')
const version = createHash('sha256').update(manifest).update(source).digest('hex')
writeFileSync('dist/sw-v2.js', `const assets = ${manifest}\nconst version = "${version}"\n${source}`)
