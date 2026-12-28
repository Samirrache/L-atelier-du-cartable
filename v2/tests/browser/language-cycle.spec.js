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

test('13C.4 · variante écrite en évaluation et atelier avec un adulte hors connexion',async({page})=>{
  await page.setViewportSize({width:360,height:900})
  await offline(page)
  const topic=catalogue('CM1').find(t=>t.id==='phrasescycle')
  const rows=bank(topic,2)
  const index=rows.findIndex(q=>q.answer==='Est-ce que Lina ferme la porte ?')
  expect(index).toBeGreaterThanOrEqual(0)
  await page.evaluate(value=>{Math.random=()=>value},(index+.5)/rows.length)
  await start(page,'assessment','CM1',['phrasescycle'],2)
  const stage=page.locator('#session-stage')
  await expect(stage).toContainText('Pose une question pour savoir')
  await expect(stage).not.toContainText(/Indice|besoin d’aide/)
  await stage.locator('input[name=answer]').fill('Lina ferme-t-elle la porte?')
  await page.getByRole('button',{name:'Valider ma réponse'}).press('Enter')
  await expect(page.locator('.session-score strong')).toHaveText('20 / 20')
  await page.goto('/#lecons')
  await page.selectOption('#library [name=grade]','6e')
  await page.selectOption('#library [name=subject]','francais')
  await page.getByRole('button',{name:'Relire un récit bref avant de le partager',exact:true}).press('Enter')
  await expect(page.locator('#library article')).toContainText('sans note automatique')
  await expect(page.locator('#library article').getByRole('button',{name:/Écouter/})).toHaveCount(0)
  await expect(page.getByRole('button',{name:'Imprimer en A4'})).toBeVisible()
  expect(await page.pageErrors()).toEqual([])
})

test('13C.4 · sélection d’exercices et séparation des fiches et corrigés A4 hors ligne',async({page})=>{
  await offline(page)
  await page.goto('/#fiches')
  for(const grade of ['CM1','CM2','6e']){
    await page.selectOption('#paper-grade',grade)
    await page.selectOption('#paper-subject','francais')
    for(const input of await page.locator('#topics :checked').all()) await input.uncheck()
    for(const id of ['phrasescycle','accordscycle','verbescycle','lexiquecycle'])
      await page.locator('#topics [value='+id+']').check()
    await page.selectOption('#difficulty','1')
    await page.fill('#amount','4')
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
