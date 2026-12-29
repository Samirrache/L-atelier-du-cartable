import { test,expect } from '@playwright/test'
import { catalogue } from '../../src/content/catalogue.js'
import { bank } from '../../src/engine/sheet.js'
import { start } from './start.js'

async function openOffline(page) {
  await page.goto('/')
  await page.waitForFunction(()=>!!navigator.serviceWorker.controller)
  await page.context().setOffline(true)
}

async function draw(page,grade,id,level,model) {
  const questions=bank(catalogue(grade).find(topic=>topic.id===id),level)
  const index=questions.findIndex(q=>q.data.model===model)
  expect(index).toBeGreaterThanOrEqual(0)
  await page.evaluate(random=>{Math.random=()=>random},(index+.5)/questions.length)
  return questions[index]
}

test('13D.1 · droite graduée en 5e, équivalence et solutions de 3e hors connexion',async({page})=>{
  await page.setViewportSize({width:360,height:850})
  await openOffline(page)
  const fraction=await draw(page,'5e','rationnelscycle4',2,'axis')
  await start(page,'practice','5e',['rationnelscycle4'],2)
  await expect(page.getByRole('img',{name:/quatre intervalles égaux/})).toBeVisible()
  const [a,b]=fraction.answer.split('/').map(Number)
  await page.locator('#session-stage input[name=answer]').fill((a*2)+'/'+(b*2))
  await page.getByRole('button',{name:'Valider ma réponse'}).press('Enter')
  await expect(page.locator('.session-score strong')).toHaveText('1 / 1')
  const square=await draw(page,'3e','algebrecycle4',0,'squares')
  await start(page,'assessment','3e',['algebrecycle4'],0)
  await expect(page.locator('#session-stage')).not.toContainText(/Indice|Réponse attendue/)
  await page.locator('#session-stage input[name=answer]').fill(square.answer.split(' ; ').reverse().join(' ; '))
  await page.getByRole('button',{name:'Valider ma réponse'}).press('Enter')
  await expect(page.locator('.session-score strong')).toHaveText('20 / 20')
  expect(await page.pageErrors()).toEqual([])
})

test('13D.1 · atelier de preuve en 4e et corrigé adulte séparé',async({page})=>{
  await openOffline(page)
  await page.goto('/#lecons')
  await page.selectOption('#library [name=grade]','4e')
  await page.getByRole('button',{name:'Démontrer une égalité de fractions',exact:true}).press('Enter')
  const card=page.locator('#library article')
  await expect(card.locator('h3')).toBeFocused()
  await expect(card.locator('details .literacy-model')).toBeHidden()
  await card.locator('summary').press('Enter')
  await expect(card.locator('details')).toContainText('sans note automatique')
  await page.emulateMedia({media:'print'})
  await expect(card.locator('details')).toBeHidden()
  await expect(card.locator('.literacy-adult-print')).toBeVisible()
  expect(await page.pageErrors()).toEqual([])
})
