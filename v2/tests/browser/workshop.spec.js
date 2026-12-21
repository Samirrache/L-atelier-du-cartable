import { test, expect } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'
import { create } from './family.js'

const stage = '#session-stage '
const click = (page,text)=>page.getByRole('button',{name:text,exact:true}).click()
const prompt = page=>page.locator('#session-prompt')
const text = page=>prompt(page).innerText()
const input = page=>page.locator(stage+'[name=answer]')
const submit = page=>click(page,'Valider ma réponse')
const resume = page=>click(page,'Reprendre la séance')

async function start(page,mode,grade,topics,level=1) {
  await page.goto(mode==='assessment'?'/#evaluation':'/#entrainement')
  await expect(page.locator('#session-setup')).toBeVisible()
  if (mode!=='assessment') await page.locator('#session-modes [value='+mode+']').check()
  await page.selectOption('#session-grade',grade)
  await page.selectOption('#session-subject','all')
  await page.selectOption('#session-level',String(level))
  await page.locator('#session-topics input:checked').first().uncheck()
  for (const id of topics) await page.locator('#session-topics [value='+id+']').check()
  await page.fill('#session-count',String(topics.length))
  await page.click('#session-setup button')
  await expect(prompt(page)).toBeFocused()
}

async function restore(page) {
  const values = ()=>page.locator(stage+'form').evaluate(form=>Array.from(new FormData(form)))
  const before = await values(), title = await text(page)
  await page.reload()
  await resume(page)
  await expect(prompt(page)).toHaveText(title)
  expect(await values()).toEqual(before)
  await expect(page.locator('.pause-note')).toContainText('retrouvé')
}

async function capture(page,file) {
  await page.evaluate(async()=>{
    await document.fonts.ready
    window.scrollTo(0,document.documentElement.scrollHeight)
  })
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(page.viewportSize().width)
  if (file) await page.screenshot({path:'test-results/5b/'+file+'.png',fullPage:true})
}

async function accessible(page) {
  const audit = await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa']).analyze()
  expect(audit.violations.map(v=>[v.id,v.nodes.map(n=>n.target)])).toEqual([])
}

async function advance(page,mode,last=false) {
  if (mode==='assessment') {
    await expect(page.locator(stage+'form')).not.toContainText(/Indice|besoin d’aide|étapes|attendue|explication/i)
    await expect(page.locator('.clues, .guide')).toHaveCount(0)
  }
  await expect(page.locator('.session-correction, .session-score')).toHaveCount(0)
  const title = await text(page)
  await submit(page)
  if (last) return expect(page.locator('.session-score')).toBeVisible()
  if (mode==='learning') {
    await expect(page.locator('.session-correction .right')).toHaveText('Bonne réponse !')
    await click(page,'Question suivante')
  }
  await expect(prompt(page)).not.toHaveText(title)
  await expect(prompt(page)).toBeFocused()
}

async function reorder(page,method) {
  const tiles = page.locator('.tile')
  const original = await tiles.allTextContents()
  const target = original.toSorted((a,b)=>a.localeCompare(b,'fr',{numeric:true}))
  for (let i=0;i<original.length;i++) {
    const j = (await tiles.allTextContents()).indexOf(target[i])
    if (i===j) continue
    const a=tiles.nth(i), b=tiles.nth(j)
    if (method==='mouse') await a.dragTo(b)
    else if (method==='touch') {
      await page.locator('.tiles').evaluate(el=>el.scrollIntoView({block:'center'}))
      const [from,to] = await Promise.all([a.boundingBox(),b.boundingBox()])
      const point = rect=>({x:rect.x+rect.width/2,y:rect.y+rect.height/2})
      const session = await page.context().newCDPSession(page)
      for (const [type,touchPoints] of [['touchStart',[point(from)]],['touchMove',[point(to)]],['touchEnd',[]]]) {
        await session.send('Input.dispatchTouchEvent',{type,touchPoints})
      }
      await session.detach()
    } else {
      await a.press('Space')
      await b.press('Enter')
    }
    await expect(a).toHaveText(target[i])
  }
  await expect(tiles).toHaveText(target)
}

test.afterEach(async({page})=>expect(await page.pageErrors()).toEqual([]))
for (const [mode,width,height] of [['learning',360,800],['practice',768,1024],['assessment',1440,900]]) {
  test.describe(mode,()=>{
    test.use({viewport:{width,height},hasTouch:width<1000,reducedMotion:'reduce'})
    test('sept activités CP, interruptions hors ligne, indices et bilan',async({page,context,baseURL})=>{
      test.setTimeout(110000)
      const unexpected = []
      context.on('request',req=>{
        if (new URL(req.url()).origin!==baseURL || req.method()!=='GET') unexpected.push(req.url())
      })
      await page.goto('/#parents')
      await page.waitForFunction(()=>!!navigator.serviceWorker.controller)
      await create(page,'Brume','CP')
      await context.setOffline(true)
      await start(page,mode,'CP',['associer','ordre','droite','horloge','pose','objets','trajet'])
      const shot = file=>capture(page,mode==='learning'?file:null)
      const choices = page.locator('.matches select')
      for (let i=0;i<3;i++) {
        const [a,b] = (await page.locator('.matches label').nth(i).evaluate(el=>el.firstChild.textContent)).split(' + ').map(Number)
        await choices.nth(i).selectOption(String(a+b))
        if (i===0) {
          if (mode!=='assessment') await click(page,'J’ai besoin d’aide')
          await restore(page)
          if (mode!=='assessment') await expect(page.locator('.clues p')).toHaveCount(1)
          await shot('associations')
        }
      }
      await advance(page,mode)
      await reorder(page,mode==='learning'?'touch':mode==='practice'?'keyboard':'mouse')
      await restore(page)
      await shot('classement')
      await advance(page,mode)
      const [target,left,right] = (await text(page)).match(/\d+/g).map(Number)
      const tick = page.locator('.tick').nth(4*(target-left)/(right-left))
      if (width<1000) await tick.tap()
      else await tick.press('Space')
      await restore(page)
      await expect(tick).toHaveAttribute('aria-pressed','true')
      await shot('droite')
      await advance(page,mode)
      const dial = await text(page)
      const event = dial.match(/« (.+) »/)
      const hour = Number((event?dial.split(event[1]+' à ')[1]:dial).match(/\d+/)[0])
      await page.locator('.hand-fields select').first().selectOption(String(hour))
      await restore(page)
      await shot('horloge-cp')
      await advance(page,mode)
      const sum = (await text(page)).match(/\d+/g).map(Number).reduce((a,b)=>a+b)
      await page.locator('.sum input').last().fill(String(sum%10))
      await restore(page)
      await shot('colonnes')
      await page.locator('.sum input').first().fill(String(Math.floor(sum/10)))
      await advance(page,mode)
      const [n,k] = (await text(page)).match(/\d+/g).map(Number)
      await page.locator('.marble').first().press('Enter')
      await restore(page)
      await expect(page.locator('.marble[aria-pressed=true]')).toHaveCount(1)
      await shot('billes')
      await input(page).fill(String(n-k))
      await advance(page,mode)
      const [startCount,out,enter]=(await text(page)).replace('un enfant','1 enfant').match(/\d+/g).map(Number)
      if (mode!=='assessment') {
        await click(page,'Résoudre par étapes')
        await page.locator('.guide input').first().fill('Le nombre final')
        await page.locator('.guide input').nth(3).fill(startCount+' − '+out+' = '+(startCount-out))
        await click(page,'J’ai besoin d’aide')
        await click(page,'Indice suivant · 2 sur 3')
        await restore(page)
        await expect(page.locator('.clues p')).toHaveCount(2)
        await click(page,'Indice suivant · 3 sur 3')
        await shot('etapes')
        if (mode==='learning') await accessible(page)
      } else await capture(page,'evaluation')
      await input(page).fill((startCount-out+enter)+' enfants')
      await advance(page,mode,true)
      await expect(page.locator('.session-score strong')).toHaveText(mode==='assessment'?'20 / 20':'7 / 7')
      await expect(page.locator('.session-correction')).toHaveCount(7)
      if (mode!=='assessment') {
        await expect(page.locator('details').filter({hasText:'Un bus'}).locator('.session-correction')).toContainText('Indices consultés · 3 sur 3')
        await expect(page.locator('details').filter({hasText:'Un bus'}).locator('.session-correction')).toContainText('Le nombre final')
      }
      expect(unexpected).toEqual([])
    })

    test('fractions, rectangle, français et géométrie au collège',async({page})=>{
      test.setTimeout(75000)
      await start(page,mode,'CM2',['fraction','rectangle','alphabet'],2)
      const [p,d,total] = (await text(page)).match(/\d+/g).map(Number)
      await expect(page.locator('.diagram circle')).toHaveCount(p)
      await expect(page.locator('.diagram rect')).toHaveCount(d)
      await capture(page,mode==='practice'?'fractions':null)
      await input(page).fill(String(total*p/d))
      await advance(page,mode)
      const rectangle = await text(page)
      const [a,b] = rectangle.match(/\d+/g).map(Number)
      await expect(page.locator('.diagram rect')).toHaveCount(1)
      await capture(page,mode==='learning'?'rectangle':null)
      await input(page).fill(rectangle.includes('aire')?a*b+' cm²':2*(a+b)+' cm')
      await advance(page,mode)
      await reorder(page,'keyboard')
      await capture(page,mode==='learning'?'alphabet':null)
      await advance(page,mode,true)
      await expect(page.locator('.session-score strong')).toHaveText(mode==='assessment'?'20 / 20':'3 / 3')
      await click(page,'Nouvelle séance')
      await start(page,mode,'4e',['pythagore'])
      const [x,y]=(await text(page)).match(/\d+/g).map(Number)
      await expect(page.locator('.diagram polygon')).toHaveCount(1)
      await capture(page,mode==='practice'?'pythagore':null)
      await input(page).fill(Math.round(Math.hypot(x,y))+' cm')
      await advance(page,mode,true)
      await expect(page.locator('.session-score strong')).toHaveText(mode==='assessment'?'20 / 20':'1 / 1')
    })
  })
}

test('cadran au pointeur, sélection des minutes et reprise invitée au clavier',async({page,context})=>{
  test.setTimeout(45000)
  await page.setViewportSize({width:320,height:740})
  await page.goto('/')
  await page.waitForFunction(()=>!!navigator.serviceWorker.controller)
  await context.setOffline(true)
  await start(page,'practice','CE2',['horloge'],2)
  const [h,m]=(await text(page)).match(/\d+/g).map(Number)
  const dial = page.locator('.dial')
  await dial.evaluate(el=>el.scrollIntoView({block:'center'}))
  const rect = await dial.boundingBox()
  for (const [r,angle] of [[.2,h*Math.PI/6],[.39,m*Math.PI/30]]) {
    await dial.click({position:{x:rect.width*(.5+r*Math.sin(angle)),y:rect.height*(.5-r*Math.cos(angle))}})
  }
  await click(page,'Faire une pause')
  await resume(page)
  await expect(input(page)).toHaveValue((h%12||12)+' h '+String(m).padStart(2,'0'))
  await capture(page,'horloge')
  await accessible(page)
  await page.locator('.hand-fields select').last().press('Tab')
  await page.keyboard.press('Enter')
  await expect(page.locator('.session-score strong')).toHaveText('1 / 1')
  await page.reload()
  await expect(page.locator('#session-setup')).toBeVisible()
  await expect(page.locator('#session-stage')).toBeEmpty()
})

test('reprise du classement saisi, séparateurs alternatifs et conservation des étiquettes',async({page})=>{
  await start(page,'practice','CM2',['alphabet'])
  const words = await page.locator('.tile').allTextContents()
  const order = [words[1],words[0],words[2]]
  for (const separator of [' ',' ; ']) {
    const value = order.join(separator)
    await input(page).fill(value)
    await click(page,'Faire une pause')
    await resume(page)
    await expect(input(page)).toHaveValue(value)
    await expect(page.locator('.tile')).toHaveText(order)
    await expect(input(page)).toHaveAttribute('autocorrect','off')
  }
})

test('guidage concurrent, abandon périmé, récupération et aucune correction en cours de série',async({page,context})=>{
  test.setTimeout(50000)
  await page.goto('/#parents')
  await page.waitForFunction(()=>!!navigator.serviceWorker.controller)
  await create(page,'Flocon')
  await start(page,'practice','CE2',['monnaie','associer'])
  const other = await context.newPage()
  await other.goto('/#entrainement')
  await resume(other)
  await context.setOffline(true)
  await click(page,'Résoudre par étapes')
  await page.locator('.guide input').nth(3).fill('essai <b>10 €</b>')
  await click(page,'J’ai besoin d’aide')
  await expect(page.locator('.pause-note')).toContainText('enregistré sur cet appareil')
  await click(other,'Faire une pause')
  await click(other,'Abandonner')
  await click(other,'Confirmer l’abandon')
  await expect(other.locator('#session-alert')).toContainText('concurrente')
  await click(other,'Relire la séance')
  await resume(other)
  await expect(other.locator('.guide input').nth(3)).toHaveValue('essai <b>10 €</b>')
  await expect(other.locator('.clues p')).toHaveCount(1)
  await input(other).fill('0 €')
  await advance(other,'practice')
  await expect(other.locator('.clues p')).toHaveCount(0)
  await expect(other.locator('.matches select')).toHaveCount(3)
  await expect(other.locator('#session-stage')).not.toContainText('attendue')
  expect(await other.pageErrors()).toEqual([])
})
