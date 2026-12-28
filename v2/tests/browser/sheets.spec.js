import { test, expect } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'
import { PDFDocument } from 'pdf-lib'
import { readFile } from 'node:fs/promises'
import { create, registry } from './family.js'

test.use({ reducedMotion:'reduce', locale:'fr-FR' })
test.afterEach(async ({page}) => expect(await page.pageErrors()).toEqual([]))

async function open(page) {
  await page.goto('/#fiches')
  await page.waitForFunction(() => !!navigator.serviceWorker.controller)
  await expect(page.locator('#builder')).toBeVisible()
}

async function setup(page, grade, subject, ids, count, level='1') {
  await page.locator('#paper-grade').selectOption(grade)
  await page.locator('#paper-subject').selectOption(subject)
  for (const box of await page.locator('#topics :checked').all()) await box.uncheck()
  for (const id of ids) await page.locator('#topics input[value="'+id+'"]').check()
  await page.locator('#difficulty').selectOption(level)
  await page.locator('#amount').fill(String(count))
}

async function generate(page) {
  await page.locator('#builder button').click()
  await expect(page.locator('#preview')).toBeVisible()
  await expect(page.locator('#paper-error')).toBeEmpty()
}

async function checkPdf(bytes, count) {
  const doc = await PDFDocument.load(bytes)
  expect(doc.getPageCount()).toBe(count)
  for (const page of doc.getPages()) {
    expect(Math.abs(page.getWidth()-595.28)).toBeLessThan(2)
    expect(Math.abs(page.getHeight()-841.89)).toBeLessThan(2)
  }
}

async function download(page,name) {
  const event = page.waitForEvent('download',{ timeout:10000 })
  await page.locator('#pdf').click()
  const file = await event
  const path = 'test-results/'+name+'.pdf'
  await file.saveAs(path)
  const bytes=await readFile(path)
  await checkPdf(bytes,await page.locator('#pages svg').count())
  expect((await PDFDocument.load(bytes)).getTitle()).toContain('Lumélan')
  for(const sheet of await page.locator('#pages svg').all()) await expect(sheet).toContainText('Lumélan')
}

async function records(page) {
  return page.evaluate(()=>new Promise(resolve=>{
    const req = indexedDB.open('atelier-cartable-v2')
    req.onsuccess = () => {
      const read = req.result.transaction('snapshots').objectStore('snapshots').getAll()
      read.onsuccess = () => resolve(read.result)
      req.result.close()
    }
  }))
}

test('sélection multiple, aperçu, variantes A4, PDF local et signalement hors ligne', async ({page,context,baseURL}) => {
  const requests = []
  context.on('request',req=>requests.push(req))
  await open(page)
  await context.setOffline(true)
  await page.reload()
  await page.setViewportSize({width:980,height:1300})
  await setup(page,'CM2','maths',['division','rectangle','fraction'],9)
  await page.locator('#score').check()
  await page.evaluate(()=>window.scrollTo(0,0))
  await page.screenshot({path:'test-results/creation-fiche.png'})
  await page.locator('#print-options summary').click()
  await page.locator('#paper-title').fill('Défis de calcul et de géométrie')
  await page.locator('#paper-name').fill('Pistache')
  await page.locator('#paper-date').fill('Lundi 14 décembre')
  await generate(page)
  const pages = page.locator('#pages')
  await expect(pages).toContainText('Pistache')
  for (const phrase of ['rectangle','division euclidienne','Calcule','1 pt','Corrigé']) await expect(pages).toContainText(phrase)
  await expect(page.locator('#stats')).toContainText('9 question(s), dont 9 inédite(s)')
  await page.setViewportSize({width:980,height:1450})
  await page.locator('#preview').evaluate(el=>el.scrollIntoView())
  await page.screenshot({path:'test-results/apercu-fiche.png'})
  await download(page,'cm2')
  await page.locator('#preview summary').last().click()
  await page.locator('#issue-index').selectOption({index:2})
  const issue = await page.locator('#issue').inputValue()
  expect(issue).toMatch(/maths\./)
  expect(issue).not.toMatch(/Pistache|Défis|décembre|child-/)
  await page.locator('#mode').selectOption('answers')
  await expect(pages).not.toContainText('Fiche')
  await expect(pages).toContainText('Corrigé')
  await page.locator('#mode').selectOption('sheet')
  await expect(pages).not.toContainText('Corrigé')
  await expect(pages).toContainText('Fiche')
  await page.locator('#again').click()
  await expect(page.locator('#stats')).toContainText('18 questions, 18 distinctes')
  expect(await records(page)).toEqual([])
  for (const req of requests) {
    expect(new URL(req.url()).origin).toBe(baseURL)
    expect(req.method()).toBe('GET')
    expect(req.url()).not.toMatch(/Pistache|Défis|\?/)
  }
})

test('100 questions sans coupure, impression A4 en noir et blanc et corrigé séparé', async ({page}) => {
  await open(page)
  await setup(page,'4e','maths',['equation','pythagore','puissances','relatifs'],100,'2')
  await page.locator('#palette').selectOption('mono')
  await generate(page)
  const sheets = page.locator('#pages svg')
  const count = await sheets.count()
  expect(count).toBeGreaterThan(10)
  const labels = await sheets.evaluateAll(nodes => nodes.map(n=>n.getAttribute('aria-label').split(' · ')[0]))
  const firstAnswer = labels.indexOf('Corrigé')
  expect(firstAnswer).toBeGreaterThan(0)
  expect(labels.slice(firstAnswer).every(label=>label==='Corrigé')).toBe(true)
  const contents = await sheets.evaluateAll(nodes=>nodes.map(n=>[...n.querySelectorAll('text')].map(t=>({
    text:t.textContent, x:t.getAttribute('x'), color:t.getAttribute('fill'), right:t.getBBox().x+t.getBBox().width,
    y:t.getBBox().y+t.getBBox().height,
  }))))
  for (const items of contents) {
    expect(items.every(t=>t.color==='#000000' && t.right<=559 && t.y<820)).toBe(true)
  }
  for (const group of [contents.slice(0,firstAnswer),contents.slice(firstAnswer)]) {
    expect(group.flat().filter(t=>t.x==='40').map(t=>t.text).filter(s=>/^\d+\.$/.test(s))).toEqual(Array.from({length:100},(_,i)=>(i+1)+'.'))
  }
  await checkPdf(await page.pdf({preferCSSPageSize:true,printBackground:true}),count)
  await page.locator('#amount').fill('12')
  await generate(page)
  await download(page,'4e')
})

test('petit écran, validation, clavier, accessibilité et fiche de français', async ({page}) => {
  await page.setViewportSize({width:360,height:800})
  await open(page)
  await setup(page,'CE2','francais',['accord','conjugaison'],1)
  await page.locator('#builder button').click()
  await expect(page.locator('#paper-error')).toContainText('au moins une question')
  await page.locator('#amount').fill('8')
  await page.locator('#builder button').focus()
  await page.keyboard.press('Enter')
  await expect(page.locator('#preview h3')).toBeFocused()
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(360)
  const axe = await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa']).analyze()
  expect(axe.violations.map(v=>[v.id,v.nodes.map(n=>n.target)])).toEqual([])
  await page.evaluate(()=>window.scrollTo(0,0))
  await page.screenshot({path:'test-results/mobile-fiche.png'})
  await download(page,'ce2')
})

test('mémoire isolée, épuisement honnête, exploration et suppression', async ({page,context}) => {
  await page.goto('/#parents')
  await create(page,'Moka')
  await create(page,'Nuage')
  const before = await registry(page)
  await open(page)
  await setup(page,'CP','maths',['complement'],12,'0')
  await generate(page)
  await expect(page.locator('#stats')).toContainText('10 inédite(s). 2 reprise(s)')
  expect(await registry(page)).toEqual(before)
  await page.reload()
  await setup(page,'CP','maths',['complement'],4,'0')
  await generate(page)
  await expect(page.locator('#stats')).toContainText('dont 0 inédite(s)')
  await page.locator('.switch').click()
  await page.getByRole('button',{name:/Moka/}).click()
  await page.locator('[href="#fiches"]').click()
  await expect(page.locator('#preview')).toBeHidden()
  await setup(page,'CP','maths',['complement'],4,'0')
  await generate(page)
  await expect(page.locator('#stats')).toContainText('4 inédite(s)')
  expect((await records(page)).map(r=>r.key)).toEqual(['paper-v1','paper-v1'])
  const other = await context.newPage()
  await other.goto('/#parents')
  await other.getByRole('button',{name:'Supprimer Moka'}).click()
  await other.locator('#remove .danger').click()
  await expect(page.locator('#preview')).toBeHidden()
  expect((await records(page)).map(r=>r.profileId)).toEqual([before.active])
})

test('deux onglets ne comptent pas deux fois une nouveauté', async ({page,context}) => {
  await page.goto('/#parents')
  await create(page,'Lune')
  await page.waitForFunction(() => !!navigator.serviceWorker.controller)
  const other = await context.newPage()
  await Promise.all([page,other].map(async p=>{
    await open(p)
    await setup(p,'CP','maths',['complement'],10,'0')
  }))
  await Promise.all([page,other].map(generate))
  const stats = await Promise.all([page,other].map(p=>p.locator('#stats').innerText()))
  expect(stats.filter(s=>s.includes('dont 10 inédite(s)'))).toHaveLength(1)
  expect(stats.filter(s=>s.includes('dont 0 inédite(s)'))).toHaveLength(1)
  expect(Object.values((await records(page))[0].value)).toEqual(Array(10).fill(2))
})
