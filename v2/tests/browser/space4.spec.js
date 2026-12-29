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
async function runExample(page,grade,id,level,model,mode) {
  const questions=bank(catalogue(grade).find(t=>t.id===id),level)
  const index=questions.findIndex(q=>q.data.model===model)
  expect(index).toBeGreaterThanOrEqual(0)
  await page.evaluate(random=>{Math.random=()=>random},(index+.5)/questions.length)
  await start(page,mode,grade,[id],level)
  return questions[index]
}

test('13D.2 · symétrie sur repère puis Thalès en papillon hors connexion',async({page})=>{
  await page.setViewportSize({width:360,height:850})
  await openOffline(page)
  const axial=await runExample(page,'5e','transformationscycle4',2,'axial','practice')
  await expect(page.getByRole('img',{name:/Repère orthogonal.*Axe en diagonale/})).toBeVisible()
  await page.locator('#session-stage input[name=answer]').fill(axial.answer)
  await page.getByRole('button',{name:'Valider ma réponse'}).press('Enter')
  await expect(page.locator('.session-score strong')).toHaveText('1 / 1')
  const thales=await runExample(page,'3e','theoremescycle4',1,'intercept','assessment')
  await expect(page.getByRole('img',{name:/A est entre B et D.*sans échelle|sans échelle.*A est entre B et D/})).toBeVisible()
  await expect(page.locator('#session-stage')).not.toContainText(/Indice|Réponse attendue/)
  await page.locator('#session-stage input[name=answer]').fill(thales.answer+' cm')
  await page.getByRole('button',{name:'Valider ma réponse'}).press('Enter')
  await expect(page.locator('.session-score strong')).toHaveText('20 / 20')
  expect(await page.pageErrors()).toEqual([])
})

test('13D.2 · preuve de 4e au clavier et support adulte sur une page séparée',async({page})=>{
  await openOffline(page)
  await page.goto('/#lecons')
  await page.selectOption('#library [name=grade]','4e')
  await page.getByRole('button',{name:'Justifier un parallélisme en configuration emboîtée',exact:true}).press('Enter')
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
