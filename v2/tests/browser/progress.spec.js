import { expect,test } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'
import { PDFDocument } from 'pdf-lib'
import { create,registry } from './family.js'
import { startSession,transition } from '../../src/engine/session.js'
import { seeded } from '../../src/engine/sheet.js'

test.use({locale:'fr-FR',timezoneId:'Europe/Paris',viewport:{width:320,height:700},hasTouch:true,reducedMotion:'reduce'})
test.beforeEach(({context,baseURL})=>{
  context.on('request',req=>{
    expect(req.method()).toBe('GET')
    expect(new URL(req.url()).origin).toBe(baseURL)
  })
})
test.afterEach(async({context})=>{
  for (const page of context.pages()) expect(await page.pageErrors()).toEqual([])
})

const action=(p,name)=>p.getByRole('button',{name,exact:true})
const report=p=>p.locator('#progress')
const counts=p=>report(p).locator('.totals strong')
const go=p=>p.locator('nav a[href="#progression"]').click()
const field=p=>p.locator('#session-stage input[name=answer]')
const history=p=>report(p).locator('.journal > div > details')
async function open(p) {
  await p.goto('/#parents')
  await p.waitForFunction(()=>!!navigator.serviceWorker.controller)
  await create(p,'Plume','CP')
}
async function screen(p,name) {
  await p.evaluate(async()=>{await document.fonts.ready;window.scrollTo(0,document.documentElement.scrollHeight)})
  expect(await p.evaluate(()=>document.documentElement.scrollWidth)).toBe(p.viewportSize().width)
  await p.screenshot({path:'test-results/6a/'+name+'.png',fullPage:true})
}
async function audit(p) {
  const result=await new AxeBuilder({page:p}).withTags(['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa']).analyze()
  expect(result.violations.map(v=>[v.id,v.nodes.map(n=>n.target)])).toEqual([])
}
async function start(p,mode='practice',count=1) {
  await p.goto(mode==='assessment'?'/#evaluation':'/#entrainement')
  await expect(p.locator('#session-setup')).toBeVisible()
  if (mode!=='assessment') await p.locator('#session-modes input[value="'+mode+'"]').check()
  await p.locator('#session-count').fill(String(count))
  await p.locator('#session-setup button').click()
  await expect(field(p)).toBeVisible()
}
async function answer(p,success=true) {
  const [a,b]=(await p.locator('#session-prompt').innerText()).match(/\d+/g).map(Number)
  await field(p).fill(success?String(a+b):'9999')
  await action(p,'Valider ma réponse').click()
}

// Données fictives créées par le moteur. Aucune dépendance de test dans le build.
function fixture(count,legacy=false) {
  let session
  const records=[]
  for (let i=1;i<=count;i++) {
    const mode=i%3===0?'assessment':i%3===1?'learning':'practice'
    const options={grade:'CP',notions:['addition'],mode,count:5,level:0}
    session=startSession(session,options,'fixture-'+i,seeded(i))
    for (let j=0;j<5;j++) {
      const success=i>2 || j<2
      session=transition(session,'answer',success?session.questions[j].answer:'9999')
      if (session.status==='feedback') session=transition(session,'next')
    }
    const {history,...archive}=session
    if (!legacy) Object.assign(archive,{sequence:i,completedAt:Date.UTC(2026,8,i,9,0)})
    records.push({key:'session-'+session.id,value:archive,revision:1})
  }
  return records
}
async function insert(p,rows) {
  const {active}=await registry(p)
  await p.evaluate(({active,rows})=>new Promise((resolve,reject)=>{
    const req=indexedDB.open('atelier-cartable-v2')
    req.onsuccess=()=>{
      const tx=req.result.transaction('snapshots','readwrite')
      for (const r of rows) tx.objectStore('snapshots').add({...r,profileId:active})
      tx.oncomplete=()=>{req.result.close();resolve()}
      tx.onabort=()=>reject(tx.error)
    }
  }),{active,rows})
}

test('profil neuf, trois modes hors ligne, indice, corrigé et note sans double compte',async({page,context})=>{
  test.setTimeout(65000)
  await open(page)
  await context.setOffline(true)
  await go(page)
  await expect(report(page)).toContainText('Termine une première séance')
  await expect(counts(page)).toHaveCount(0)
  await screen(page,'debut')
  for (const mode of ['learning','practice','assessment']) {
    await start(page,mode)
    if (mode==='learning') await action(page,'J’ai besoin d’aide').click()
    await answer(page,mode!=='practice')
    await expect(page.locator('.session-score')).toBeVisible()
    await page.locator('#interactive .back-home').click()
    await expect(page.locator('#greeting')).toBeVisible()
  }
  await go(page)
  await page.reload()
  await expect(counts(page)).toHaveText(['3','3','2'])
  await expect(report(page).locator('.aid-count')).toContainText('Avec aide · 1 / 1')
  await expect(report(page).locator('.mode-line')).toHaveCount(3)
  await expect(report(page).locator('.estimate')).toHaveCount(0)
  await report(page).getByRole('checkbox').press('Space')
  await expect(report(page).locator('.estimate')).toHaveText('Encore peu de repères')
  await history(page).first().locator('summary').first().press('Enter')
  const detail=history(page).first()
  await expect(detail).toContainText('Note · 20 / 20')
  await detail.locator('details summary').click()
  await expect(detail.locator('.session-correction')).toContainText('Bonne réponse')
  await audit(page)
  await screen(page,'historique')
  await report(page).locator('.refine summary').click()
  await report(page).locator('[name=mode]').selectOption('practice')
  await expect(counts(page)).toHaveText(['1','1','0'])
  await report(page).locator('[name=notion]').selectOption('soustraction')
  await expect(counts(page)).toHaveCount(0)
  await report(page).locator('[name=subject]').selectOption('francais')
  await expect(report(page).locator('[name=notion]')).toHaveValue('')
})

test('aperçu provisoire, progression sur quatre séances, filtres, bilan A4 et accessibilité',async({page,context})=>{
  test.setTimeout(45000)
  await open(page)
  await insert(page,fixture(4))
  await context.setOffline(true)
  await go(page)
  await expect(counts(page)).toHaveText(['4','20','14'])
  await report(page).getByRole('checkbox').tap()
  await expect(report(page).locator('.estimate')).toHaveText('Acquis probable')
  await expect(report(page).locator('.change')).toContainText('Tu avances')
  await expect(report(page).locator('.timeline li')).toHaveCount(4)
  await screen(page,'mobile')
  await page.setViewportSize({width:768,height:1024})
  await report(page).locator('.refine summary').tap()
  await report(page).locator('[name=skill]').selectOption('calculate')
  await expect(counts(page)).toHaveText(['4','20','14'])
  await audit(page)
  await screen(page,'tablette')
  await page.setViewportSize({width:1440,height:900})
  await report(page).locator('.refine summary').click()
  await screen(page,'ordinateur')
  const pdf=await PDFDocument.load(await page.pdf({preferCSSPageSize:true,path:'test-results/6a/bilan.pdf'}))
  expect(pdf.getPageCount()).toBeGreaterThan(0)
  for (const sheet of pdf.getPages()) {
    expect(Math.abs(sheet.getWidth()-595)).toBeLessThan(2)
    expect(Math.abs(sheet.getHeight()-842)).toBeLessThan(2)
  }
  await page.emulateMedia({media:'print'})
  expect(await page.locator('.progress-heading').evaluate(el=>getComputedStyle(el,'::before').content)).toContain('Lumélan')
  await expect(report(page).locator('.journal')).toBeHidden()
  await expect(report(page).locator('.skill')).toBeVisible()
  await expect(page.locator('nav')).toBeHidden()
})

test('une évaluation interrompue puis abandonnée ne divulgue aucune note ni correction',async({page,context})=>{
  await open(page)
  await start(page,'assessment',2)
  await answer(page)
  await expect(page.locator('#session-stage progress')).toHaveAttribute('value','1')
  await field(page).fill('123')
  await context.setOffline(true)
  await go(page)
  await expect(report(page)).toContainText('Termine une première séance')
  await expect(report(page)).not.toContainText(/9999|123|Note ·|Réponse attendue/)
  await page.reload()
  await page.goto('/#evaluation')
  await action(page,'Reprendre la séance').click()
  await expect(field(page)).toHaveValue('123')
  await action(page,'Faire une pause').click()
  await action(page,'Abandonner').click()
  await action(page,'Confirmer l’abandon').click()
  await expect(page.locator('#session-setup')).toBeVisible()
  await go(page)
  await expect(report(page)).toContainText('Termine une première séance')
})

test('changements de classe et de profil, redémarrage confirmé et invité éphémère',async({page,context})=>{
  test.setTimeout(50000)
  await open(page)
  await start(page)
  await answer(page)
  await expect(page.locator('.session-score')).toBeVisible()
  await page.goto('/#parents')
  await action(page,'Modifier Plume').click()
  await page.locator('#grade').selectOption('CM1')
  await action(page,'Enregistrer').click()
  await expect(page.locator('#editor')).toBeHidden()
  await page.locator('#see-progress').click()
  await expect(report(page).locator('[name=grade]')).toHaveValue('CM1')
  await expect(counts(page)).toHaveCount(0)
  await report(page).locator('[name=grade]').selectOption('CP')
  await expect(counts(page)).toHaveText(['1','1','1'])
  await page.goto('/#parents')
  await create(page,'Nuage','CP')
  await go(page)
  await expect(report(page)).toContainText('Termine une première séance')
  await context.setOffline(true)
  await page.locator('.switch').click()
  await page.locator('#choices button').filter({hasText:'Plume'}).click()
  await expect(page.locator('#hello')).toContainText('Plume')
  await page.goto('/#parents')
  await page.locator('#restart-progress').click()
  await page.keyboard.press('Escape')
  await expect(page.locator('#progress-title')).toBeEmpty()
  await page.locator('#restart-progress').click()
  await page.locator('#progress-confirm .danger').click()
  await expect(page.locator('#feedback')).toContainText('Nouveau départ')
  await go(page)
  await report(page).locator('[name=grade]').selectOption('CP')
  await expect(counts(page)).toHaveCount(0)
  await expect(history(page)).toHaveCount(1)
  await history(page).locator('summary').first().click()
  await expect(history(page)).toContainText('Avant le nouveau départ')
  await page.locator('.switch').click()
  await page.locator('#guest').click()
  await expect(page.locator('#level')).toHaveText('Mode invité')
  await go(page)
  await expect(report(page)).toContainText('Aucun historique')
  await expect(history(page)).toHaveCount(0)
  await expect(page.locator('#progress-title')).toBeEmpty()
  await screen(page,'invite')
})

test('archives sans date, pagination, archive illisible et absence de conclusion indue',async({page})=>{
  await open(page)
  await insert(page,[...fixture(12,true),{key:'session-bad',value:{version:9},revision:1}])
  await go(page)
  await expect(report(page)).toContainText('Archives incompatibles')
  await expect(counts(page)).toHaveText(['12','60','54'])
  await report(page).getByRole('checkbox').check()
  await expect(report(page).locator('.estimate')).toHaveText('Encore peu de repères')
  await expect(history(page)).toHaveCount(6)
  await action(page,'Voir les séances suivantes').click()
  await expect(history(page)).toHaveCount(12)
  await expect(history(page).last()).toContainText('Date inconnue')
  await history(page).last().locator('summary').first().click()
  await expect(history(page).last().locator('details')).toHaveCount(5)
})

test('deux onglets, actualisation sans doublon et disparition des détails après suppression',async({page,context})=>{
  await open(page)
  await go(page)
  await expect(report(page)).toContainText('Termine une première séance')
  const other=await context.newPage()
  await start(other)
  await answer(other)
  await expect(counts(page)).toHaveText(['1','1','1'])
  await history(page).locator('summary').first().click()
  await expect(history(page).locator('details')).toHaveCount(1)
  await other.goto('/#parents')
  await action(other,'Supprimer Plume').click()
  await other.locator('#remove .danger').click()
  await expect(report(page)).toContainText('Aucun historique')
  await expect(history(page)).toHaveCount(0)
})

test('1 000 séances dans IndexedDB natif, affichage paginé sans nouvelle écriture',async({page})=>{
  test.setTimeout(60000)
  await open(page)
  const {active}=await registry(page)
  const base=fixture(4)[3]
  const usage=await page.evaluate(async({active,base})=>{
    const connection=await new Promise((resolve,reject)=>{
      const req=indexedDB.open('atelier-cartable-v2')
      req.onsuccess=()=>resolve(req.result)
      req.onerror=()=>reject(req.error)
    })
    const measure=async()=> (await navigator.storage.estimate()).usageDetails?.indexedDB
    const before=await measure()
    await new Promise((resolve,reject)=>{
      const tx=connection.transaction('snapshots','readwrite')
      const store=tx.objectStore('snapshots')
      for (let i=1;i<=1000;i++) {
        const id='demo-'+i
        const value={...base.value,id,sequence:i,completedAt:Date.UTC(2026,0,1,0,i)}
        store.add({profileId:active,key:'session-'+id,value,revision:1})
      }
      tx.oncomplete=resolve
      tx.onabort=()=>reject(tx.error)
    })
    connection.close()
    return {before,after:await measure()}
  },{active,base})
  const start=await page.evaluate(()=>performance.now())
  await go(page)
  await expect(counts(page)).toHaveText(['1000','5000','5000'],{timeout:20000})
  const elapsed=await page.evaluate(()=>performance.now())-start
  console.log('Mesure de recette 6A',JSON.stringify({usage,elapsed}))
  await expect(history(page)).toHaveCount(6)
  await action(page,'Voir les séances suivantes').click()
  await expect(history(page)).toHaveCount(12)
  await expect(report(page).locator('.print-progress')).toBeVisible()
  await page.reload()
  await expect(counts(page)).toHaveText(['1000','5000','5000'],{timeout:20000})
  const count=await page.evaluate(()=>new Promise(resolve=>{
    const req=indexedDB.open('atelier-cartable-v2')
    req.onsuccess=()=>{
      const n=req.result.transaction('snapshots').objectStore('snapshots').count()
      n.onsuccess=()=>resolve(n.result)
      req.result.close()
    }
  }))
  expect(count).toBe(1000)
})

test('échantillon court, aide à la lecture des repères et chronologie consultable sans estimation',async({page})=>{
  await open(page)
  let session=startSession(null,{grade:'CP',mode:'practice',notions:['complement'],count:4,level:0},'petite',seeded(12))
  while (session.status!=='completed') session=transition(session,'answer',session.questions[session.index].answer)
  const {history,...value}=session
  await insert(page,[{key:'session-petite',value:{...value,sequence:1,completedAt:Date.UTC(2026,9,1)},revision:1}])
  await go(page)
  await report(page).locator('.timeline summary').click()
  await expect(report(page).locator('.timeline li')).toContainText('1 octobre 2026')
  await expect(report(page).locator('.estimate')).toHaveCount(0)
  await report(page).getByRole('checkbox').check()
  await expect(report(page)).toContainText('moins de cinq exercices différents')
  await expect(report(page)).not.toContainText('Acquis probable')
})

test('le journal referme les corrigés dans les autres onglets jusqu’à la fin de l’évaluation',async({page,context})=>{
  await open(page)
  await start(page)
  await answer(page)
  await expect(page.locator('.session-score')).toBeVisible()
  const other=await context.newPage()
  await other.goto('/#progression')
  const entry=history(other).last()
  const expand=()=>entry.locator('summary').first().click()
  await expand()
  await expect(entry.locator('details')).toHaveCount(1)
  await start(page,'assessment')
  await expect(entry.locator('details')).toHaveCount(0)
  await expand()
  await expect(entry).toContainText('après ton évaluation')
  await answer(page)
  await expect(history(other)).toHaveCount(2)
  await expand()
  await expect(entry.locator('details')).toHaveCount(1)
})

test('les fiches, le PDF et le signalement ne divulguent plus le corrigé pendant une évaluation',async({page,context})=>{
  await open(page)
  const paper=await context.newPage()
  await paper.goto('/#fiches')
  await paper.locator('#builder button').click()
  await expect(paper.locator('#preview')).toBeVisible()
  await start(page,'assessment')
  await expect(paper.locator('#paper-context')).toContainText('après ton évaluation')
  await expect(paper.locator('#preview')).toBeHidden()
  await expect(paper.locator('#issue')).toHaveValue('')
  await page.goto('/#fiches')
  await expect(page.locator('#paper-context')).toContainText('après ton évaluation')
  await expect(page.locator('#builder')).toBeHidden()
  await page.goto('/#evaluation')
  await action(page,'Reprendre la séance').click()
  await answer(page)
  await expect(paper.locator('#builder')).toBeVisible()
})
