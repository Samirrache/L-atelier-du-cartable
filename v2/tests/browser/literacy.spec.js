import { test,expect } from '@playwright/test'
import { PDFDocument } from 'pdf-lib'
import { readFile } from 'node:fs/promises'
import { open } from './voices.js'
import { start } from './start.js'

test.use({viewport:{width:360,height:880},locale:'fr-FR',reducedMotion:'reduce'})
test.afterEach(async({page})=>{
  expect(await page.pageErrors()).toEqual([])
  expect(await page.evaluate(()=>!!window.unsafe)).toBe(false)
})
const button=(page,name)=>page.getByRole('button',{name,exact:true})
const finish=page=>page.evaluate(()=>{for(let i=0;i<12 && window.nowSpeaking;i++) window.finish()})
const attempt=page=>button(page,'Valider ma réponse')
const confirm=page=>button(page,'J’ai entendu le message')
const input=page=>page.locator('#session-stage [name=answer]')
const folder='test-results/13b4'
async function verifyPDF(path) {
  const pdf=await PDFDocument.load(await readFile(path))
  for(const paper of pdf.getPages()) {
    expect(Math.abs(paper.getWidth()-595.28)).toBeLessThan(2)
    expect(Math.abs(paper.getHeight()-841.89)).toBeLessThan(2)
  }
  return pdf
}

test('13B.4 · CP · lire et repérer un lieu dans un récit',async({page})=>{
  await open(page)
  await page.evaluate(()=>{Math.random=()=>0})
  await start(page,'assessment','CP',['texteslus'],0)
  await expect(page.locator('#session-prompt')).toContainText('Le sac de Mila')
  await page.getByRole('radio',{name:'près du banc',exact:true}).check()
  await attempt(page).click()
  await expect(page.locator('.session-score strong')).toHaveText('20 / 20')
})

test('13B.4 · dictée hors ligne avec une voix locale simulée et sans affichage préalable du texte',async({page,baseURL,context})=>{
  const externals=[]
  context.on('request',r=>{if(new URL(r.url()).origin!==baseURL && /^https?:/.test(r.url()))externals.push(r.url())})
  await open(page)
  await page.evaluate(()=>{Math.random=()=>0})
  await start(page,'assessment','CP',['dicteescycle'],2)
  await expect(attempt(page)).toBeDisabled()
  await expect(input(page)).toBeHidden()
  await expect(page.locator('#session-stage')).not.toContainText('Le chat dort.')
  await button(page,'Écouter le message').click()
  await expect(confirm(page)).toBeHidden()
  await button(page,'Arrêter').click()
  await expect(confirm(page)).toBeHidden()
  await button(page,'Écouter le message').click()
  await finish(page)
  await expect(attempt(page)).toBeDisabled()
  await confirm(page).click()
  await expect(input(page)).toBeFocused()
  await input(page).fill('Le chat dort.')
  await attempt(page).click()
  await expect(page.locator('.session-score strong')).toHaveText('20 / 20')
  expect(externals).toEqual([])
  expect(await page.evaluate(()=>window.log.every(item=>item.voice==='Lou'))).toBe(true)
})

test('13B.4 · CE1 · message à écouter hors ligne avant les choix',async({page})=>{
  await open(page)
  await page.evaluate(()=>{Math.random=()=>0})
  await start(page,'assessment','CE1',['consignesentendues'],1)
  await expect(input(page).first()).toBeHidden()
  await button(page,'Écouter le message').click()
  await finish(page)
  await confirm(page).click()
  await page.getByRole('radio',{name:'prendre le crayon',exact:true}).check()
  await attempt(page).click()
  await expect(page.locator('.session-score strong')).toHaveText('20 / 20')
})

test('13B.4 · aucune voix française locale, le lecteur refuse la voix distante',async({page})=>{
  await open(page,'remote')
  await page.evaluate(()=>{Math.random=()=>0})
  await start(page,'assessment','CE2',['textesentendus'],2)
  await button(page,'Écouter le message').click()
  await expect(page.locator('.speech-status')).toContainText('Aucune voix française locale disponible.')
  await expect(page.locator('.speech-status')).toContainText('Sur papier')
  await expect(attempt(page)).toBeDisabled()
  expect(await page.evaluate(()=>window.log.length)).toBe(0)
})

test('13B.4 · PDF A4 du CP au CE2, textes à dicter dans le corrigé',async({page})=>{
  await open(page)
  await page.goto('/#fiches')
  await page.evaluate(()=>{Math.random=()=>0})
  for(const [grade,ids] of [
    ['CP',['decodelecture','copierelecture','dicteescycle']],
    ['CE1',['texteslus','indiceslecture','consignesentendues']],
    ['CE2',['texteslus','phrasesmodele','dicteescycle']],
  ]) {
    await page.selectOption('#paper-grade',grade)
    await page.selectOption('#paper-subject','francais')
    for(const box of await page.locator('#topics :checked').all()) await box.uncheck()
    for(const id of ids) await page.locator('#topics [value='+id+']').check()
    await page.selectOption('#difficulty',grade==='CP'?'0':'2')
    await page.fill('#amount','3')
    await page.click('#builder button')
    await expect(page.locator('#preview')).toBeVisible()
    for(const mode of ['sheet','answers']) {
      await page.selectOption('#mode',mode)
      await expect(page.locator('#pages')).toContainText(mode==='sheet'?'Fiche':'Corrigé')
      if (mode==='sheet') await expect(page.locator('#reading')).toContainText('Un adulte lit le texte')
      if (mode==='answers' && grade!=='CE1') await expect(page.locator('#reading')).toContainText('Texte à dicter')
      const download=page.waitForEvent('download')
      await page.click('#pdf')
      const path=folder+'/'+grade+'-'+mode+'.pdf'
      await (await download).saveAs(path)
      expect((await verifyPDF(path)).getPageCount()).toBeGreaterThan(0)
    }
  }
})

test('13B.4 · ateliers imprimables de geste, d’écriture libre et d’oral hors ligne',async({page})=>{
  await open(page)
  await page.goto('/#lecons')
  for(const [grade,title,id] of [
    ['CP','Tracer et copier à la main','geste'],
    ['CE1','Décrire une scène et échanger','oral'],
    ['CE2','Préparer, écrire et relire un texte','redaction'],
  ]) {
    await page.selectOption('#library [name=grade]',grade)
    await page.selectOption('#library [name=subject]','francais')
    await button(page,title).click()
    const card=page.locator('#library .literacy-card')
    await expect(card).toContainText('sans note automatique')
    await expect(card.locator('input, textarea')).toHaveCount(0)
    if (grade!=='CE2') await expect(card.getByRole('img')).toHaveAttribute('aria-label',/.+/)
    expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(360)
    const path=folder+'/'+grade+'-'+id+'.pdf'
    await page.pdf({path,format:'A4',printBackground:true})
    expect((await verifyPDF(path)).getPageCount()).toBe(1)
    await button(page,'Toutes mes leçons').click()
  }
})
