// Exécuter avec un dist compilé pour https://recette.pages.dev:8443.
// Le serveur simule seulement les chemins HTML de Pages, sur le bouclage.
import assert from 'node:assert/strict'
import { createHash, X509Certificate } from 'node:crypto'
import { readFileSync, readdirSync } from 'node:fs'
import { createServer } from 'node:https'
import { once } from 'node:events'
import { extname, resolve } from 'node:path'
import { chromium } from 'playwright'

const [cert,key]=process.argv.slice(2)
const origin='https://recette.pages.dev:8443'
const aliases=new Map([['/index.html','/'],['/guide-parents.html','/guide-parents']])
const paths=new Map(readdirSync('dist',{recursive:true,withFileTypes:true}).filter(entry=>entry.isFile()).map(entry=>{
  const file=entry.parentPath+'/'+entry.name
  return [aliases.get(file.slice(4))??file.slice(4),resolve(file)]
}))
const types={'.html':'text/html; charset=utf-8','.js':'application/javascript','.css':'text/css',
  '.svg':'image/svg+xml','.png':'image/png','.pdf':'application/pdf','.webmanifest':'application/manifest+json',
  '.woff2':'font/woff2','.txt':'text/plain; charset=utf-8'}
const redirects=[]
const requests=[]
const server=createServer({cert:readFileSync(cert),key:readFileSync(key)},(request,response)=>{
  const path=new URL(request.url,origin).pathname
  requests.push(path)
  if(aliases.has(path)){
    redirects.push(path)
    response.writeHead(308,{Location:aliases.get(path)}).end()
    return
  }
  const file=paths.get(path)
  if(!file){
    response.writeHead(404).end()
    return
  }
  response.writeHead(200,{'Content-Type':types[extname(file)]??'application/octet-stream',
    'Cache-Control':'no-cache','X-Content-Type-Options':'nosniff'}).end(readFileSync(file))
})
server.listen(8443,'127.0.0.1')
await once(server,'listening')
// Faire confiance uniquement au certificat éphémère de cette simulation.
const publicKey=new X509Certificate(readFileSync(cert)).publicKey.export({type:'spki',format:'der'})
const fingerprint=createHash('sha256').update(publicKey).digest('base64')
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,
  args:['--host-resolver-rules=MAP recette.pages.dev 127.0.0.1','--no-proxy-server',
    '--ignore-certificate-errors-spki-list='+fingerprint]})
try {
  const context=await browser.newContext()
  context.setDefaultTimeout(10000)
  const page=await context.newPage()
  await page.goto(origin+'/#parents')
  await page.waitForFunction(()=>!!navigator.serviceWorker.controller)
  assert.deepEqual(redirects,[])
  assert(requests.includes('/guide-parents'))
  await context.setOffline(true)
  await page.reload()
  await page.locator('#guide > summary').click()
  const opened=context.waitForEvent('page')
  await page.locator('#guide a').first().click()
  const guide=await opened
  await guide.locator('#contact a[href="mailto:lumelan.contact@gmail.com"]').waitFor({state:'attached'})
  assert.equal(await guide.title(),'Le guide des parents — Lumélan V2')
  await page.goto(origin+'/index.html#parents')
  assert.equal(await page.locator('h1').textContent(),'Lumélan')
  assert.deepEqual(await page.pageErrors(),[])
  console.log('Pages simulé : installation sans redirection, guide et accueil accessibles hors connexion.')
} finally {
  await browser.close()
  await new Promise(resolve=>server.close(resolve))
}
