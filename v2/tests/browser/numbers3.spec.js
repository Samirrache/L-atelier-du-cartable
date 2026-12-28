import { readFile } from 'node:fs/promises'
import { PDFDocument } from 'pdf-lib'
import { test, expect } from '@playwright/test'
import { start } from './start.js'

async function offline(page) {
  await page.goto('/')
  await page.waitForFunction(()=>!!navigator.serviceWorker.controller)
  await page.context().setOffline(true)
  await page.evaluate(()=>{Math.random=()=>0})
}
const validate = page => page.getByRole('button',{name:'Valider ma réponse'})

test('13C.1 · leçon, fraction accessible puis évaluation hors connexion',async({page})=>{
  await page.setViewportSize({width:360,height:900})
  await offline(page)
  await page.goto('/#lecons')
  await page.selectOption('#library [name=grade]','CM1')
  await page.getByRole('button',{name:'Lire et représenter des fractions',exact:true}).click()
  await expect(page.locator('#library article')).toContainText('Le dénominateur indique')
  await start(page,'practice','CM1',['fractionsecritures'],0)
  await expect(page.getByRole('img',{name:/quatre parts|4 parts/})).toBeVisible()
  await page.locator('#session-stage input[name=answer]').fill('2 / 8')
  await validate(page).press('Enter')
  await expect(page.locator('.session-score strong')).toHaveText('1 / 1')
  await start(page,'assessment','6e',['proportionnalitecycle3'],0)
  await expect(page.locator('#session-stage')).not.toContainText(/besoin d’aide|Indice/)
  await page.locator('#session-stage input[name=answer]').fill('oui')
  await validate(page).press('Enter')
  await expect(page.locator('.session-score strong')).toHaveText('20 / 20')
  expect(await page.pageErrors()).toEqual([])
})

test('13C.1 · fiches A4 et corrigés distincts du CM1 à la 6e',async({page})=>{
  await offline(page)
  await page.goto('/#fiches')
  const samples=[
    ['CM1',['fractionsecritures','operationscycle3','proportionnalitecycle3']],
    ['CM2',['ecrituresdecimales','operationscycle3','problemescycle3']],
    ['6e',['fractionsecritures','ecrituresdecimales','proportionnalitecycle3']],
  ]
  for(const [grade,ids] of samples) {
    if(grade==='6e') await page.evaluate(()=>{Math.random=()=>0.84})
    await page.selectOption('#paper-grade',grade)
    await page.selectOption('#paper-subject','maths')
    for (const box of await page.locator('#topics :checked').all()) await box.uncheck()
    for (const id of ids) await page.locator('#topics [value='+id+']').check()
    await page.selectOption('#difficulty','1')
    await page.fill('#amount','3')
    await page.click('#builder button')
    await expect(page.locator('#preview')).toBeVisible()
    await page.getByText('Personnaliser l’en-tête facultatif',{exact:true}).click()
    await page.fill('#paper-title','Nombres, calcul et problèmes · '+grade)
    for (const [mode,label] of [['sheet','Fiche'],['answers','Corrigé']]) {
      await page.selectOption('#mode',mode)
      await expect(page.locator('#pages')).toContainText(label)
      if(mode==='sheet') await expect(page.locator('#pages')).not.toContainText('Corrigé')
      const download=page.waitForEvent('download')
      await page.click('#pdf')
      const path=test.info().outputPath(grade+'-'+mode+'.pdf')
      await (await download).saveAs(path)
      const pdf=await PDFDocument.load(await readFile(path))
      expect(pdf.getPageCount()).toBeGreaterThanOrEqual(1)
      for(const item of pdf.getPages()) {
        expect(Math.round(item.getWidth())).toBe(595)
        expect(Math.round(item.getHeight())).toBe(842)
      }
      test.info().attachments.push({name:grade+' '+label,path,contentType:'application/pdf'})
    }
    await page.getByText('Personnaliser l’en-tête facultatif',{exact:true}).click()
  }
  expect(await page.pageErrors()).toEqual([])
})
