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
}

test('13D.4 · graphie admise et conjugaison en évaluation hors connexion',async({page})=>{
  await page.setViewportSize({width:360,height:850})
  await openOffline(page)
  await runExample(page,'4e','motsencontexte',1,q=>q.answer==='événement','practice')
  await page.locator('#session-stage input[name=answer]').fill('évènement')
  await page.getByRole('button',{name:'Valider ma réponse'}).press('Enter')
  await expect(page.locator('.session-score strong')).toHaveText('1 / 1')
  await runExample(page,'3e','tempsetdiscours',2,q=>q.answer==='eût fallu','assessment')
  await expect(page.locator('#session-stage')).toContainText('plus-que-parfait du subjonctif')
  await expect(page.locator('#session-stage')).not.toContainText(/Indice|Réponse attendue/)
  await page.locator('#session-stage input[name=answer]').fill('eût fallu')
  await page.getByRole('button',{name:'Valider ma réponse'}).press('Enter')
  await expect(page.locator('.session-score strong')).toHaveText('20 / 20')
  expect(await page.pageErrors()).toEqual([])
})

test('13D.4 · transcription au clavier et repères adultes sur une page distincte',async({page})=>{
  await openOffline(page)
  await page.goto('/#lecons')
  await page.selectOption('#library [name=grade]','4e')
  await page.selectOption('#library [name=subject]','francais')
  await page.getByRole('button',{name:'Ponctuer et rapporter des paroles',exact:true}).press('Enter')
  await expect(page.getByRole('heading',{name:'Ponctuer et rapporter des paroles',exact:true})).toBeFocused()
  await page.getByRole('button',{name:'Toutes mes leçons',exact:true}).press('Enter')
  await page.getByRole('button',{name:'Transformer une transcription en texte rédigé',exact:true}).press('Enter')
  const article=page.locator('#library article')
  await expect(article.locator('h3')).toBeFocused()
  await expect(article.locator('details .literacy-model')).toBeHidden()
  await article.locator('summary').press('Enter')
  await expect(article.locator('details')).toContainText('sans note automatique')
  await page.emulateMedia({media:'print'})
  await expect(article.locator('details')).toBeHidden()
  await expect(article.locator('.literacy-adult-print')).toBeVisible()
  expect((await PDFDocument.load(await page.pdf({format:'A4'}))).getPageCount()).toBe(2)
  expect(await page.pageErrors()).toEqual([])
})
