// Lancer depuis v2 sur le dist local de production. Données fictives uniquement.
import { chromium,expect } from '@playwright/test'
import { preview } from 'vite'
import { readFileSync,statSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { create } from '../tests/browser/family.js'

const assets=JSON.parse(readFileSync('dist/sw-v2.js','utf8').split('\n')[0].slice('const assets = '.length))
let size=0
for (const [path,digest] of Object.entries(assets)) {
  const bytes=readFileSync('dist'+path)
  expect('sha256-'+createHash('sha256').update(bytes).digest('base64')).toBe(digest)
  size+=bytes.length
}
const server=await preview()
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH})
const baseURL='http://127.0.0.1:4174'
try {
  const context=await browser.newContext({baseURL,locale:'fr-FR',viewport:{width:390,height:844}})
  const page=await context.newPage()
  page.setDefaultTimeout(12000)
  const requests=[]
  context.on('request',r=>requests.push([r.method(),r.url()]))
  const cdp=await context.newCDPSession(page)
  const heap=async()=>(await cdp.send('Runtime.getHeapUsage')).usedSize
  const measures={browser:browser.version(),precache:size,files:Object.keys(assets).length}
  const measure=async(key,action)=>{
    const start=performance.now()
    await action()
    ;(measures[key]??=[]).push(Math.round(performance.now()-start))
  }
  async function ready(){
    await page.locator('#add').waitFor()
    await page.waitForFunction(()=>!!navigator.serviceWorker.controller)
    await page.evaluate(()=>document.fonts.ready)
  }
  await measure('cold',async()=>{await page.goto('/#parents');await ready()})
  const paths=await page.evaluate(async()=>Promise.all((await (await caches.open((await caches.keys())[0])).keys()).map(r=>new URL(r.url).pathname)))
  expect(paths.sort()).toEqual(Object.keys(assets).sort())
  await create(page,'Lune','CP','Panda')
  await context.setOffline(true)
  for (let n=0;n<5;n++) await measure('offline',async()=>{await page.reload();await ready()})
  measures.heapStart=await heap()
  await measure('route',async()=>{await page.goto('/#entrainement');await page.locator('#session-setup').waitFor()})
  await page.fill('#session-count','10')
  const input=page.locator('#session-stage input[name=answer]')
  await measure('exercise',async()=>{await page.click('#session-setup button');await input.waitFor()})
  for (let n=0;n<10;n++) {
    await input.fill('999')
    await measure(n===9?'result':'next',async()=>{
      await page.getByRole('button',{name:'Valider ma réponse'}).click()
      await (n===9?page.locator('.session-score'):page.locator('#session-stage progress[value="'+(n+1)+'"]')).waitFor()
    })
  }
  await page.goto('/#fiches')
  await page.fill('#amount','20')
  await measure('paper',async()=>{await page.click('#builder button');await page.locator('#preview').waitFor()})
  expect(await page.evaluate(()=>performance.getEntriesByType('resource').some(r=>r.name.includes('/assets/pdf-')))).toBe(false)
  for (let n=0;n<3;n++) await measure('pdf',async()=>{
    const download=page.waitForEvent('download')
    await page.click('#pdf')
    measures.pdfBytes=statSync(await (await download).path()).size
  })
  measures.heapEnd=await heap()
  measures.storage=(await page.evaluate(()=>navigator.storage.estimate())).usageDetails
  expect(await page.pageErrors()).toEqual([])
  for(const [method,url] of requests) {
    expect(method).toBe('GET')
    expect(new URL(url).origin).toBe(baseURL)
    expect(new URL(url).search).toBe('')
  }
  console.log(JSON.stringify(measures,null,2))
} finally {
  await browser.close()
  await server.close()
}
