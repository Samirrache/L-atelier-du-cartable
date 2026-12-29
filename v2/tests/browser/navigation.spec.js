import { readFileSync } from 'node:fs'
import { create } from './family.js'
import { test, expect } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'

const cards = [
  ['Mes leçons', 'Découvrir et comprendre', 'open-book', '#e0f2fe'],
  ['M’entraîner', 'Apprendre à mon rythme', 'pencil', '#dcfce7'],
  ['Mes fiches', 'Créer et imprimer', 'printer', '#fef3c7'],
  ['M’évaluer', 'Tester mes connaissances', 'memo', '#ede9fe'],
  ['Mes révisions', 'Consolider mes acquis', 'bullseye', '#ffedd5'],
  ['Mes erreurs', 'Comprendre et progresser', 'ledger', '#fce7f3'],
]
const tabs = ['Accueil', 'Progression', 'Réussites', 'Parents']
const formats = [[360, 800], [390, 844], [768, 1024], [1440, 900]]
const rgb = hex => 'rgb(' + hex.slice(1).match(/../g).map(v => parseInt(v, 16)).join(', ') + ')'

test.use({ reducedMotion: 'reduce', deviceScaleFactor: 1, locale: 'fr-FR' })

test.afterEach(async ({ page }) => {
  expect(await page.pageErrors()).toEqual([])
})

async function ready(page) {
  await page.goto('/#parents')
  await page.waitForFunction(() => !!navigator.serviceWorker.controller)
  await create(page, 'Lilo')
  await page.goto('/')
  await page.reload()
  await expect(page.locator('#greeting')).toHaveText('Bonjour Lilo !')
  await page.waitForFunction(() => !!navigator.serviceWorker.controller)
  await page.evaluate(async () => {
    await document.fonts.ready
    await Promise.all(Array.from(document.images, image => image.decode()))
  })
}

test('charte de référence et textes contractuels', async ({ page }) => {
  await ready(page)
  const check = (selector, property, hex) => expect(page.locator(selector)).toHaveCSS(property, rgb(hex))
  await check('body', 'background-color', '#f5f7fb')
  await check('h1', 'color', '#03355D')
  await expect(page.locator('h1')).toHaveText('Lumélan')
  await expect(page.locator('header p')).toHaveText('Éclairer chaque esprit.')
  await expect(page.locator('.avatar')).toHaveAccessibleName(/lion/)
  await check('.welcome', 'background-color', '#e0eafe')
  await check('#greeting', 'color', '#1e3a8a')
  await expect(page.locator('#greeting')).toHaveText('Bonjour Lilo !')
  await expect(page.locator('.welcome p')).toHaveText('Prêt pour une nouvelle aventure ?')
  await expect(page.locator('.welcome > span')).toHaveText('CE2 · Mon espace')
  await expect(page.locator('.cards a')).toHaveCount(6)
  for (const [i, [title, description, icon, color]] of cards.entries()) {
    const card = page.locator('.cards a').nth(i)
    await expect(card).toHaveAccessibleName(title + ' ' + description)
    await expect(card).toHaveCSS('background-color', rgb(color))
    await expect(card.locator('strong')).toHaveCSS('color', rgb('#24364b'))
    await expect(card.locator('strong + span')).toHaveCSS('color', rgb('#475569'))
    await expect(card.locator('img')).toHaveAttribute('src', '/icons/' + icon + '.svg')
    await expect(card).toHaveCSS('transition-duration', '0s')
  }
  await check('.latest', 'background-color', '#ffffff')
  await expect(page.locator('.latest')).toHaveAccessibleName('Mes dernières réussites Continue comme ça !')
  await check('nav', 'background-color', '#ffffff')
  await expect(page.locator('nav a')).toHaveText(tabs)
  for (const [i, label] of tabs.entries()) {
    await expect(page.getByRole('link', {name: label, exact: true})).toHaveCSS('color', rgb(i ? '#64748b' : '#2563eb'))
  }
})

for (const [width, height] of formats) {
  test('référence visuelle ' + width + 'x' + height, async ({ page }) => {
    await page.setViewportSize({ width, height })
    await ready(page)
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width)
    const boxes = await page.locator('.cards a').evaluateAll(nodes => nodes.map(n => n.getBoundingClientRect().toJSON()))
    for (const [i, box] of boxes.entries()) {
      expect(box.x).toBe(boxes[i % 2].x)
      if (i % 2) {
        expect(box.y).toBe(boxes[i - 1].y)
        expect(box.x).toBeGreaterThan(boxes[i - 1].right)
      }
    }
    for (const link of await page.getByRole('link').all()) {
      const area = await link.boundingBox()
      expect(Math.min(area.width, area.height)).toBeGreaterThanOrEqual(44)
      await expect(link).toBeInViewport({ ratio: 1 })
    }
    // Comparer aussi les deux références figées. Seule la zone de marque
    // à gauche de l’avatar est autorisée à changer depuis le lot 2.
    const png=prefix=>readFileSync('../docs/lot-2/'+prefix+'-'+width+'x'+height+'.png').toString('base64')
    const changed=await page.evaluate(async images=>{
      const [old,current]=await Promise.all(images.map(async base64=>{
        const bytes=Uint8Array.from(atob(base64),ch=>ch.charCodeAt(0))
        const img=await createImageBitmap(new Blob([bytes],{type:'image/png'}))
        if(img.width!==innerWidth || img.height!==innerHeight) throw Error('Format de référence')
        const ctx=new OffscreenCanvas(innerWidth,innerHeight).getContext('2d')
        ctx.drawImage(img,0,0)
        return new Uint32Array(ctx.getImageData(0,0,innerWidth,innerHeight).data.buffer)
      }))
      const {left,height}=document.querySelector('header').getBoundingClientRect()
      const right=Math.min(document.querySelector('.switch').getBoundingClientRect().left,left+350)
      return current.some((pixel,i)=>pixel!==old[i] &&
        (i%innerWidth<left || i%innerWidth>=right || i>=innerWidth*height))
    },[png('accueil'),png('lumelan')])
    expect(changed).toBe(false)
    await expect(page).toHaveScreenshot('lumelan-' + width + 'x' + height + '.png', {
      animations: 'disabled', maxDiffPixelRatio: 0.005,
    })
  })
}

test('parcours hors ligne, rubriques, historique et retour sans faux résultats', async ({ page, context }) => {
  await ready(page)
  await context.setOffline(true)
  await page.reload()
  for (const [title] of cards) {
    await page.getByRole('link', {name: new RegExp(title)}).click()
    await expect(page.getByRole('heading', {name: title})).toBeFocused()
    if (title === 'Mes leçons') await expect(page.locator('#library select').first()).toBeVisible()
    else if (title === 'Mes erreurs') await expect(page.locator('#notebook')).toContainText('occasion d’apprendre')
    else if (title === 'Mes fiches') await expect(page.locator('#builder')).toBeVisible()
    else if (title === 'M’entraîner' || title === 'M’évaluer' || title === 'Mes révisions') {
      await expect(page.locator('#session-setup')).toBeVisible()
      await expect(page.locator('#exam-note')).toBeVisible({visible:title === 'M’évaluer'})
    }
    else await expect(page.locator('#pending p')).toHaveText('Cette rubrique sera disponible prochainement.')
    await page.getByRole('link', {name:'Retour à l’accueil'}).click()
    await expect(page.locator('#greeting')).toBeFocused()
  }
  for (const label of tabs.slice(1)) {
    await page.getByRole('link', {name: label, exact: true}).click()
    await expect(page.locator('[aria-current="page"]')).toHaveText(label)
    if (label === 'Parents') {
      await expect(page.locator('#parents h2').first()).toHaveText('Espace parents')
      await expect(page.locator('#add')).toBeVisible()
      continue
    }
    await expect(page.locator('#pending h2')).toHaveText(label)
    await expect(page.locator('#pending p')).toBeVisible()
  }
  await page.goBack()
  await expect(page.locator('#pending h2')).toHaveText('Réussites')
  await page.getByText('Accueil', {exact: true}).click()
  await page.locator('.latest').click()
  await expect(page.locator('#pending h2')).toHaveText('Réussites')
  await page.reload()
  await expect(page.locator('#pending h2')).toHaveText('Réussites')
})

test('clavier et petits écrans', async ({page}) => {
  await page.setViewportSize({ width: 320, height: 568 })
  await ready(page)
  for (const link of await page.getByRole('link').all()) {
    await page.keyboard.press('Tab')
    await expect(link).toBeFocused()
    expect(await link.evaluate(el => {
      const rect = el.getBoundingClientRect()
      return el.contains(document.elementFromPoint(rect.x + rect.width / 2, rect.y + rect.height / 2))
    })).toBe(true)
    await expect(link).toHaveCSS('outline-style', 'solid')
  }
  await page.keyboard.press('Enter')
  await expect(page.locator('#parents h2').first()).toBeFocused()
  // Le carnet et le calendrier ajoutent deux arrêts. Contrôler chaque étape, y compris les
  // rubriques repliées, au lieu de supposer un maximum de dix tabulations.
  for (const selector of ['#children .cancel','#children .danger','#add','#configure',
    '#see-progress','#family-progress a[href="#erreurs"]','#toggle-ideas','#calendar summary','#restart-progress','#homework summary',
    '#backup summary','#guide summary','#contact summary','#about summary','#about + details summary','#parents a.back-home']) {
    await page.keyboard.press('Tab')
    await expect(page.locator(selector)).toBeFocused()
  }
  await expect(page.locator('#parents a.back-home')).toBeFocused()
  await page.keyboard.press('Enter')
  await expect(page.locator('#greeting')).toBeFocused()
  for (const width of [320, 360, 640, 860]) {
    await page.setViewportSize({width, height: 500})
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width)
  }
})

test('accessibilité automatisée accueil, rubrique et parents', async ({page}) => {
  await ready(page)
  for (const hash of ['accueil', 'lecons', 'parents']) {
    await page.locator('a[href="#' + hash + '"]').filter({visible:true}).click()
    if (hash !== 'accueil') await expect(page.locator(hash === 'parents' ? '#parents' : '#lessons')).toBeVisible()
    const result = await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa']).analyze()
    expect(result.violations.map(v => [v.id, v.nodes.map(n => n.target)])).toEqual([])
  }
})

test('identité hors ligne, thèmes, sources et guide des parents',async({page,context})=>{
  await ready(page)
  await context.setOffline(true)
  for (const [theme,width,height] of [['light',320,800],['dark',390,844],['soft',768,1024]]) {
    await page.setViewportSize({width,height})
    await page.goto('/#parents')
    await page.click('#display-options')
    await page.selectOption('#accessibility [name=theme]',theme)
    await page.click('#display-close')
    await page.goto('/#accueil')
    await expect(page).toHaveTitle('Accueil — Lumélan V2')
    const symbol=page.locator('header .brand-symbol')
    await expect(symbol).toBeVisible()
    if(theme==='dark') await expect(symbol).toHaveCSS('content',/symbole-sombre/)
    else await expect(symbol).toHaveAttribute('src','/lumelan/symbole-clair.svg')
    await expect(page.locator('h1')).toHaveText('Lumélan')
    await page.evaluate(()=>document.fonts.ready)
    await page.screenshot({path:'test-results/lumelan/'+theme+'.png'})
    await page.goto('/#parents')
    const about=page.locator('#about')
    if(!await about.evaluate(el=>el.open)) await about.locator('summary').click()
    await expect(about.getByRole('heading',{name:'Lumélan — Éclairer chaque esprit.'})).toBeVisible()
    await expect(about).toContainText('Créé par Samir RACHEDI')
    if(theme==='dark') await expect(about.locator('img')).toHaveCSS('content',/complet-sombre/)
    expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(width)
    await page.locator('.about-intro').screenshot({path:'test-results/lumelan/about-'+theme+'.png'})
  }
  await expect(page.locator('body')).not.toContainText('L’Atelier du Cartable')
  await page.goto('/guide-parents.html')
  await expect(page).toHaveTitle(/Lumélan/)
  await expect(page.locator('body')).not.toContainText(/atelier du cartable/i)
})
