import {test,expect} from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'
import { PDFDocument } from 'pdf-lib'
import { create } from './family.js'
import { games,solution } from '../../src/engine/games.js'

test.use({locale:'fr-FR',reducedMotion:'reduce',hasTouch:true,viewport:{width:360,height:800}})
test.beforeEach(async({context,baseURL})=>{
  context.on('request',request=>{
    expect(new URL(request.url()).origin).toBe(baseURL)
    expect(request.method()).toBe('GET')
  })
})
test.afterEach(async({context})=>{
  for (const page of context.pages()) expect(await page.pageErrors()).toEqual([])
})

const stage = '#game-stage '
const pick = (page,name)=>page.getByRole('button',{name,exact:true})
const click = (page,name)=>pick(page,name).click()
const note = page=>page.locator(stage+'.pause-note')
const board = page=>page.locator(stage+'form .game-board')
const fields = page=>board(page).locator('input[name=answer]').evaluateAll(nodes=>nodes.map(n=>n.value))
const resume = page=>click(page,'Reprendre la partie')

async function records(page) {
  return page.evaluate(()=>new Promise(resolve=>{
    const req = indexedDB.open('atelier-cartable-v2')
    req.onsuccess = ()=>{
      const read = req.result.transaction('snapshots').objectStore('snapshots').getAll()
      read.onsuccess = ()=>resolve(read.result)
      req.result.close()
    }
  }))
}

async function open(page,guest=false) {
  await page.goto(guest?'/#entrainement':'/#parents')
  await page.waitForFunction(()=>!!navigator.serviceWorker.controller)
  if (!guest) {
    await create(page,'Pluie','CE2')
    await page.goto('/#entrainement')
  }
  await expect(page.locator('#games-link')).toBeVisible()
  await page.locator('#games-link').press('Enter')
  await expect(page.locator('.game-choice')).toHaveCount(8)
}

async function start(page,kind,grade='CM2',level=1) {
  const options = page.locator('.game-settings select')
  await options.first().selectOption(grade)
  await options.last().selectOption({index:level})
  await page.locator('.game-choice').filter({hasText:games[kind][0]}).click()
  await expect(board(page)).toHaveClass(new RegExp(kind))
}

async function capture(page,name) {
  await page.evaluate(async()=>{
    await document.fonts.ready
    await Promise.all([...document.images].map(img=>img.decode()))
    window.scrollTo(0,document.documentElement.scrollHeight)
  })
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(page.viewportSize().width)
  await page.screenshot({path:'test-results/5c/'+name+'.png',fullPage:true})
}

async function axe(page) {
  const audit = await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa']).analyze()
  expect(audit.violations.map(v=>[v.id,v.nodes.map(n=>n.target)])).toEqual([])
}

// Piloter les commandes visibles avec le tirage réellement figé. Les calculs et
// l’unicité sont contrôlés séparément par les oracles de la suite unitaire.
function moves(page,g) {
  const box = board(page)
  const steps = []
  const tap = locator=>steps.push(()=>locator.tap())
  const press = locator=>steps.push(()=>locator.press('Space'))
  switch (g.kind) {
    case 'search':
      for (const w of g.entries) {
        tap(box.locator('.letter').nth(w.cells[0]))
        press(box.locator('.letter').nth(w.cells.at(-1)))
      }
      break
    case 'memory':
      for (const [i] of g.rows.entries()) g.cards.forEach((card,j)=>{
        if (card.pair===i) tap(box.locator('.memory-card').nth(j))
      })
      break
    case 'paint':
      for (const [i] of g.rows.entries()) {
        press(box.locator('.color-key button').nth(i))
        g.targets.forEach((target,j)=>{if (target===String(i)) tap(box.locator('.pixel').nth(j))})
      }
      steps.shift()
      break
    case 'riddle':
      press(box.locator('input[type=radio]').nth(g.options.indexOf(g.answer)))
      break
    case 'quiz':
      solution(g).forEach((answer,i)=>press(box.locator('fieldset').nth(i).locator('input').nth(Number(answer))))
      break
    default:
      solution(g).forEach((answer,i)=>steps.push(()=>box.locator('input:not([type=hidden])').nth(i).fill(answer)))
  }
  return steps
}

for (const [i,kind] of Object.keys(games).entries()) {
  test(kind+' · partie, reprise hors ligne, clavier, tactile, correction et A4',async({page,context})=>{
    test.setTimeout(65000)
    const [width,height]=[[320,700],[360,800],[390,844],[768,1024],[1440,900],[360,800],[390,844],[768,1024]][i]
    await page.setViewportSize({width,height})
    await open(page)
    await context.setOffline(true)
    if (!i) { await capture(page,'atelier'); await axe(page) }
    await start(page,kind,['CE2','CM2','5e','CE1','CM1','4e','CP','6e'][i],2)
    const row = (await records(page)).find(r=>r.key==='game-v1')
    const g = row.value.questions[0]
    const steps = moves(page,g)
    await steps.shift()()
    await expect(note(page)).toContainText('enregistré sur cet appareil')
    const before = await fields(page)
    await page.reload()
    await resume(page)
    await expect(note(page)).toContainText('retrouvé')
    expect(await fields(page)).toEqual(before)
    await page.setViewportSize({width:320,height:700})
    expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320)
    await page.setViewportSize({width,height})
    if (kind!=='paint') await capture(page,kind)
    await axe(page)
    const pdf = await PDFDocument.load(await page.pdf({preferCSSPageSize:true,printBackground:true,path:'test-results/5c/'+kind+'.pdf'}))
    expect(pdf.getPageCount()).toBe(2)
    for (const sheet of pdf.getPages()) {
      expect(Math.abs(sheet.getWidth()-595)).toBeLessThan(2)
      expect(Math.abs(sheet.getHeight()-842)).toBeLessThan(2)
    }
    for (const step of steps) await step()
    if (kind==='paint') await capture(page,kind)
    await click(page,'Vérifier')
    await expect(page.locator('.game-result h3')).toHaveText('Bravo, tu as réussi !')
    const rows = await records(page)
    expect(rows.map(r=>r.key)).toEqual(['game-v1'])
    expect(rows[0].value.result).toMatchObject({source:'game',solved:true,kind})
    expect(rows[0].value.result).not.toHaveProperty('score')
    if (kind==='logic') await capture(page,'solution')
    await click(page,'Nouvelle partie')
    await expect(board(page)).toBeVisible()
    expect((await records(page))[0].value.id).not.toBe(row.value.id)
  })
}

test('invité, pause, essai sans pression, solution volontaire et sortie sans historique',async({page})=>{
  await open(page,true)
  await start(page,'mystery')
  await board(page).locator('.missing input').first().fill('9999')
  await click(page,'Vérifier')
  await expect(board(page).locator('.game-live')).not.toBeEmpty()
  await click(page,'Faire une pause')
  await resume(page)
  await expect(board(page).locator('.missing input').first()).toHaveValue('9999')
  await click(page,'Voir la solution')
  await page.keyboard.press('Escape')
  await click(page,'Voir la solution')
  await click(page,'Terminer la partie')
  await expect(page.locator('.game-result')).toContainText('Bien essayé')
  await click(page,'Nouvelle partie')
  await page.reload()
  await expect(page.locator('.game-choice')).toHaveCount(8)
  expect(await records(page)).toEqual([])
})

test('deux profils, vraie fermeture d’onglet, sélection de couleur et abandon confirmé',async({page,context})=>{
  test.setTimeout(50000)
  await open(page)
  await page.goto('/#parents')
  await create(page,'Vent','CM2')
  await page.goto('/#jeux')
  await start(page,'paint')
  await board(page).locator('.color-key button').nth(1).tap()
  await board(page).locator('.pixel').first().tap()
  await expect(note(page)).toContainText('enregistré sur cet appareil')
  const saved = await fields(page)
  await context.setOffline(true)
  await page.locator('.switch').click()
  await page.locator('#choices button').filter({hasText:'Pluie'}).click()
  await expect(page.locator('#hello')).toContainText('Pluie')
  await page.goto('/#jeux')
  await start(page,'memory')
  await board(page).locator('.memory-card').first().tap()
  await expect(note(page)).toContainText('enregistré sur cet appareil')
  await page.locator('.switch').click()
  await page.locator('#choices button').filter({hasText:'Vent'}).click()
  await expect(page.locator('#hello')).toContainText('Vent')
  expect(await page.pageErrors()).toEqual([])
  await page.close()
  const fresh = await context.newPage()
  await fresh.goto('/#jeux')
  await resume(fresh)
  await expect(board(fresh)).toHaveClass(/paint/)
  expect(await fields(fresh)).toEqual(saved)
  await click(fresh,'Faire une pause')
  await click(fresh,'Abandonner la partie')
  await click(fresh,'Confirmer l’abandon')
  await expect(fresh.locator('.game-choice')).toHaveCount(8)
  const drafts = (await records(fresh)).filter(r=>r.key==='game-draft-v1')
  expect(drafts).toHaveLength(1)
  expect(drafts[0].value.fields[0]).toBe('up')
})

test('deux onglets, refus d’un brouillon concurrent et récupération',async({page,context})=>{
  await open(page)
  await start(page,'logic')
  const other = await context.newPage()
  await other.goto('/#jeux')
  await resume(other)
  const first = p=>board(p).locator('.square input').first()
  await first(page).fill('1')
  await expect(note(page)).toContainText('enregistré sur cet appareil')
  await first(other).fill('2')
  await expect(note(other)).toContainText('concurrente')
  await click(other,'Relire la partie')
  await resume(other)
  await expect(first(other)).toHaveValue('1')
})

// Le client capture Math.random lors de son initialisation.
async function fixedGame(page,seed) {
  await page.addInitScript(()=>{
    const original = Math.random
    Math.random = ()=>window.gameRandom?.() ?? original()
  })
  await open(page,true)
  await page.evaluate(state=>{
    window.gameRandom=()=>((state=(Math.imul(1664525,state)+1013904223)>>>0)/4294967296)
  },seed)
}

test('mots croisés sur 14 lignes, corrigé sur la deuxième page A4',async({page})=>{
  await page.setViewportSize({width:320,height:700})
  await fixedGame(page,497)
  await start(page,'crossword','5e',2)
  const grid=board(page).locator('.game-grid')
  await expect(grid.locator(':scope > div')).toHaveCount(14*7)
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320)
  const pdf=await PDFDocument.load(await page.pdf({preferCSSPageSize:true}))
  expect(pdf.getPageCount()).toBe(2)
})

test('mot de huit lettres, grille 10 × 10 à 320 px et impression',async({page})=>{
  await page.setViewportSize({width:320,height:700})
  await fixedGame(page,1)
  await start(page,'search','5e',2)
  await expect(board(page)).toContainText('en diagonale vers le bas à droite')
  const grid=board(page).locator('.columns-10')
  await expect(grid.locator('button')).toHaveCount(100)
  const width=await grid.locator('button').first().evaluate(el=>el.getBoundingClientRect().width)
  expect(width).toBeGreaterThanOrEqual(24)
  await grid.locator('button').first().press('ArrowDown')
  await expect(grid.locator('button').nth(10)).toBeFocused()
  await grid.locator('button').nth(10).press('ArrowLeft')
  await expect(grid.locator('button').nth(10)).toBeFocused()
  await capture(page,'grille-320')
  for (const media of ['screen','print']) {
    await page.emulateMedia({media})
    const selector = media==='screen'?grid:page.locator('#game-print .columns-10').first()
    expect(await selector.evaluate(el=>getComputedStyle(el).gridTemplateColumns.split(' ').length)).toBe(10)
  }
})

test('rechargement immédiat hors ligne en cours de jeu, évaluation suspendue intacte',async({page,context})=>{
  await open(page)
  await page.goto('/#evaluation')
  await expect(page.locator('#games-link')).toBeHidden()
  await page.locator('#session-setup button').click()
  const answer=page.locator('#session-stage input[name=answer]').first()
  await answer.fill('42')
  await expect(page.locator('#session-stage .pause-note')).toContainText('enregistré sur cet appareil')
  const school=await records(page)
  await context.setOffline(true)
  await page.goto('/#entrainement')
  await page.locator('#games-link').click()
  await start(page,'mystery')
  const gameField=board(page).locator('.missing input').first()
  await gameField.evaluate(input=>{
    for (const value of ['1','12','123']) {
      input.value=value
      input.dispatchEvent(new Event('input',{bubbles:true}))
    }
    location.reload()
  })
  await resume(page)
  await expect(gameField).toHaveValue('123')
  await click(page,'Voir la solution')
  await click(page,'Terminer la partie')
  await expect(page.locator('.game-result')).toBeVisible()
  expect((await records(page)).filter(r=>r.key.startsWith('interactive'))).toEqual(school)
  await page.locator('#games .back-home').click()
  await expect(page.locator('#session-stage')).toContainText('Une séance en cours')
  await expect(page.locator('a[href="#entrainement"]')).toHaveCount(1)
  await page.goto('/#evaluation')
  await click(page,'Reprendre la séance')
  await expect(answer).toHaveValue('42')
  await expect(page.locator('#game-print')).toBeEmpty()
  await expect(page.locator('#session-stage')).not.toContainText(/attendue|Bonne réponse|À revoir|Points obtenus|Indice/)
})
