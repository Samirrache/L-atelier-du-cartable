import { chromium, expect, test } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'
import { create } from './family.js'

test.use({viewport:{width:390,height:844},locale:'fr-FR',reducedMotion:'reduce'})
function watchRequests(context,baseURL) {
  context.on('request',req=>{
    expect(new URL(req.url()).origin).toBe(baseURL)
    expect(req.method()).toBe('GET')
  })
}
test.beforeEach(async({context,baseURL})=>watchRequests(context,baseURL))
test.afterEach(async({context})=>{
  for (const page of context.pages()) expect(await page.pageErrors()).toEqual([])
})

const action = (page,name) => page.getByRole('button',{name,exact:true})
const field = page => page.locator('#session-stage input[name=answer]')
const note = page => page.locator('#session-stage .pause-note')
const progress = page => page.getByRole('progressbar')
const resume = page => action(page,'Reprendre la séance').click()
const start = page => page.locator('#session-setup button').click()

async function open(page) {
  await page.goto('/#parents')
  await page.waitForFunction(()=>!!navigator.serviceWorker.controller)
  await create(page,'Flocon','CP')
}

async function setup(page,mode) {
  await page.goto(mode==='assessment'?'/#evaluation':'/#entrainement')
  await expect(page.locator('#session-setup')).toBeVisible()
  if (mode!=='assessment') await page.locator('#session-modes input[value="'+mode+'"]').check()
  await page.locator('#session-count').fill('2')
}

async function capture(page,name) {
  await page.evaluate(async()=>{ await document.fonts.ready; window.scrollTo(0,document.documentElement.scrollHeight) })
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(page.viewportSize().width)
  await page.screenshot({path:'test-results/5a-bis/'+name+'.png',fullPage:true})
}

async function restored(page,text) {
  await resume(page)
  await expect(field(page)).toHaveValue(text)
  await expect(note(page)).toContainText('retrouvé')
  await expect(progress(page)).toHaveAttribute('value','0')
  await expect(page.locator('#session-stage')).not.toContainText(/attendue|Bonne réponse|À revoir|Points obtenus|\/ 20/)
}

for (const mode of ['learning','practice','assessment']) {
  test(mode+' en ligne puis hors connexion, rechargement, fermeture et redémarrage du navigateur',async({baseURL},info)=>{
    test.setTimeout(90000)
    const launch = () => chromium.launchPersistentContext(info.outputPath('navigateur'),{
      baseURL,executablePath:process.env.CHROMIUM_PATH, viewport:{width:390,height:844},hasTouch:true,locale:'fr-FR',
    })
    let context = await launch()
    watchRequests(context,baseURL)
    try {
      let page = await context.newPage()
      await open(page)
      await setup(page,mode)
      await start(page)
      const statement = await page.locator('#session-prompt').innerText()
      // Deux frappes dans la même tâche. N’attendre ni le délai ni l’accusé d’écriture.
      await field(page).evaluate(input=>{
        for (const value of ['1','12']) {
          input.value = value
          input.dispatchEvent(new Event('input',{bubbles:true}))
        }
        location.reload()
      })
      await restored(page,'12')
      await context.setOffline(true)
      await field(page).fill('123')
      await field(page).fill('1234')
      expect(await page.pageErrors()).toEqual([])
      await page.close()
      page = await context.newPage()
      await page.goto('/#entrainement')
      await restored(page,'1234')
      await field(page).fill('  17,  ')
      await expect(note(page)).toContainText('enregistré sur cet appareil')
      expect(await page.pageErrors()).toEqual([])
      await context.close()
      context = await launch()
      watchRequests(context,baseURL)
      await context.setOffline(true)
      page = await context.newPage()
      await page.goto('/#evaluation')
      await restored(page,'  17,  ')
      await expect(page.locator('#session-prompt')).toHaveText(statement)
      await expect(page).toHaveURL(mode==='assessment'?/#evaluation$/:/#entrainement$/)
      await capture(page,mode)
      const [a,b] = statement.match(/\d+/g).map(Number)
      await field(page).fill(String(a+b))
      await action(page,'Valider ma réponse').click()
      await expect(progress(page)).toHaveAttribute('value','1')
      if (mode==='learning') await action(page,'Question suivante').click()
      await expect(field(page)).toHaveValue('')
      await field(page).fill('0')
      await action(page,'Valider ma réponse').click()
      await expect(page.locator('.session-score strong')).toHaveText(mode==='assessment'?'10 / 20':'1 / 2')
      await expect(page.locator('#session-stage')).not.toContainText('17,')
      expect(await page.pageErrors()).toEqual([])
    } finally { await context.close() }
  })
}

async function startDivision(page) {
  await page.locator('#session-grade').selectOption('CM2')
  await page.locator('#session-topics :checked').uncheck()
  await page.locator('#session-topics [value=division]').check()
  await start(page)
}

async function drafts(page) {
  return page.evaluate(()=>new Promise((resolve,reject)=>{
    const req = indexedDB.open('atelier-cartable-v2')
    req.onerror = () => reject(req.error)
    req.onsuccess = () => {
      const read = req.result.transaction('snapshots').objectStore('snapshots').getAll()
      read.onsuccess = () => resolve(read.result.filter(row=>row.key==='interactive-draft-v1'))
      read.onerror = () => reject(read.error)
      req.result.close()
    }
  }))
}

test('division incomplète, arrière-plan, pause, abandon annulé puis confirmé',async({page,context})=>{
  await page.setViewportSize({width:768,height:1024})
  await open(page)
  await context.setOffline(true)
  await setup(page,'assessment')
  await startDivision(page)
  const quotient = page.getByLabel('Quotient',{exact:true})
  const remainder = page.getByLabel('Reste',{exact:true})
  await quotient.fill('0')
  await quotient.fill('02')
  const observer = await context.newPage()
  await observer.goto('/#accueil')
  const cdp = await context.newCDPSession(page)
  await cdp.send('Page.setWebLifecycleState',{state:'frozen'})
  try {
    await expect.poll(async()=> (await drafts(observer))[0]?.value.fields).toEqual(['02',''])
  } finally { await cdp.send('Page.setWebLifecycleState',{state:'active'}) }
  await page.bringToFront()
  await page.reload()
  await resume(page)
  await expect(quotient).toHaveValue('02')
  await expect(remainder).toHaveValue('')
  await capture(page,'division')
  await quotient.clear()
  await remainder.fill('0')
  await action(page,'Faire une pause').click()
  await action(page,'Abandonner').click()
  await page.keyboard.press('Escape')
  await resume(page)
  await expect(quotient).toHaveValue('')
  await expect(remainder).toHaveValue('0')
  await action(page,'Faire une pause').click()
  await action(page,'Abandonner').click()
  await action(page,'Confirmer l’abandon').click()
  await expect(page.locator('#session-setup')).toBeVisible()
  expect(await drafts(page)).toEqual([])
  await startDivision(page)
  await expect(remainder).toHaveValue('')
})

test('choix unique, deux profils isolés, reprise hors ligne et purge à la validation',async({page,context})=>{
  await page.setViewportSize({width:1440,height:900})
  await open(page)
  await create(page,'Brume','CP')
  await setup(page,'learning')
  await page.locator('#session-topics :checked').uncheck()
  await page.locator('#session-topics [value=comparaison]').check()
  await start(page)
  await field(page).last().check()
  await page.locator('.switch').click()
  await page.locator('#choices button').filter({hasText:'Flocon'}).click()
  await expect(page.locator('#greeting')).toBeVisible()
  await expect(page.locator('#hello')).toHaveText('Bonjour Flocon !')
  await page.locator('a[href="#entrainement"]').click()
  await expect(page.locator('#session-setup')).toBeVisible()
  await page.locator('#session-modes input[value=learning]').check()
  await expect(page.locator('#session-stage')).toBeEmpty()
  await start(page)
  await field(page).fill('alpha')
  await page.locator('.switch').click()
  await page.locator('#choices button').filter({hasText:'Brume'}).click()
  await expect(page.locator('#greeting')).toBeVisible()
  await expect(page.locator('#hello')).toHaveText('Bonjour Brume !')
  await context.setOffline(true)
  await page.locator('a[href="#entrainement"]').click()
  await resume(page)
  await expect(field(page).last()).toBeChecked()
  await expect(field(page).first()).not.toBeChecked()
  await expect(progress(page)).toHaveAttribute('value','0')
  expect(await drafts(page)).toHaveLength(2)
  await capture(page,'choix')
  await action(page,'Valider ma réponse').click()
  await expect(action(page,'Question suivante')).toBeVisible()
  expect((await drafts(page)).map(row=>row.value.fields)).toEqual([['alpha']])
  await action(page,'Question suivante').click()
  await expect(page.locator('#session-stage :checked')).toHaveCount(0)
})

test('frappes rapides regroupées, verrouillage pendant la pause, effacement et accessibilité',async({page})=>{
  await open(page)
  await setup(page,'practice')
  await start(page)
  await field(page).evaluate(input=>{
    for (let i=0;i<80;i++) {
      input.value += 'a'
      input.dispatchEvent(new Event('input',{bubbles:true}))
    }
  })
  await expect(note(page)).toContainText('enregistré sur cet appareil')
  const rows = await drafts(page)
  expect(rows).toHaveLength(1)
  expect(rows[0].revision).toBeLessThanOrEqual(2)
  expect(rows[0].value.fields).toEqual(['a'.repeat(80)])
  const locked = await action(page,'Faire une pause').evaluate(button=>{
    const input = document.querySelector('#session-stage input')
    input.value = 'b'
    input.dispatchEvent(new Event('input',{bubbles:true}))
    button.click()
    return input.disabled
  })
  expect(locked).toBe(true)
  await restored(page,'b')
  const result = await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa']).analyze()
  expect(result.violations.map(v=>v.id)).toEqual([])
  await field(page).clear()
  await expect(note(page)).toContainText('effacée')
  await page.reload()
  await resume(page)
  await expect(field(page)).toHaveValue('')
  await expect(progress(page)).toHaveAttribute('value','0')
})

test('un ancien onglet ne peut ni noter ni effacer le brouillon plus récent',async({page,context})=>{
  await open(page)
  await setup(page,'assessment')
  await start(page)
  await field(page).fill('premier')
  await expect(note(page)).toContainText('enregistré sur cet appareil')
  const other = await context.newPage()
  await other.goto('/#evaluation')
  await restored(other,'premier')
  await field(other).fill('second')
  await expect(note(other)).toContainText('enregistré sur cet appareil')
  await action(page,'Valider ma réponse').click()
  await expect(page.locator('#session-alert')).toContainText('concurrente')
  await action(page,'Relire la séance').click()
  await restored(page,'second')
  await action(page,'Faire une pause').click()
  await field(other).fill('troisième')
  await expect(note(other)).toContainText('enregistré sur cet appareil')
  await action(page,'Abandonner').click()
  await action(page,'Confirmer l’abandon').click()
  await expect(page.locator('#session-alert')).toContainText('concurrente')
  await action(page,'Relire la séance').click()
  await restored(page,'troisième')
})

test('invité, brouillon conservé à la pause, jamais en base ni après rechargement',async({page,context})=>{
  await page.goto('/#accueil')
  await page.waitForFunction(()=>!!navigator.serviceWorker.controller)
  await setup(page,'learning')
  await start(page)
  await context.setOffline(true)
  await field(page).fill('essai')
  await action(page,'Faire une pause').click()
  await restored(page,'essai')
  await page.reload()
  await expect(page.locator('#session-setup')).toBeVisible()
  await expect(page.locator('#session-stage')).toBeEmpty()
  expect(await drafts(page)).toEqual([])
})

test('quota simulé, saisie préservée et pause possible après rétablissement du stockage',async({page})=>{
  await open(page)
  await setup(page,'assessment')
  await start(page)
  await page.evaluate(()=>{
    const put = IDBObjectStore.prototype.put
    IDBObjectStore.prototype.put = function(value,...args) {
      if (value.key==='interactive-draft-v1') {
        IDBObjectStore.prototype.put = put
        throw new DOMException('Quota','QuotaExceededError')
      }
      return put.call(this,value,...args)
    }
  })
  await field(page).fill('001')
  await expect(note(page)).toContainText('non enregistré')
  await expect(field(page)).toHaveValue('001')
  await expect(progress(page)).toHaveAttribute('value','0')
  expect(await drafts(page)).toEqual([])
  await action(page,'Faire une pause').click()
  await restored(page,'001')
})
