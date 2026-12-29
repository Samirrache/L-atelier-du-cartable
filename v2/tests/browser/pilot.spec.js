import { test,expect } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'
import { readFile } from 'node:fs/promises'
import { PDFDocument } from 'pdf-lib'
import { open } from './voices.js'
import { start } from './start.js'
import { create } from './family.js'

test.use({viewport:{width:360,height:800},locale:'fr-FR',hasTouch:true,reducedMotion:'reduce'})
test.afterEach(async({page})=>{
  expect(await page.pageErrors()).toEqual([])
  expect(await page.evaluate(()=>!!window.unsafe)).toBe(false)
})
const folder='test-results/pilote/'
const button=(page,name)=>page.getByRole('button',{name,exact:true})
const listen=p=>button(p,'Écouter le message').tap()
const confirm=p=>button(p,'J’ai entendu le message')
const answer=p=>button(p,'Valider ma réponse')
const finish=p=>p.evaluate(()=>{for(let i=0;i<8 && window.nowSpeaking;i++) window.finish()})
async function check(page,id,selector='#session-stage') {
  await page.evaluate(()=>document.fonts.ready)
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true)
  const audit=await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa']).analyze()
  expect(audit.violations.map(v=>[v.id,v.nodes.map(n=>n.target)])).toEqual([])
  await page.locator(selector).evaluate(el=>el.scrollIntoView({block:'center'}))
  await page.locator(selector).screenshot({path:folder+id+'.png'})
}

for (const [mode,grade,width] of [['learning','CP',320],['practice','CE1',768],['assessment','CE2',390]]) {
  test('écoute hors ligne, arrêt, confirmation et reprise · '+mode,async({page})=>{
    await page.setViewportSize({width,height:1100})
    await open(page)
    await page.goto('/#parents')
    await create(page,'Brume',grade)
    await start(page,mode,grade,['audio'],2)
    const radios=page.locator('#session-stage [name=answer]')
    await expect(answer(page)).toBeDisabled()
    await listen(page)
    await expect(page.locator('#session-stage')).not.toContainText(await page.evaluate(()=>window.log[0].text))
    await button(page,'Arrêter').click()
    await expect(confirm(page)).toBeHidden()
    await listen(page)
    await finish(page)
    await expect(answer(page)).toBeDisabled()
    await confirm(page).press('Enter')
    await radios.first().press('Space')
    await expect(page.locator('.pause-note')).toContainText('Brouillon enregistré')
    await page.reload()
    await button(page,'Reprendre la séance').click()
    await expect(answer(page)).toBeDisabled()
    await expect(radios.first()).toBeHidden()
    await listen(page)
    await finish(page)
    await confirm(page).tap()
    await expect(radios.first()).toBeChecked()
    await expect(radios.first()).toBeFocused()
    if (mode==='assessment') {
      await expect(page.locator('#session-stage')).not.toContainText(/Indice|besoin d’aide|Message :|corrigé|leçon/)
      await check(page,'ecoute')
    } else await expect(button(page,'J’ai besoin d’aide')).toBeVisible()
    await answer(page).click()
    await expect(page.locator('#session-stage .explanation')).toContainText('Message :')
  })
}

test('sans voix française locale, aucun déblocage, repli sur papier',async({page})=>{
  await open(page,'remote')
  await start(page,'practice','CP',['audio'])
  await listen(page)
  await expect(page.locator('.speech-status')).toContainText('un adulte')
  await expect(answer(page)).toBeDisabled()
  await expect(confirm(page)).toBeHidden()
  expect(await page.evaluate(()=>window.log)).toEqual([])
  await page.evaluate(()=>window.install())
  await button(page,'Lire').click()
  await page.evaluate(()=>window.nowSpeaking.onerror())
  await expect(confirm(page)).toBeHidden()
  await expect(answer(page)).toBeDisabled()
})

test('leçon du bus manipulable et analyse au clavier hors connexion',async({page})=>{
  await open(page)
  await page.goto('/#lecons')
  await page.selectOption('#library [name=grade]','CP')
  await button(page,'Problème du bus').click()
  await button(page,'Faire descendre').tap()
  await expect(page.locator('.lesson-counters')).toContainText('6 enfants')
  await button(page,'Faire monter').press('Enter')
  await expect(page.locator('.lesson-counters')).toContainText('7 enfants')
  await page.setViewportSize({width:390,height:1900})
  await check(page,'bus','#library article')
  await page.setViewportSize({width:768,height:1080})
  await start(page,'learning','CE1',['analyse'])
  await check(page,'grammaire')
  await page.locator('#session-stage [name=answer]').first().press('Space')
  await answer(page).press('Enter')
  await expect(page.locator('#session-stage .explanation')).toContainText('groupe sujet')
})

test('trois fiches A4 hors ligne, message réservé au support adulte',async({page})=>{
  await open(page)
  await page.goto('/#fiches')
  for (const [grade,id] of [['CP','trajet'],['CE1','analyse'],['CE2','audio']]) {
    await page.selectOption('#paper-grade',grade)
    await page.selectOption('#paper-subject',id==='trajet'?'maths':'francais')
    for (const box of await page.locator('#topics :checked').all()) await box.uncheck()
    await page.locator('#topics [value='+id+']').check()
    await page.selectOption('#difficulty','2')
    await page.fill('#amount','3')
    await page.click('#builder button')
    await expect(page.locator('#preview')).toBeVisible()
    for (const mode of ['sheet','answers']) {
      await page.selectOption('#mode',mode)
      const pages=page.locator('#pages')
      await expect(pages).toContainText(mode==='sheet'?'Fiche':'Corrigé')
      if (id==='audio') {
        await expect(pages).toContainText('Un adulte')
        expect((await pages.textContent()).includes('Message :')).toBe(mode==='answers')
      }
      const download=page.waitForEvent('download')
      await page.click('#pdf')
      const file=await download
      const path=folder+grade+'-'+mode+'.pdf'
      await file.saveAs(path)
      const pdf=await PDFDocument.load(await readFile(path))
      for (const item of pdf.getPages()) {
        expect(Math.round(item.getWidth())).toBe(595)
        expect(Math.round(item.getHeight())).toBe(842)
      }
    }
  }
})
