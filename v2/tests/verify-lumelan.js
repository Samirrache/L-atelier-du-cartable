// Recette ponctuelle avec le build eb08f23 fourni en argument, sans le publier.
// Depuis v2, après npm run build : node tests/verify-lumelan.js /chemin/ancien-dist
import { chromium,expect } from '@playwright/test'
import { preview } from 'vite'
import { cpSync,mkdtempSync,rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { create } from './browser/family.js'

// Option --lumelan pour vérifier une mise à jour depuis un build Lumélan.
// Option --rc1 avec le dist de d2ddacf pour tester aussi le retour arrière.
const rc=process.argv.includes('--rc1')
const lumelan=rc || process.argv.includes('--lumelan')
const old=process.argv[2]
if (!old) throw new Error('Indiquer le dossier dist de la version précédente')
const dir=mkdtempSync(join(tmpdir(),'lumelan-'))
cpSync(old,dir,{recursive:true})
const server=await preview({build:{outDir:dir}})
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH})
const context=await browser.newContext({baseURL:'http://127.0.0.1:4174',locale:'fr-FR',reducedMotion:'reduce'})
context.setDefaultTimeout(10000)
let page=await context.newPage()
const go=route=>page.goto('/#'+route)
const click=id=>page.locator(id).click()
const action=name=>page.getByRole('button',{name,exact:true}).click()
const backup=async()=>{
  await go('parents')
  await click('#backup summary')
  const event=page.waitForEvent('download')
  await click('#export-backup')
  const file=await event
  await expect(page.locator('#backup-date')).toContainText('générée ici le')
  return file
}
const snapshot=()=>page.evaluate(()=>new Promise((resolve,reject)=>{
  const req=indexedDB.open('atelier-cartable-v2')
  req.onerror=()=>reject(req.error)
  req.onsuccess=()=>{
    const db=req.result,tx=db.transaction(['family','snapshots'])
    const family=tx.objectStore('family').get('local')
    const rows=tx.objectStore('snapshots').getAll()
    tx.oncomplete=()=>resolve({version:db.version,family:family.result,rows:rows.result})
    tx.onabort=()=>reject(tx.error)
    db.close()
  }
}))
const resume=async()=>{
  await go('evaluation')
  await action('Reprendre la séance')
  await expect(page.locator('#session-stage [name=answer]')).toHaveValue('17')
  await expect(page.locator('.session-correction')).toHaveCount(0)
  await go('jeux')
  await action('Reprendre la partie')
  await expect(page.locator('.memory-card').first()).toHaveAttribute('aria-label',/Carte 1 · (?!cachée)/)
}
try {
  await go('parents')
  await page.waitForFunction(()=>!!navigator.serviceWorker.controller)
  await expect(page.locator('h1')).toHaveText(lumelan?'Lumélan':'L’Atelier du Cartable')
  await create(page,'Brume','3e')
  await create(page,'Lune','CP','Panda')
  await click('#display-options')
  await page.selectOption('#accessibility [name=theme]','soft')
  await click('#display-close')
  await click('#homework summary')
  await action('Préparer un devoir')
  await page.check('.task-editor [value=addition]')
  await action('Enregistrer le devoir')
  await page.waitForSelector('#planner article')
  await go('entrainement')
  await page.fill('#session-count','1')
  await click('#session-setup button')
  await page.fill('#session-stage [name=answer]','0')
  await action('Valider ma réponse')
  await page.waitForSelector('.session-score')
  await go('reussites')
  await page.waitForSelector('.medal-card')
  const awards=await page.locator('.medal-card').allTextContents()
  expect(awards.length).toBeGreaterThan(0)
  await go('jeux')
  await page.locator('.game-choice').filter({hasText:'Mémoire'}).click()
  await page.locator('.memory-card').first().click()
  await expect(page.locator('#game-stage .pause-note')).toContainText('enregistré sur cet appareil')
  await go('evaluation')
  await page.fill('#session-count','2')
  await click('#session-setup button')
  await page.fill('#session-stage [name=answer]','17')
  await expect(page.locator('#session-stage .pause-note')).toContainText('enregistré sur cet appareil')
  const legacy=await backup()
  expect(legacy.suggestedFilename()).toMatch(lumelan?/^Lumelan-V2-v1-/:/^Cartable-V2-v1-/)
  const before=await snapshot()
  console.log(before.family.children.length,'profils,',awards.length,'récompenses,',before.rows.map(r=>r.key.split('-')[0]))
  async function switchTo(build) {
    await go('evaluation')
    await action('Reprendre la séance')
    const incoming=context.waitForEvent('serviceworker')
    cpSync(build,dir,{recursive:true})
    await context.setOffline(false)
    await page.evaluate(async()=>{const reg=await navigator.serviceWorker.ready;await reg.update()})
    await page.waitForFunction(async()=>!!(await navigator.serviceWorker.ready).waiting)
    await expect(page.locator('#session-stage [name=answer]')).toHaveValue('17')
    const worker=await incoming
    const cachesOf=()=>worker.evaluate(()=>caches.keys())
    const pending=await cachesOf()
    expect(pending).toHaveLength(2)
    await page.close()
    await expect.poll(cachesOf).toEqual([pending[1]])
    await context.setOffline(true)
    page=await context.newPage()
    await go('accueil')
    await expect(page.locator('h1')).toHaveText('Lumélan')
    if (rc) await expect(page.locator('meta[name="application-version"]')).toHaveCount(build==='dist'?1:0)
    expect(await snapshot()).toEqual(before)
    await go('reussites')
    await expect(page.locator('.medal-card')).toHaveText(awards)
    await resume()
    console.log(build,'activation différée, égalité des données et reprises hors ligne vérifiées')
  }
  await switchTo('dist')
  if (rc) {
    await switchTo(old)
    await switchTo('dist')
  }
  await go('parents')
  await create(page,'Autre')
  await click('#backup summary')
  await page.setInputFiles('#backup-file',await legacy.path())
  await page.check('#accept-replace')
  await click('#restore-backup')
  await expect(page.locator('#children')).not.toContainText('Autre')
  await expect(page.locator('#children')).toContainText('Brume')
  expect(await snapshot()).toEqual(JSON.parse(JSON.stringify(before)))
  await resume()
  console.log('Restauration du fichier historique et reprises vérifiées')
} finally {
  await browser.close()
  await server.close()
  rmSync(dir,{recursive:true,force:true})
}
