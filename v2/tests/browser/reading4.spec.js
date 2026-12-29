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

test('13D.5 · source de lecture et variante exacte hors connexion',async({page})=>{
  await page.setViewportSize({width:360,height:850})
  await openOffline(page)
  await runExample(page,'5e','lecturescollege',0,q=>q.answer==='sur le banc','practice')
  await expect(page.locator('#session-stage')).toContainText('La clé du saule')
  await page.locator('#session-stage input[name=answer]').fill('sur un banc')
  await page.getByRole('button',{name:'Valider ma réponse'}).press('Enter')
  await expect(page.locator('.session-score strong')).toHaveText('1 / 1')
  await runExample(page,'3e','lecturescollege',2,q=>q.data.textId==='voix-imprimees'&&q.data.model==='sources','assessment')
  await expect(page.locator('#session-stage')).toContainText('Deux documents sur le tract')
  await expect(page.locator('#session-stage')).not.toContainText(/Indice|Réponse attendue/)
  await expect(page.locator('#session-stage')).not.toContainText('Le contexte historique est donné par la notice.')
  await page.getByRole('radio',{name:'une scène inventée fait imaginer un risque réel lié à la diffusion clandestine',exact:true}).check()
  await page.getByRole('button',{name:'Valider ma réponse'}).press('Enter')
  await expect(page.locator('.session-score strong')).toHaveText('20 / 20')
  expect(await page.pageErrors()).toEqual([])
})

test('13D.5 · lecture de leçon et feuille d’écoute sans texte adulte apparent',async({page},testInfo)=>{
  await openOffline(page)
  await page.goto('/#lecons')
  await page.selectOption('#library [name=grade]','4e')
  await page.selectOption('#library [name=subject]','francais')
  await page.getByRole('button',{name:'Comprendre et interpréter des textes au collège',exact:true}).press('Enter')
  await expect(page.getByRole('heading',{name:'Comprendre et interpréter des textes au collège',exact:true})).toBeFocused()
  await page.getByRole('button',{name:'Toutes mes leçons',exact:true}).press('Enter')
  await page.getByRole('button',{name:'Écouter un reportage lu en 4e',exact:true}).press('Enter')
  const article=page.locator('#library article')
  await expect(article.locator('h3')).toBeFocused()
  await expect(article.locator('details .literacy-model')).toBeHidden()
  await article.locator('summary').press('Enter')
  await expect(article.locator('details')).toContainText('sans note automatique')
  await page.emulateMedia({media:'print'})
  await expect(article.locator('details')).toBeHidden()
  await expect(article.locator('.literacy-adult-print')).toBeVisible()
  expect((await PDFDocument.load(await page.pdf({format:'A4',path:testInfo.outputPath('Atelier-ecoute-A4.pdf')}))).getPageCount()).toBe(2)
  expect(await page.pageErrors()).toEqual([])
})
