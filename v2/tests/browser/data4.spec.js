import { test,expect } from '@playwright/test'
import { PDFDocument } from 'pdf-lib'
import { catalogue } from '../../src/content/catalogue.js'
import { bank } from '../../src/engine/sheet.js'
import { start } from './start.js'

async function openOffline(page) {
  await page.goto('/')
  await page.waitForFunction(()=>!!navigator.serviceWorker.controller)
  await page.context().setOffline(true)
}
async function runExample(page,grade,id,level,pick,mode) {
  const questions=bank(catalogue(grade).find(t=>t.id===id),level)
  const index=questions.findIndex(pick)
  expect(index).toBeGreaterThanOrEqual(0)
  await page.evaluate(random=>{Math.random=()=>random},(index+.5)/questions.length)
  await start(page,mode,grade,[id],level)
  return questions[index]
}

test('13D.3 · réponse équivalente et histogramme gradué hors connexion',async({page})=>{
  await page.setViewportSize({width:360,height:850})
  await openOffline(page)
  await runExample(page,'5e','hasardcycle4',1,q=>q.data.model==='chance'&&q.data.input[0]===2*q.data.input[1],'practice')
  await page.locator('#session-stage input[name=answer]').fill('50 %')
  await page.getByRole('button',{name:'Valider ma réponse'}).press('Enter')
  await expect(page.locator('.session-score strong')).toHaveText('1 / 1')
  const histogram=await runExample(page,'3e','statistiquescycle4',1,q=>q.data.model==='histogram','assessment')
  await expect(page.getByRole('img',{name:/Histogramme de durées.*effectifs part de zéro.*même amplitude/})).toBeVisible()
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(360)
  await expect(page.locator('#session-stage')).not.toContainText(/Indice|Réponse attendue/)
  await page.locator('#session-stage input[name=answer]').fill(histogram.answer)
  await page.getByRole('button',{name:'Valider ma réponse'}).press('Enter')
  await expect(page.locator('.session-score strong')).toHaveText('20 / 20')
  expect(await page.pageErrors()).toEqual([])
})

test('13D.3 · atelier de programmation au clavier, repères adultes séparés à l’impression',async({page})=>{
  await openOffline(page)
  await page.goto('/#lecons')
  await page.selectOption('#library [name=grade]','4e')
  await page.getByRole('button',{name:'Déclencher, tester et corriger un programme',exact:true}).press('Enter')
  const article=page.locator('#library article')
  await expect(article.locator('h3')).toBeFocused()
  await expect(article.locator('details .literacy-model')).toBeHidden()
  await article.locator('summary').press('Enter')
  await expect(article.locator('details')).toContainText('sans note automatique')
  await page.emulateMedia({media:'print'})
  await expect(article.locator('details')).toBeHidden()
  await expect(article.locator('.literacy-adult-print')).toBeVisible()
  const pdf=await PDFDocument.load(await page.pdf({format:'A4'}))
  expect(pdf.getPageCount()).toBe(2)
  expect(await page.pageErrors()).toEqual([])
})
