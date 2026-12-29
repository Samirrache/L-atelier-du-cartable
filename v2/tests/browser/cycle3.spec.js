import { test,expect } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'
import { PDFDocument } from 'pdf-lib'
import { interactiveCatalogue } from '../../src/content/activities.js'
import { catalogue } from '../../src/content/catalogue.js'
import { readingWorkshops } from '../../src/content/reading-workshops.js'
import { numberWorkshops3 } from '../../src/content/number-workshops.js'
import { languageWorkshops } from '../../src/content/language-workshops.js'
import { dataWorkshops } from '../../src/content/data-workshops.js'
import { spaceWorkshops3 } from '../../src/content/space-workshops.js'
import { create } from './family.js'
import { open } from './voices.js'

test.use({viewport:{width:320,height:850},locale:'fr-FR',reducedMotion:'reduce'})
test.afterEach(async({page})=>expect(await page.pageErrors()).toEqual([]))
const action=(box,name)=>box.getByRole('button',{name,exact:true})
const grades=['CM1','CM2','6e']

for(const grade of grades) test('13C.6 · '+grade+' · année et exploration hors ligne, bibliothèque et devoirs',async({page})=>{
  await open(page,'remote')
  await page.goto('/#parents')
  await create(page,'Aube',grade)
  const topics=interactiveCatalogue(grade).filter(t=>t.status==='disponible' && t.subject!=='culture')
  const paper=catalogue(grade).filter(t=>t.status==='disponible').map(t=>t.id)
  await page.locator('#homework > summary').press('Enter')
  await action(page,'Préparer un devoir').click()
  const offered=await page.locator('.task-editor input[type=checkbox]').evaluateAll(list=>list.map(e=>e.value))
  expect(offered).toEqual(expect.arrayContaining(topics.map(t=>t.id)))
  await page.goto('/#lecons')
  await page.selectOption('#library [name=grade]',grade)
  for(const subject of ['maths','francais']){
    await page.selectOption('#library [name=subject]',subject)
    const tasks=subject==='maths'?[...numberWorkshops3(grade),...spaceWorkshops3(grade),...dataWorkshops(grade)]:
      [...readingWorkshops(grade),...languageWorkshops(grade)]
    const labels=[...topics.filter(t=>t.subject===subject).map(t=>t.label),...tasks.map(t=>t.title)]
    expect((await page.locator('#library .lesson-link').allTextContents()).sort()).toEqual(labels.sort())
  }
  for(const route of ['annee','explorer']){
    await page.goto('/#'+route)
    const path=page.locator('#parcours')
    if(route==='explorer') await path.locator('[name=path-grade]').selectOption(grade)
    else await expect(path.locator('.field-grid')).toContainText(grade)
    for(const subject of ['maths','francais']){
      await path.locator('[name=path-subject]').selectOption(subject)
      const actual=await path.locator('.path-topic').evaluateAll(rows=>rows.map(row=>
        [row.querySelector('h3').textContent,...Array.from(row.querySelectorAll('button:enabled'),b=>b.textContent)]))
      const expected=topics.filter(t=>t.subject===subject).map(t=>[t.label,'Leçon','M’entraîner','M’évaluer',
        ...(paper.includes(t.id)?['Fiche A4']:[])])
      expect(actual.sort()).toEqual(expected.sort())
    }
  }
  await page.locator('#parcours summary').filter({hasText:'Lecture et lexique'}).press('Enter')
  const row=page.locator('.path-topic').filter({hasText:'Lire des textes et des documents'})
  await action(row,'Leçon').press('Enter')
  const article=page.locator('#library article')
  await expect(article.locator('h3')).toBeFocused()
  await action(article,'Écouter la leçon').press('Enter')
  await expect(page.locator('.speech-status')).toContainText('Aucune voix française locale')
  expect(await page.evaluate(()=>window.log)).toEqual([])
  await action(page,'Faire des exercices').press('Enter')
  await expect(page.locator('#session-grade')).toHaveValue(grade)
  await expect(page.locator('#session-topics :checked')).toHaveValue('lecturescycle')
  await expect(page.locator('#session-modes :checked')).toHaveValue('learning')
})

test('13C.6 · sept fiches à support séparé, clavier et impression A4 hors ligne',async({page})=>{
  await open(page,'missing')
  await page.goto('/#lecons')
  const library=page.locator('#library'),article=library.locator('article')
  for(const grade of grades){
    await library.locator('[name=grade]').selectOption(grade)
    for(const task of [...readingWorkshops(grade),...numberWorkshops3(grade)].filter(t=>t.splitSupport)){
      await library.locator('[name=subject]').selectOption(task.key==='inventer-fractions'?'maths':'francais')
      const link=action(library,task.title)
      await link.press('Enter')
      await expect(article.locator('h3')).toBeFocused()
      await expect(article.locator('details')).toHaveJSProperty('open',false)
      await expect(article.locator('details .literacy-model')).toBeHidden()
      await expect(article.locator('.literacy-adult-print')).toBeHidden()
      expect(await article.innerText()).not.toContain(task.model[0])
      expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320)
      await article.locator('summary').press('Enter')
      await expect(article.locator('details')).toContainText(task.model[0])
      await page.emulateMedia({media:'print'})
      await expect(article.locator('details')).toBeHidden()
      await expect(article.locator('.literacy-adult-print')).toBeVisible()
      const doc=await PDFDocument.load(await page.pdf({format:'A4',path:test.info().outputPath(grade+'-'+task.key+'.pdf')}))
      expect(doc.getPageCount()).toBe(2)
      await page.emulateMedia({media:'screen'})
      await action(library,'Toutes mes leçons').press('Enter')
      await expect(link).toBeFocused()
    }
  }
  await action(page,'Accessibilité').click()
  await page.locator('#accessibility [name=size]').selectOption('200')
  await page.locator('#accessibility [name=contrast]').check()
  await action(page,'Terminer').click()
  await action(library,'Inventer un problème de fractions').press('Enter')
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320)
  const audit=await new AxeBuilder({page}).include('#library').withTags(['wcag2a','wcag2aa','wcag21a','wcag21aa']).analyze()
  expect(audit.violations.map(v=>[v.id,v.nodes.map(n=>n.target)])).toEqual([])
})
