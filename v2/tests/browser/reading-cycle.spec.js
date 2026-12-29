import { readFile } from 'node:fs/promises'
import { PDFDocument } from 'pdf-lib'
import { expect,test } from '@playwright/test'
import { bank } from '../../src/engine/sheet.js'
import { catalogue } from '../../src/content/catalogue.js'
import { start } from './start.js'

async function offline(page){
  await page.goto('/')
  await page.waitForFunction(()=>!!navigator.serviceWorker.controller)
  await page.context().setOffline(true)
}

test('13C.5 · lire, saisir une variante et retrouver le texte dans le corrigé hors ligne',async({page})=>{
  await page.setViewportSize({width:360,height:850})
  await offline(page)
  const topic=catalogue('CM1').find(t=>t.id==='lecturescycle')
  const rows=bank(topic,0)
  const index=rows.findIndex(q=>q.answer==='du marché')
  expect(index).toBeGreaterThanOrEqual(0)
  await page.evaluate(value=>{Math.random=()=>value},(index+.5)/rows.length)
  await start(page,'assessment','CM1',['lecturescycle'],0)
  const stage=page.locator('#session-stage')
  const support=stage.getByRole('region',{name:'Texte à lire'})
  await expect(support).toContainText('La lanterne du pont')
  await expect(support).toContainText('Au retour du marché')
  await expect(stage).not.toContainText(/Indice|Réponse attendue/)
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(360)
  await stage.locator('input[name=answer]').fill('le marché')
  await page.getByRole('button',{name:'Valider ma réponse'}).press('Enter')
  await expect(stage.locator('.session-score strong')).toHaveText('20 / 20')
  await expect(stage.locator('.session-correction').getByRole('region',{name:'Texte à lire'})).toBeVisible()
  expect(await page.pageErrors()).toEqual([])
})

test('13C.5 · l’enfant ouvre la fiche d’écoute sans voir le texte réservé et l’adulte imprime à part',async({page})=>{
  await offline(page)
  await page.goto('/#lecons')
  await page.selectOption('#library [name=grade]','6e')
  await page.selectOption('#library [name=subject]','francais')
  await page.getByRole('button',{name:'Écouter un message lu par un adulte',exact:true}).press('Enter')
  const card=page.locator('#library article')
  await expect(card).toContainText('Demande à un adulte de lire le message hors de ta vue')
  const studentPhrase=card.getByText('Écoute en cherchant la date de réouverture',{exact:false})
  await expect(studentPhrase).toBeVisible()
  const details=card.locator('details')
  await expect(details).not.toHaveJSProperty('open',true)
  await expect(details.getByText('Chronique fictive.',{exact:false})).not.toBeVisible()
  await expect(card.getByRole('button',{name:/Écouter/})).toHaveCount(0)
  await details.locator('summary').press('Enter')
  await expect(details.getByText('Chronique fictive.',{exact:false})).toBeVisible()
  await expect(details.getByText('Observation et retour de l’adulte, sans note automatique.')).toBeVisible()
  await page.emulateMedia({media:'print'})
  await expect(details).not.toBeVisible()
  await expect(card.locator('.literacy-adult-print')).toBeVisible()
  const printed=await PDFDocument.load(await page.pdf({format:'A4'}))
  expect(printed.getPageCount()).toBe(2)
  expect(await page.pageErrors()).toEqual([])
})

test('13C.5 · les textes et corrigés s’exportent sur pages distinctes en A4 hors ligne',async({page})=>{
  await offline(page)
  await page.goto('/#fiches')
  for(const grade of ['CM1','CM2','6e']){
    await page.selectOption('#paper-grade',grade)
    await page.selectOption('#paper-subject','francais')
    for(const input of await page.locator('#topics :checked').all()) await input.uncheck()
    for(const id of ['lecturescycle','ecritscycle']) await page.locator('#topics [value='+id+']').check()
    await page.selectOption('#difficulty','1')
    await page.fill('#amount','2')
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
