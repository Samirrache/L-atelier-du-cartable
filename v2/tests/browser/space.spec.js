import { test,expect } from '@playwright/test'
import { PDFDocument } from 'pdf-lib'
import { readFile } from 'node:fs/promises'
import { open } from './voices.js'
import { start } from './start.js'

test.use({viewport:{width:360,height:850},locale:'fr-FR',reducedMotion:'reduce'})
test.afterEach(async({page})=>expect(await page.pageErrors()).toEqual([]))

for(const [grade,id,response] of [['CP','regle','1 cm'],['CE1','cadran','1:00'],['CE2','tableau','3']]) {
  test(grade+' · '+id+' · lecture du dessin et correction hors ligne',async({page,context})=>{
    await open(page)
    await page.evaluate(()=>{Math.random=()=>0})
    await context.setOffline(true)
    await start(page,'assessment',grade,[id],0)
    const diagram=page.locator('#session-stage .diagram')
    await expect(diagram).toHaveAttribute('aria-label',/.+/)
    expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(360)
    await expect(page.locator('#session-stage .explanation')).toHaveCount(0)
    await page.fill('#session-stage [name=answer]',response)
    await page.getByRole('button',{name:'Valider ma réponse',exact:true}).click()
    await expect(page.locator('.session-score strong')).toHaveText('20 / 20')
  })
}

test('A4 · figures, cotes, symétrie, graphiques et corrigés séparés',async({page})=>{
  await open(page)
  await page.goto('/#fiches')
  await page.selectOption('#paper-grade','CE2')
  await page.selectOption('#paper-subject','maths')
  for (const box of await page.locator('#topics :checked').all()) await box.uncheck()
  for (const id of ['regle','tour','volumes','contours','miroir','barres','tableau','cadran']) {
    await page.locator('#topics [value='+id+']').check()
  }
  await page.selectOption('#difficulty','2')
  await page.fill('#amount','8')
  await page.click('#builder button')
  await expect(page.locator('#preview')).toBeVisible()
  for (const mode of ['sheet','answers']) {
    await page.selectOption('#mode',mode)
    await expect(page.locator('#pages')).toContainText(mode==='sheet'?'Fiche':'Corrigé')
    expect(await page.locator('#pages line').count()).toBeGreaterThan(100)
    const download=page.waitForEvent('download')
    await page.click('#pdf')
    const path='test-results/13b2/'+mode+'.pdf'
    await (await download).saveAs(path)
    const pdf=await PDFDocument.load(await readFile(path))
    expect(pdf.getPageCount()).toBeGreaterThan(1)
    for(const sheet of pdf.getPages()) {
      expect(Math.round(sheet.getWidth())).toBe(595)
      expect(Math.round(sheet.getHeight())).toBe(842)
    }
  }
})
