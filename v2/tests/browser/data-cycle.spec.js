import { readFile } from 'node:fs/promises'
import { PDFDocument } from 'pdf-lib'
import { expect,test } from '@playwright/test'
import { catalogue } from '../../src/content/catalogue.js'
import { bank } from '../../src/engine/sheet.js'
import { start } from './start.js'

async function offline(page){
  await page.goto('/')
  await page.waitForFunction(()=>!!navigator.serviceWorker.controller)
  await page.context().setOffline(true)
}
test('13C.3 · chemin équivalent en évaluation et atelier de données hors connexion',async({page})=>{
  await page.setViewportSize({width:360,height:900})
  await offline(page)
  const topic=catalogue('6e').find(t=>t.id==='instructionscycle3')
  const rows=bank(topic,1)
  const index=rows.findIndex(q=>q.data.model==='path'&&q.data.input[3].length>0)
  expect(index).toBeGreaterThanOrEqual(0)
  await page.evaluate(value=>{Math.random=()=>value},(index+.5)/rows.length)
  await start(page,'assessment','6e',['instructionscycle3'],1)
  const stage=page.locator('#session-stage')
  await expect(stage.getByRole('img',{name:/Cases interdites/})).toBeVisible()
  await expect(stage).not.toContainText(/besoin d’aide|Indice/)
  const variant=rows[index].answer.split(' ; ').reverse().join(', ')
  await stage.locator('input[name=answer]').fill(variant)
  await page.getByRole('button',{name:'Valider ma réponse'}).press('Enter')
  await expect(page.locator('.session-score strong')).toHaveText('20 / 20')
  await page.goto('/#lecons')
  await page.selectOption('#library [name=grade]','6e')
  await page.getByRole('button',{name:'Planifier et conduire une enquête de mesure',exact:true}).click()
  await expect(page.locator('#library article')).toContainText('sans note automatique')
  await expect(page.getByRole('button',{name:'Imprimer en A4'})).toBeVisible()
  expect(await page.pageErrors()).toEqual([])
})

test('13C.3 · tableaux lisibles et fiches A4 avec corrigés du CM1 à la 6e',async({page})=>{
  await offline(page)
  await page.goto('/#fiches')
  const grades=['CM1','CM2','6e']
  for(const grade of grades){
    const ids=['donneescycle3','probabilitescycle3',...(grade==='6e'?['instructionscycle3']:[])]
    await page.evaluate(()=>{Math.random=()=>.61})
    await page.selectOption('#paper-grade',grade)
    await page.selectOption('#paper-subject','maths')
    for(const input of await page.locator('#topics :checked').all()) await input.uncheck()
    for(const id of ids) await page.locator('#topics [value='+id+']').check()
    await page.selectOption('#difficulty','1')
    await page.fill('#amount',String(ids.length))
    await page.click('#builder button')
    await expect(page.locator('#preview')).toBeVisible()
    await page.selectOption('#mode','sheet')
    await expect(page.locator('#pages')).not.toContainText('Corrigé')
    await page.selectOption('#mode','both')
    await expect(page.locator('#pages')).toContainText('Corrigé')
    const download=page.waitForEvent('download')
    await page.click('#pdf')
    const path=test.info().outputPath(grade+'.pdf')
    await (await download).saveAs(path)
    const pdf=await PDFDocument.load(await readFile(path))
    expect(pdf.getPageCount()).toBeGreaterThanOrEqual(2)
    for(const item of pdf.getPages()){
      expect(Math.round(item.getWidth())).toBe(595)
      expect(Math.round(item.getHeight())).toBe(842)
    }
  }
  expect(await page.pageErrors()).toEqual([])
})
