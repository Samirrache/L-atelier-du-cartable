import { test,expect } from '@playwright/test'
import { readFile } from 'node:fs/promises'
import { PDFDocument } from 'pdf-lib'
import AxeBuilder from '@axe-core/playwright'
import { create,registry } from './family.js'

test.use({locale:'fr-FR',reducedMotion:'reduce',viewport:{width:320,height:720}})
async function ready(page) {
  await page.goto('/#parents')
  await page.waitForFunction(()=>!!navigator.serviceWorker.controller)
  await page.context().setOffline(true)
}
async function snapshot(page) {
  return page.evaluate(()=>new Promise((resolve,reject)=>{
    const req=indexedDB.open('atelier-cartable-v2')
    req.onerror=()=>reject(req.error)
    req.onsuccess=()=>{
      const db=req.result
      const tx=db.transaction(['family','snapshots'])
      const local=tx.objectStore('family').get('local')
      const rows=tx.objectStore('snapshots').getAll()
      tx.oncomplete=()=>resolve(JSON.parse(JSON.stringify({family:local.result,rows:rows.result})))
      tx.onabort=()=>reject(tx.error)
      db.close()
    }
  }))
}
async function download(page) {
  const event=page.waitForEvent('download')
  await page.click('#export-backup')
  const file=await event
  expect(file.suggestedFilename()).toMatch(/^Lumelan-V2-v1-.*Z\.json$/)
  await expect(page.locator('#backup-date')).toContainText('générée ici le')
  return file.path()
}
async function audit(page) {
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true)
  const {violations}=await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa']).analyze()
  expect(violations.map(v=>[v.id,v.nodes.map(n=>n.target)])).toEqual([])
}
async function choose(page,path) {
  await page.setInputFiles('#backup-file',path)
  await expect(page.locator('#backup-preview')).toBeVisible()
  await expect(page.locator('#restore-backup')).toBeDisabled()
}
test('transfert hors ligne sur appareil vierge, évaluation et brouillon intacts, annulation puis reprise',async({page,browser,baseURL})=>{
  await ready(page)
  await create(page,'Lune','CP','Panda')
  await page.goto('/#evaluation')
  await page.fill('#session-count','2')
  await page.click('#session-setup button')
  const answer='#session-stage [name=answer]'
  await page.fill(answer,'5')
  await page.getByRole('button',{name:'Valider ma réponse'}).click()
  await expect(page.locator(answer)).toHaveValue('')
  await page.fill(answer,'17')
  await expect(page.locator('.pause-note')).toContainText('enregistré sur cet appareil')
  await page.goto('/#parents')
  await page.click('#backup summary')
  const before=await snapshot(page)
  const path=await download(page)
  await page.reload()
  await page.click('#backup summary')
  await expect(page.locator('#backup-date')).toContainText('générée ici le')
  const second=await browser.newContext({baseURL,viewport:{width:320,height:720}})
  try {
    const target=await second.newPage()
    await ready(target)
    await target.click('#backup summary')
    const empty=await snapshot(target)
    await choose(target,path)
    await expect(target.locator('#backup-summary')).toContainText('En cours : 1 · Brouillons : 1')
    await audit(target)
    await target.click('#cancel-backup')
    expect(await snapshot(target)).toEqual(empty)
    await choose(target,path)
    await download(target)
    await target.check('#accept-replace')
    await target.click('#restore-backup')
    await expect(target.locator('#children')).toContainText('Lune')
    expect(await snapshot(target)).toEqual(before)
    await target.goto('/#evaluation')
    await target.getByRole('button',{name:'Reprendre la séance'}).click()
    await expect(target.locator(answer)).toHaveValue('17')
    await expect(target.locator('.session-correction, .session-score')).toHaveCount(0)
    await target.getByRole('button',{name:'Valider ma réponse'}).click()
    await expect(target.locator('.session-score')).toBeVisible()
    expect((await snapshot(target)).rows.filter(r=>r.key.startsWith('session-'))).toHaveLength(1)
    expect(await target.pageErrors()).toEqual([])
  } finally { await second.close() }
})

test('refus du fichier invalide, verrou local conservé et aucun accès en invité',async({page})=>{
  await ready(page)
  await create(page,'Brume')
  await page.click('#configure')
  await page.fill('#new-label input','0246')
  await page.fill('#confirm-label input','0246')
  await page.click('#pin .action')
  await page.click('#accept-key')
  await expect(page.locator('#key')).toBeHidden()
  const protectedState=await registry(page)
  const before=await snapshot(page)
  await page.click('#backup summary')
  const path=await download(page)
  const bytes=await readFile(path,'utf8')
  expect(bytes).not.toContain(before.family.lock.id)
  expect(Object.keys(JSON.parse(bytes).payload.data.family).sort()).toEqual(['active','children'])
  await page.setInputFiles('#backup-file',{name:'copie.json',mimeType:'application/json',buffer:Buffer.from(bytes.slice(0,-1))})
  await expect(page.locator('#backup-status')).toContainText('Aucune donnée remplacée')
  expect(await snapshot(page)).toEqual(before)
  await create(page,'Autre')
  await choose(page,path)
  await page.check('#accept-replace')
  await page.click('#restore-backup')
  await expect(page.locator('#code')).toBeVisible()
  await expect(page.locator('#export-backup')).toBeHidden()
  expect(await registry(page)).toEqual(protectedState)
  await page.goto('/#profils')
  await page.click('#guest')
  await expect(page.locator('#level')).toHaveText('Mode invité')
  await page.goto('/#parents')
  await page.fill('#code','0246')
  await page.keyboard.press('Enter')
  await page.click('#backup summary')
  await expect(page.locator('#backup-unavailable')).toContainText('invité')
  await expect(page.locator('#backup-tools')).toBeHidden()
})

test('fermeture de l’onglet pendant le remplacement, aucun état partiel',async({page,context})=>{
  await ready(page)
  await create(page,'Aube')
  await page.goto('/#entrainement')
  await page.click('#session-setup button')
  await page.waitForSelector('#session-stage [name=answer]')
  await page.goto('/#parents')
  await page.click('#backup summary')
  const path=await download(page)
  const copy=await snapshot(page)
  await create(page,'Midi')
  const before=await snapshot(page)
  expect(before).not.toEqual(copy)
  await choose(page,path)
  await page.check('#accept-replace')
  // Bloquer le commit par une lecture en boucle après la première insertion.
  // Fermer réellement la page depuis Playwright pendant cette transaction.
  await page.evaluate(()=>{
    const add=IDBObjectStore.prototype.add
    IDBObjectStore.prototype.add=function(...args) {
      const request=add.apply(this,args)
      const hold=()=>{this.count().onsuccess=hold}
      hold()
      document.title='Transaction ouverte'
      return request
    }
  })
  await page.click('#restore-backup')
  await expect(page).toHaveTitle('Transaction ouverte')
  await page.close()
  const reopened=await context.newPage()
  await reopened.goto('/#parents')
  await expect(reopened.locator('#children')).toContainText('Aube')
  expect(await snapshot(reopened)).toEqual(before)
})

test('contact volontaire et guide A4 illustré, navigation hors ligne à 320 px',async({page,context,baseURL})=>{
  const external=[]
  context.on('request',r=>{if(new URL(r.url()).origin!==baseURL || r.method()!=='GET') external.push(r.url())})
  await ready(page)
  await create(page,'Lune')
  await page.click('#contact summary')
  await expect(page.locator('#contact a')).toHaveAttribute('href','mailto:lumelan.contact@gmail.com')
  await expect(page.locator('#contact')).toContainText('Évitez les noms, notes et réponses des enfants.')
  await page.selectOption('#reason',{label:'Problème technique'})
  await page.fill('#message','La page reste blanche.')
  const text=page.locator('#composed-message')
  await expect(text).toHaveValue('Problème technique\n\nLa page reste blanche.')
  await page.check('#include-version')
  await expect(text).toHaveValue(/Lumélan V2 · Prépublication/)
  await page.click('#copy-message')
  await expect(page.locator('#contact-status')).toContainText(/copié|Copier/)
  await audit(page)
  await page.goto('/#accueil')
  await expect(text).toHaveValue('Erreur pédagogique')
  await page.goto('/#parents')
  await page.click('#guide summary')
  const event=page.waitForEvent('download')
  await page.click('#guide a[download]')
  const pdf=await PDFDocument.load(await readFile(await (await event).path()))
  expect(pdf.getPageCount()).toBe(12)
  for (const p of pdf.getPages()) {
    expect(Math.round(p.getWidth())).toBe(595)
    expect(Math.round(p.getHeight())).toBe(842)
  }
  expect(pdf.getPages()[0].node.Annots().size()).toBeGreaterThanOrEqual(11)
  await page.goto(await page.locator('#guide a').first().getAttribute('href'))
  await page.evaluate(()=>Promise.all(Array.from(document.images,i=>i.decode())))
  await expect(page.locator('figure img')).toHaveCount(12)
  await expect(page.locator('#contact a[href^=mailto]')).toHaveAttribute('href','mailto:lumelan.contact@gmail.com')
  await page.click('nav a[href="#restauration"]')
  await expect(page.locator('#restauration h2')).toBeInViewport()
  await audit(page)
  expect(external).toEqual([])
  expect(await page.pageErrors()).toEqual([])
})
