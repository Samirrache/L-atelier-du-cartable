import { test,expect } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'
import { readFile } from 'node:fs/promises'
import { PDFDocument } from 'pdf-lib'
import { open } from './voices.js'
import { start } from './start.js'
import { create } from './family.js'

test.use({viewport:{width:360,height:800},locale:'fr-FR',hasTouch:true,reducedMotion:'reduce'})
test.afterEach(async({page})=>{
  expect(await page.pageErrors()).toEqual([])
  expect(await page.evaluate(()=>!!window.unsafe)).toBe(false)
})
const folder='test-results/13b1/'
const button=(page,name)=>page.getByRole('button',{name,exact:true})
const answer=p=>button(p,'Valider ma réponse')
async function check(page,id,selector='#session-stage') {
  await page.evaluate(()=>document.fonts.ready)
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true)
  const audit=await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa']).analyze()
  expect(audit.violations.map(v=>[v.id,v.nodes.map(n=>n.target)])).toEqual([])
  await page.locator(selector).evaluate(el=>el.scrollIntoView({block:'center'}))
  await page.locator(selector).screenshot({path:folder+id+'.png'})
}

const field=p=>p.locator('#session-stage [name=answer]')
test('CP · construire une collection au clavier et au toucher',async({page})=>{
  await open(page)
  await page.setViewportSize({width:320,height:1350})
  await page.evaluate(()=>{Math.random=()=>0.07})
  await start(page,'learning','CP',['collections'],0)
  await expect(page.locator('#session-prompt')).toContainText('18 jetons')
  await button(page,'Ajouter 1 jeton').tap()
  await button(page,'Ajouter 1 jeton').press('Enter')
  await expect(field(page)).toHaveValue('2')
  await button(page,'J’ai besoin d’aide').click()
  await check(page,'CP-jetons')
  await field(page).fill('8')
  await answer(page).click()
  await expect(page.locator('#session-stage .explanation')).toContainText('18 − 10 = 8')
})

test('CE1 · fraction manipulée hors réseau, écriture équivalente',async({page})=>{
  await open(page)
  await page.setViewportSize({width:768,height:1220})
  await page.evaluate(()=>{Math.random=()=>0})
  await start(page,'practice','CE1',['lirepart'],2)
  await button(page,'Ajouter 1 part').press('Enter')
  await expect(field(page)).toHaveValue('1/8')
  await check(page,'CE1-bande')
  await field(page).fill('2/16')
  await answer(page).click()
  await expect(page.locator('.session-score strong')).toHaveText('1 / 1')
})

test('CE2 · évaluation, lignes de calcul hors connexion et reprise exacte',async({page})=>{
  await open(page)
  await page.setViewportSize({width:390,height:1400})
  await page.goto('/#parents')
  await create(page,'Lune','CE2')
  await page.evaluate(()=>{Math.random=()=>0})
  await start(page,'assessment','CE2',['multipose'],2)
  const notes=page.locator('#session-stage [name=work]')
  await expect(page.locator('#session-prompt')).toContainText('103 × 11')
  await notes.first().fill('103')
  await notes.last().fill('1030')
  await field(page).fill('11')
  await expect(page.locator('.pause-note')).toContainText('Brouillon enregistré')
  await page.reload()
  await button(page,'Reprendre la séance').click()
  await expect(notes.first()).toHaveValue('103')
  await expect(notes.last()).toHaveValue('1030')
  await expect(field(page)).toHaveValue('11')
  await expect(page.locator('#session-stage')).not.toContainText(/Indice|besoin d’aide|1133|corrigé|leçon/)
  await check(page,'CE2-reprise')
  await field(page).fill('1133')
  await answer(page).click()
  await expect(page.locator('.session-score strong')).toHaveText('20 / 20')
})

test('CE2 · leçon et problème en trois étapes sur ordinateur',async({page})=>{
  await open(page)
  await page.setViewportSize({width:1200,height:1650})
  await page.goto('/#lecons')
  await page.selectOption('#library [name=grade]','CE2')
  await button(page,'Des parts égales').click()
  await check(page,'CE2-lecon','#library article')
  await start(page,'learning','CE2',['mixte'],2)
  await button(page,'Résoudre par étapes').click()
  await check(page,'CE2-probleme')
})

test('fiches et corrigés séparés A4 des trois classes en mode avion',async({page})=>{
  await open(page)
  await page.goto('/#fiches')
  for (const [grade,ids] of [
    ['CP',['collections','ordinal','dizaine','etapes','lots']],
    ['CE1',['bornes','lirepart','calculpart','retrait','mixte']],
    ['CE2',['multipose','comparerpart','distribuer','combinaisons','mixte']],
  ]) {
    await page.selectOption('#paper-grade',grade)
    await page.selectOption('#paper-subject','maths')
    for (const box of await page.locator('#topics :checked').all()) await box.uncheck()
    for (const id of ids) await page.locator('#topics [value='+id+']').check()
    await page.selectOption('#difficulty','2')
    await page.fill('#amount','15')
    await page.click('#builder button')
    await expect(page.locator('#preview')).toBeVisible()
    for (const mode of ['sheet','answers']) {
      await page.selectOption('#mode',mode)
      await expect(page.locator('#pages')).toContainText(mode==='sheet'?'Fiche':'Corrigé')
      const download=page.waitForEvent('download')
      await page.click('#pdf')
      const path=folder+grade+(mode==='sheet'?'-fiche':'-corrige')+'.pdf'
      await (await download).saveAs(path)
      const pdf=await PDFDocument.load(await readFile(path))
      expect(pdf.getPageCount()).toBeGreaterThan(1)
      for (const item of pdf.getPages()) {
        expect(Math.round(item.getWidth())).toBe(595)
        expect(Math.round(item.getHeight())).toBe(842)
      }
    }
  }
})

test('CE2 · comparer au clavier en thème sombre à 200 % sur 320 px',async({page})=>{
  await open(page)
  await page.setViewportSize({width:320,height:900})
  await page.evaluate(()=>{Math.random=()=>0})
  await start(page,'assessment','CE2',['bornes'],2)
  await page.click('#display-options')
  await page.selectOption('#accessibility [name=theme]','dark')
  await page.selectOption('#accessibility [name=size]','200')
  await page.click('#display-close')
  await button(page,'Égal à').press('Enter')
  await expect(field(page)).toHaveValue('=')
  await expect(field(page)).toBeFocused()
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320)
  await answer(page).click()
  await expect(page.locator('.session-score strong')).toHaveText('20 / 20')
})
