import { chromium, test, expect } from '@playwright/test'
import { readFileSync, writeFileSync } from 'node:fs'

async function start(page) {
  await page.goto('/')
  await expect(page.locator('#offline')).toContainText('hors connexion prêt')
  await page.waitForFunction(() => !!navigator.serviceWorker.controller)
}

test('installation, ressources locales, CSP, démarrage hors ligne', async ({ context, page, baseURL }) => {
  const requests = []
  context.on('request', request => requests.push([request.method(), request.url()]))
  const errors = []
  page.on('pageerror', error => errors.push(error.message))
  await start(page)
  await expect(page.locator('#storage')).toContainText('disponible')
  await page.evaluate(() => document.fonts.ready)
  await page.screenshot({ path: 'test-results/diagnostic.png', fullPage: true })
  expect(await page.evaluate(() => {
    const script = document.createElement('script')
    script.textContent = 'window.inlineRan = true'
    document.body.append(script)
    return Boolean(window.inlineRan)
  })).toBe(false)
  const paths = await page.evaluate(async () => {
    const [key] = await caches.keys()
    return (await (await caches.open(key)).keys()).map(r => new URL(r.url).pathname)
  })
  expect(paths.filter(path => path.endsWith('.woff2'))).toHaveLength(5)
  expect(paths.filter(path => path.includes('opendyslexic') && path.endsWith('.woff2'))).toHaveLength(2)
  expect(paths).toContain('/opendyslexic-LICENSE.txt')
  expect(paths).toContain('/index.html')
  await page.close()
  await context.setOffline(true)
  const next = await context.newPage()
  await start(next)
  expect(await next.evaluate(async () => {
    const fonts = await Promise.all(['Fredoka','Nunito','Patrick Hand','OpenDyslexic'].map(
      family => document.fonts.load('16px "' + family + '"')))
    return fonts.every(faces => faces.length > 0)
  })).toBe(true)
  expect(requests.length).toBeGreaterThan(5)
  for (const [method, url] of requests) {
    expect(method).toBe('GET')
    expect(new URL(url).origin).toBe(baseURL)
    expect(new URL(url).search).toBe('')
    expect(['/', '/sw-v2.js', ...paths]).toContain(new URL(url).pathname)
  }
  expect(errors).toEqual([])
})

test('stockage refusé, aucun détail sensible dans la page', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, 'indexedDB', { get() { throw new Error('fixture-private') } })
  })
  await start(page)
  await expect(page.locator('#storage')).toContainText('indisponible')
  await expect(page.locator('body')).not.toContainText('fixture-private')
})

test('mise à jour corrompue, attente multi-onglets, préservation des données et caches tiers', async ({ context, page }) => {
  await start(page)
  const other = await context.newPage()
  await start(other)
  const file = '.test-site/sw-v2.js'
  const original = readFileSync(file, 'utf8')
  const old = await page.evaluate(async () => {
    const [cache] = await caches.keys()
    await caches.open('atelier-cartable-v3')
    await caches.open('atelier-cartable-v2-shell-third-party')
    const db = await new Promise(resolve => {
      const req = indexedDB.open('atelier-cartable-v2')
      req.onsuccess = () => resolve(req.result)
    })
    await new Promise(resolve => {
      const tx = db.transaction('snapshots','readwrite')
      tx.objectStore('snapshots').add({ profileId:'fixture', key:'state', revision:1, value:42 })
      tx.oncomplete = resolve
    })
    return cache
  })
  const update = () => page.evaluate(async () => {
    const reg = await navigator.serviceWorker.ready
    const state = new Promise(resolve => {
      reg.onupdatefound = () => {
        const worker = reg.installing
        worker.onstatechange = () => {
          if (['installed','redundant'].includes(worker.state)) resolve(worker.state)
        }
      }
    })
    await reg.update()
    return state
  })
  try {
    const candidate = original.replace(/const version = "[a-f0-9]+"/, 'const version = "' + 'a'.repeat(64) + '"')
    writeFileSync(file, candidate.replace(/sha256-.{43}=/, 'sha256-' + 'A'.repeat(43) + '='))
    expect(await update()).toBe('redundant')
    expect(await page.evaluate(async () => (await caches.match('/index.html'))?.ok)).toBe(true)
    writeFileSync(file, candidate)
    expect(await update()).toBe('installed')
    await other.close()
    await expect.poll(() => page.evaluate(async () => (await navigator.serviceWorker.ready).waiting?.state)).toBe('installed')
    await page.close()
    const fresh = await context.newPage()
    await start(fresh)
    await expect.poll(() => fresh.evaluate(() => caches.keys())).not.toContain(old)
    expect(await fresh.evaluate(() => caches.keys())).toEqual(expect.arrayContaining([
      'atelier-cartable-v3','atelier-cartable-v2-shell-third-party','atelier-cartable-v2-shell-' + 'a'.repeat(64),
    ]))
    expect(await fresh.evaluate(() => new Promise(resolve => {
      const req = indexedDB.open('atelier-cartable-v2')
      req.onsuccess = () => {
        const read = req.result.transaction('snapshots').objectStore('snapshots').get(['fixture','state'])
        read.onsuccess = () => resolve(read.result.value)
      }
    }))).toBe(42)
  } finally {
    writeFileSync(file, original)
  }
})

test('critères Chromium dans un profil temporaire non privé', async ({baseURL}) => {
  const context = await chromium.launchPersistentContext('', {
    baseURL, executablePath: process.env.CHROMIUM_PATH,
  })
  try {
    const page = await context.newPage()
    await start(page)
    const cdp = await context.newCDPSession(page)
    await cdp.send('Page.enable')
    expect((await cdp.send('Page.getInstallabilityErrors')).installabilityErrors).toEqual([])
    const manifest = await cdp.send('Page.getAppManifest')
    expect(manifest.errors).toEqual([])
    const app=JSON.parse(manifest.data)
    expect(app).toMatchObject({id:'/atelier-v2',scope:'/',start_url:'/',display:'standalone',
      name:'Lumélan',short_name:'Lumélan',theme_color:'#03355D'})
    for(const purpose of ['any','maskable']) {
      expect(app.icons.filter(i=>(i.purpose ?? 'any')===purpose).map(i=>i.sizes).sort()).toEqual(['192x192','512x512'])
    }
    await context.setOffline(true)
    await page.reload()
    const dimensions=await page.evaluate(async icons=>{
      const links=[...document.querySelectorAll('link[rel$=icon]')].map(l=>({src:l.href,sizes:l.sizes.value}))
      return Promise.all([...icons,...links].map(async({src,sizes})=>{
        const cached=await caches.match(src)
        if (!cached?.ok) throw Error(src)
        const img=new Image()
        img.src=src
        await img.decode()
        return sizes==='any' || sizes.split(' ').includes(img.naturalWidth+'x'+img.naturalHeight)
      }))
    },app.icons)
    expect(dimensions).toEqual(Array(8).fill(true))
  } finally {
    await context.close()
  }
})

test('refuse une autre origine sans ouvrir de base ni installer de worker', async ({ page }) => {
  await page.route('http://127.0.0.1:4175/**', route => {
    const path = new URL(route.request().url()).pathname
    return route.fulfill({ path: 'dist' + (path === '/' ? '/index.html' : path) })
  })
  await page.goto('http://127.0.0.1:4175/')
  await expect(page.locator('#offline')).toContainText('Origine non autorisée')
  expect(await page.evaluate(async () => [
    (await indexedDB.databases()).length,
    (await navigator.serviceWorker.getRegistrations()).length,
  ])).toEqual([0, 0])
})
