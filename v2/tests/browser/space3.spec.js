import { readFile } from 'node:fs/promises'
import { PDFDocument } from 'pdf-lib'
import { expect, test } from '@playwright/test'
import { catalogue } from '../../src/content/catalogue.js'
import { bank } from '../../src/engine/sheet.js'
import { start } from './start.js'

async function offline(page) {
  await page.goto('/')
  await page.waitForFunction(()=>!!navigator.serviceWorker.controller)
  await page.context().setOffline(true)
}
const stage=page=>page.locator('#session-stage')

test('13C.2 · rapporteur accessible en évaluation et atelier avec instruments hors connexion',async({page})=>{
  await page.setViewportSize({width:360,height:900})
  await offline(page)
  const topic=catalogue('6e').find(t=>t.id==='anglescycle3')
  const rows=bank(topic,0)
  const index=rows.findIndex(q=>q.data.model==='protractor')
  await page.evaluate(value=>{Math.random=()=>value},(index+.5)/rows.length)
  await start(page,'assessment','6e',['anglescycle3'],0)
  await expect(stage(page).getByRole('img',{name:/Rapporteur avec zéro à droite/})).toBeVisible()
  await expect(stage(page)).not.toContainText(/besoin d’aide|Indice/)
  await stage(page).locator('input[name=answer]').fill(rows[index].answer+' °')
  await page.getByRole('button',{name:'Valider ma réponse'}).press('Enter')
  await expect(page.locator('.session-score strong')).toHaveText('20 / 20')
  await page.goto('/#lecons')
  await page.selectOption('#library [name=grade]','6e')
  await page.getByRole('button',{name:'Reporter, mesurer et construire',exact:true}).click()
  await expect(page.locator('#library article')).toContainText('sans note automatique')
  await expect(page.getByRole('button',{name:'Imprimer en A4'})).toBeVisible()
  expect(await page.pageErrors()).toEqual([])
})

test('13C.2 · fiches illustrées et corrigés A4 du CM1 à la 6e',async({page})=>{
  await offline(page)
  await page.goto('/#fiches')
  const samples=[
    ['CM1',['contourscycle3','airescycle3','tempscycle3'],.15],
    ['CM2',['unitescycle3','anglescycle3','symetriecycle3'],.82],
    ['6e',['contourscycle3','anglescycle3','solidescycle3'],.75],
  ]
  for(const [grade,ids,seed] of samples){
    await page.evaluate(value=>{Math.random=()=>value},seed)
    await page.selectOption('#paper-grade',grade)
    await page.selectOption('#paper-subject','maths')
    for(const input of await page.locator('#topics :checked').all()) await input.uncheck()
    for(const id of ids) await page.locator('#topics [value='+id+']').check()
    await page.selectOption('#difficulty','1')
    await page.fill('#amount','3')
    await page.click('#builder button')
    await expect(page.locator('#preview')).toBeVisible()
    await page.selectOption('#mode','sheet')
    await expect(page.locator('#pages')).not.toContainText('Corrigé')
    await page.selectOption('#mode','answers')
    await expect(page.locator('#pages')).toContainText('Corrigé')
    await page.selectOption('#mode','both')
    const download=page.waitForEvent('download')
    await page.click('#pdf')
    const path=test.info().outputPath(grade+'.pdf')
    await (await download).saveAs(path)
    const doc=await PDFDocument.load(await readFile(path))
    expect(doc.getPageCount()).toBeGreaterThanOrEqual(2)
    for(const sheet of doc.getPages()){
      expect(Math.round(sheet.getWidth())).toBe(595)
      expect(Math.round(sheet.getHeight())).toBe(842)
    }
    test.info().attachments.push({name:grade+' · fiche et corrigé A4',path,contentType:'application/pdf'})
  }
  expect(await page.pageErrors()).toEqual([])
})
