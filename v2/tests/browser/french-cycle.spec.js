import { test,expect } from '@playwright/test'
import { PDFDocument } from 'pdf-lib'
import { readFile } from 'node:fs/promises'
import { open } from './voices.js'
import { start } from './start.js'

test.use({viewport:{width:360,height:850},locale:'fr-FR',reducedMotion:'reduce'})
test.afterEach(async({page})=>expect(await page.pageErrors()).toEqual([]))
const validate=page=>page.getByRole('button',{name:'Valider ma réponse',exact:true}).click()
async function gradeAnswer(page) {
  await validate(page)
  await expect(page.locator('.session-score strong')).toHaveText('20 / 20')
}

test('13B.3 · CP · QCM sans indice en évaluation hors connexion',async({page})=>{
  await open(page)
  await page.evaluate(()=>{Math.random=()=>0})
  await start(page,'assessment','CP',['classemot'],0)
  await expect(page.getByText('Le petit chat attrape une balle.',{exact:false}).first()).toBeVisible()
  await expect(page.getByRole('button',{name:'J’ai besoin d’aide'})).toHaveCount(0)
  await page.getByRole('radio',{name:'nom',exact:true}).check()
  await gradeAnswer(page)
})

test('13B.3 · CP · remettre les groupes en ordre au clavier',async({page})=>{
  await open(page)
  await page.evaluate(()=>{Math.random=()=>0})
  await start(page,'assessment','CP',['phraseordre'],0)
  const button=number=>page.getByRole('button',{name:new RegExp('^Place '+number+' ·')})
  await button(1).press('Enter')
  await button(3).press('Enter')
  await button(2).press('Enter')
  await button(3).press('Enter')
  await gradeAnswer(page)
})

test('13B.3 · CE1 · associer trois contraires avec les listes',async({page})=>{
  await open(page)
  await page.evaluate(()=>{Math.random=()=>0})
  await start(page,'assessment','CE1',['reseauxmots'],2)
  const selects=page.locator('#session-stage .workshop select')
  for(const [i,value] of ['triste','lent','fin'].entries()) await selects.nth(i).selectOption(value)
  await gradeAnswer(page)
})

test('13B.3 · CE2 · phrase complète avec apostrophe clavier',async({page})=>{
  await open(page)
  await page.evaluate(()=>{Math.random=()=>0})
  await start(page,'assessment','CE2',['formestypes'],2)
  await page.fill('#session-stage [name=answer]',"Lina n'arrose pas les fleurs.")
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(360)
  await gradeAnswer(page)
})

test('13B.3 · fiches et corrigés A4 par classe avec choix et associations',async({page})=>{
  await open(page)
  await page.goto('/#fiches')
  await page.evaluate(()=>{Math.random=()=>0})
  for(const [grade,ids] of [
    ['CP',['classemot','phraseordre','motsecrits','dictionnaire']],
    ['CE1',['groupesphrase','accordsnom','reseauxmots','tempsverbes']],
    ['CE2',['formestypes','tempsverbes','motscontexte','formationmots']],
  ]) {
    await page.selectOption('#paper-grade',grade)
    await page.selectOption('#paper-subject','francais')
    for(const box of await page.locator('#topics :checked').all()) await box.uncheck()
    for(const id of ids) await page.locator('#topics [value='+id+']').check()
    await page.selectOption('#difficulty',grade==='CP'?'0':'2')
    await page.fill('#amount','4')
    await page.click('#builder button')
    await expect(page.locator('#preview')).toBeVisible()
    for(const mode of ['sheet','answers']) {
      await page.selectOption('#mode',mode)
      await expect(page.locator('#pages')).toContainText(mode==='sheet'?'Fiche':'Corrigé')
      if (grade==='CP') await expect(page.locator('#pages')).toContainText('Choix')
      if (grade==='CE1') await expect(page.locator('#reading')).toContainText('Mots à associer')
      const download=page.waitForEvent('download')
      await page.click('#pdf')
      const path='test-results/13b3/'+grade+'-'+mode+'.pdf'
      await (await download).saveAs(path)
      const pdf=await PDFDocument.load(await readFile(path))
      for(const paper of pdf.getPages()) {
        expect(Math.round(paper.getWidth())).toBe(595)
        expect(Math.round(paper.getHeight())).toBe(842)
      }
    }
  }
})
