import { readFileSync, readdirSync } from 'node:fs'
import { test, expect } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'
import { sources } from '../../src/content/references.js'

test('sources hors ligne depuis Parents, consultation volontaire au clavier et petit écran', async ({page,context,baseURL})=>{
  const outside=[]
  context.on('request',req=>{
    if(new URL(req.url()).origin!==baseURL) outside.push(req.url())
  })
  await page.goto('/')
  await page.waitForFunction(()=>!!navigator.serviceWorker.controller)
  await context.setOffline(true)
  await page.reload()
  await expect(page.locator('nav [aria-current="page"]')).toHaveText('Accueil')
  await page.getByRole('link',{name:'Parents'}).click()
  const about=page.locator('#about')
  const summary=about.locator('summary')
  await expect(summary).toBeVisible()
  await summary.focus()
  await expect(summary).toBeFocused()
  await summary.press('Enter')
  await expect(about).toHaveJSProperty('open',true)
  await expect(about.locator('footer')).toBeVisible()
  for (const text of ['Créé par Samir RACHEDI','2026-2027','14 décembre 2026','Version 2',
    'Mentions','La 4e et la 3e suivent encore celui de 2020','109 notions de mathématiques, 43 de français et 2 thèmes de culture générale',
    'non affiliée au ministère de l’Éducation nationale','La relecture enseignante',
    'Il ne remplace en aucun cas l’enseignement scolaire','la pratique de l’écriture manuscrite sur papier.',
    'Parce que chaque enfant mérite d’apprendre à son rythme.', 'Une application gratuite, sans publicité et sans abonnement.']) {
    await expect(about).toContainText(text)
  }
  const links=about.locator('#eduscol a, #bulletins a')
  await expect(about.locator('a')).toHaveCount(13)
  await expect(about.getByRole('link',{name:'lumelan.contact@gmail.com'})).toHaveAttribute('href','mailto:lumelan.contact@gmail.com')
  await expect(about).toContainText('La revente des contenus originaux appartenant au créateur exige son autorisation.')
  await expect(links).toHaveCount(12)
  expect(await links.evaluateAll(items=>items.map(a=>a.href))).toEqual(Object.values(sources).map(s=>s.url))
  for(const link of await links.all()) {
    await expect(link).toHaveAttribute('target','_blank')
    await expect(link).toHaveAttribute('rel','noopener noreferrer')
    await expect(link).toHaveAttribute('href',/^https:\/\/(eduscol|www)\.education\.gouv\.fr\//)
  }
  const privacy=about.locator('xpath=following-sibling::details[1]')
  await privacy.locator('summary').press('Enter')
  await expect(privacy).toContainText('la boîte dédiée à Lumélan est hébergée par Gmail')
  await expect(privacy).toContainText('au maximum 12 mois après leur clôture')
  await expect(privacy).toContainText('lumelan.contact@gmail.com')
  await page.setViewportSize({width:360,height:800})
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(360)
  const audit=await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa']).analyze()
  expect(audit.violations.map(v=>[v.id,v.nodes.map(n=>n.target)])).toEqual([])
  for (const width of [390,900]) {
    await page.setViewportSize({width,height:4200})
    await page.evaluate(()=>document.fonts.ready)
    await about.screenshot({path:'test-results/sources-'+width+'.png'})
  }
  await page.getByRole('link',{name:'Accueil',exact:true}).click()
  await page.locator('[href="#fiches"]').click()
  await expect(page.locator('.pencil')).toHaveText('Un crayon, une feuille et c’est parti ! Continue à t’entraîner à écrire à la main.')
  await page.locator('#paper-subject').selectOption('culture')
  await expect(page.locator('#coverage')).toContainText('Hors progression annuelle')
  expect(outside).toEqual([])
  expect(await page.pageErrors()).toEqual([])
})

test('les 455 fiches documentaires se consultent hors ligne sans archiver les originaux', async ({page,context})=>{
  await page.setViewportSize({width:360,height:800})
  await page.goto('/#parents')
  await page.waitForFunction(()=>!!navigator.serviceWorker.controller)
  await context.setOffline(true)
  await page.reload()
  await page.locator('#about summary').click()
  await expect(page.locator('#review-counts')).toContainText('332 objectifs')
  await expect(page.locator('#review-counts')).toContainText('33 révisions')
  const result = await page.evaluate(async ()=>{
    const grade = document.querySelector('#source-grade')
    const topic = document.querySelector('#source-topic')
    const detail = document.querySelector('#source-detail')
    const notes = {}
    for(const g of grade.options) {
      grade.value=g.value
      grade.dispatchEvent(new Event('change'))
      for(const t of topic.options) {
        topic.value=t.value
        topic.dispatchEvent(new Event('change'))
        if(document.documentElement.scrollWidth>innerWidth) throw new Error(t.value)
        notes[g.value+'-'+t.value]=detail.textContent
      }
    }
    const urls = []
    for(const name of await caches.keys()) {
      const cache = await caches.open(name)
      for (const req of await cache.keys()) {
        const response = await cache.match(req)
        urls.push(req.url)
        if(new URL(req.url).pathname!=='/guide-parents.pdf' && response.headers.get('Content-Type')?.includes('application/pdf')) throw new Error(req.url)
      }
    }
    return {notes,urls}
  })
  expect(Object.keys(result.notes)).toHaveLength(455)
  expect(result.notes['CM1-fraction']).toContain('Mathématiques, cycle 3 (2025), p. 6')
  expect(result.notes['5e-relatifs']).toContain('cycle 4 (2026), p. 8')
  expect(result.notes['4e-pythagore']).toContain('cycle 4 (2020), p. 135')
  expect(result.notes['CE2-sciences']).toContain('Seul le calendrier')
  expect(result.urls.length).toBeGreaterThan(5)
  expect(result.urls.map(url=>new URL(url).pathname)).toContain('/guide-parents.pdf')
  expect(result.urls.filter(url=>new URL(url).pathname!=='/guide-parents.pdf').join('\n')).not.toMatch(/\.pdf($|[?#\n])|\.zip|\.csv|\/docs\/|\/programmes\/|education\.gouv\.fr/i)
  expect(await page.pageErrors()).toEqual([])
})

test('le build et le manifeste de précache excluent la bibliothèque documentaire',()=>{
  const files = readdirSync('dist',{recursive:true,withFileTypes:true}).filter(f=>f.isFile())
  const worker = readFileSync('dist/sw-v2.js','utf8')
  const manifest = JSON.parse(worker.split('\n')[0].slice('const assets = '.length))
  expect(Object.keys(manifest).length).toBe(files.length-1)
  for(const entry of files) {
    const path = entry.parentPath+'/'+entry.name
    const bytes = readFileSync(path)
    if (path==='dist/guide-parents.pdf') {
      expect(bytes.subarray(0,5).toString()).toBe('%PDF-')
      continue
    }
    expect(path).not.toMatch(/programmes|SHA256SUMS|\.(pdf|zip|csv|md)$/i)
    expect(bytes.subarray(0,5).toString()).not.toBe('%PDF-')
    if(/\.(js|html|css)$/.test(path)){
      expect(bytes.toString()).not.toMatch(/docs\/programmes|calendrier-2026\.pdf|20\d\d-c[234][^/]*?\.pdf|Cartable_Programmes_|JVBERi0[A-Za-z0-9+/]{64}/)
    }
  }
})
