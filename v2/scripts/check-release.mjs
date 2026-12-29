import { assetPath } from '../pwa/pages-path.js'
import { originForBuild } from '../pwa/origin.js'
// Exécuter depuis v2 après compilation.
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { readFileSync, readdirSync } from 'node:fs'
import { gzipSync } from 'node:zlib'
import { catalogue } from '../src/content/catalogue.js'
import { interactiveCatalogue } from '../src/content/activities.js'
import { lessonFor } from '../src/content/lessons.js'
import { grades } from '../src/domain/family.js'
import { bank } from '../src/engine/sheet.js'

const corpus=createHash('sha256')
let banks=0,entries=0
for(const grade of grades){
  for(const topic of interactiveCatalogue(grade).filter(t=>t.status==='disponible')){
    corpus.update(JSON.stringify([topic,lessonFor(topic)]))
    for(const level of [0,1,2]){
      const questions=bank(topic,level)
      corpus.update(JSON.stringify(questions))
      entries+=questions.length
      banks++
    }
  }
}
const digest=corpus.digest('hex')
assert.equal(digest,'14069892a45f71e6bde530d9ea5504770a997dd4e06bb76b4582b5719ae807db')
assert.deepEqual([entries,banks],[71646,1488])
assert.equal(grades.flatMap(catalogue).filter(t=>t.status==='disponible').length,455)

const worker=readFileSync('dist/sw-v2.js','utf8')
const lines=worker.split('\n')
const assets=JSON.parse(lines[0].slice('const assets = '.length))
const expectedVersion=createHash('sha256').update(JSON.stringify(assets)).update(lines.slice(2).join('\n')).digest('hex')
assert.equal(lines[1],`const version = "${expectedVersion}";`)
const files=readdirSync('dist',{recursive:true,withFileTypes:true}).filter(f=>f.isFile())
const names=files.map(f=>f.parentPath.slice(4)+'/'+f.name).sort()
const origin=originForBuild(process.env.LUMELAN_ORIGIN)
assert(worker.includes(JSON.stringify(origin)),origin)
const key=path=>assetPath(path,origin)
assert.deepEqual(Object.keys(assets).sort(),names.filter(name=>name!=='/sw-v2.js').map(key).sort())
const sizes=names.map(path=>{
  const data=readFileSync('dist'+path)
  if(path!=='/sw-v2.js') assert.equal(assets[key(path)],'sha256-'+createHash('sha256').update(data).digest('base64'),path)
  assert(!/\.(csv|xlsx|zip)$|^\/docs|^\/programmes/.test(path),path)
  if(path.endsWith('.html')) assert(data.toString().includes("default-src 'none'"),path)
  return [path,data.length,gzipSync(data).length]
})
const manifest=JSON.parse(readFileSync('dist/manifest.webmanifest','utf8'))
assert.deepEqual([manifest.id,manifest.name,manifest.scope,manifest.start_url,manifest.display],
  ['/atelier-v2','Lumélan','/','/','standalone'])
for(const icon of manifest.icons){
  const bytes=readFileSync('dist'+icon.src)
  const [width,height]=icon.sizes.split('x').map(Number)
  assert.deepEqual([bytes.readUInt32BE(16),bytes.readUInt32BE(20)],[width,height])
  assert(assets[icon.src])
}
assert(manifest.icons.some(i=>i.purpose==='maskable'))
console.log(JSON.stringify({entries,banks,digest,files:names.length,precache:Object.keys(assets).length,
  bytes:sizes.reduce((total,row)=>total+row[1],0),workerBytes:Buffer.byteLength(worker),
  largest:sizes.sort((a,b)=>b[1]-a[1]).slice(0,8)},null,2))
