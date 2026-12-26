import { test,expect,devices } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'
import { create } from './family.js'

test.use({viewport:{width:320,height:800},locale:'fr-FR',hasTouch:true,reducedMotion:'reduce'})
const press=(p,name)=>p.getByRole('button',{name,exact:true}).first().click()
const panel=p=>p.locator('.speech-panel')
const spoken=p=>p.evaluate(()=>window.log)
const active=p=>p.evaluate(()=>window.nowSpeaking?.text ?? '')
const end=p=>p.evaluate(()=>window.finish())
const rate=p=>panel(p).getByLabel('Vitesse')
const voice=p=>panel(p).getByLabel('Voix française')
const lesson=async p=>{
  await p.goto('/#lecons')
  await press(p,'Additions')
}
async function open(p,mode='local') {
  await p.addInitScript(mode=>{
    window.log=[]
    window.nowSpeaking=null
    const remote={name:'Distante',lang:'fr-FR',voiceURI:'network',localService:false}
    const local={name:'Lou',lang:'fr-FR',voiceURI:'lou',localService:true}
    const other={name:'Sacha',lang:'fr-CA',voiceURI:'sacha',localService:true}
    const list=[remote,{...local,name:'Anglais',lang:'en-US'},{name:'Inconnue',lang:'fr'}]
    const api=new EventTarget()
    const names=mode==='local'?[...list,local,other]:[...list]
    window.install=()=>{
      names.push(local)
      api.dispatchEvent(new Event('voiceschanged'))
    }
    window.uninstall=()=>{
      names.splice(list.length)
      api.dispatchEvent(new Event('voiceschanged'))
    }
    window.finish=()=>{
      const item=window.nowSpeaking
      window.nowSpeaking=null
      item?.onend()
    }
    api.getVoices=()=>names
    api.speak=u=>{
      if (window.nowSpeaking || !names.includes(u.voice) || u.voice.localService!==true ||
          !u.lang.startsWith('fr')) window.unsafe=true
      window.nowSpeaking=u
      window.log.push({text:u.text,voice:u.voice?.name,rate:u.rate})
      u.onstart()
    }
    api.cancel=()=>{
      const old=window.nowSpeaking
      window.nowSpeaking=null
      setTimeout(()=>old?.onend(),1)
    }
    Object.defineProperty(window,'speechSynthesis',{value:mode==='missing'?undefined:api})
    Object.defineProperty(window,'SpeechSynthesisUtterance',{value:class {constructor(text){this.text=text}}})
  },mode)
  await p.goto('/')
  await p.waitForFunction(()=>!!navigator.serviceWorker.controller)
  await p.context().setOffline(true)
}
test.beforeEach(async({context,baseURL})=>{
  context.on('request',r=>{
    expect(new URL(r.url()).origin).toBe(baseURL)
    expect(r.method()).toBe('GET')
  })
})
test.afterEach(async({page})=>{
  expect(await page.pageErrors()).toEqual([])
  expect(await page.evaluate(()=>!!window.unsafe)).toBe(false)
})

test('leçon, exemple et résumé, surlignage, interruption et aucun cumul à 320 px',async({page})=>{
  await open(page)
  await lesson(page)
  expect(await spoken(page)).toEqual([])
  await press(page,'Écouter la leçon')
  expect(await active(page)).toBe('Additions')
  await expect(page.locator('.speaking')).toHaveText('Additions')
  await end(page)
  expect(await active(page)).toMatch(/^Pour ajouter/)
  await expect(voice(page).locator('option')).toHaveText(['Lou · fr-FR','Sacha · fr-CA'])
  expect(await page.evaluate(()=>document.querySelector('main').scrollWidth-document.querySelector('main').clientWidth)).toBe(0)
  const audit=await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa']).analyze()
  expect(audit.violations.map(v=>[v.id,v.nodes.map(n=>n.target)])).toEqual([])
  await page.screenshot({path:'test-results/8b/lecture.png'})
  await press(page,'Écouter l’exemple')
  expect(await active(page)).toContain('quatre perles')
  await press(page,'Écouter le résumé')
  expect(await active(page)).toBe('À retenir')
  await end(page)
  expect(await active(page)).toContain('quatre plus trois égale sept')
  await end(page)
  await expect(panel(page)).toContainText('terminée')
  await page.getByRole('button',{name:'Réécouter'}).press('Enter')
  await page.keyboard.press('Tab')
  await expect(page.getByRole('button',{name:'Arrêter'})).toBeFocused()
  await page.keyboard.press('Space')
  await expect(page.getByRole('button',{name:'Écouter le résumé'})).toBeFocused()
  await expect(panel(page)).toHaveCount(0)
  expect(await active(page)).toBe('')
  await press(page,'Écouter la leçon')
  await press(page,'Toutes mes leçons')
  await expect.poll(()=>active(page)).toBe('')
})

test('absence d’API, le texte reste lisible',async({page})=>{
  await open(page,'missing')
  await lesson(page)
  await press(page,'Écouter la leçon')
  await expect(panel(page)).toContainText('Aucune voix française locale disponible')
  await expect(page.locator('.memo')).toBeVisible()
  expect(await spoken(page)).toEqual([])
})

test('voix distantes ou non certifiées refusées, arrivée et perte de voix, panne',async({page})=>{
  await open(page,'remote')
  await lesson(page)
  await press(page,'Écouter la leçon')
  await expect(panel(page)).toContainText('Aucune voix française locale disponible')
  await page.evaluate(()=>window.install())
  expect(await spoken(page)).toEqual([])
  await press(page,'Lire')
  expect(await active(page)).toBe('Additions')
  await page.evaluate(()=>window.nowSpeaking.onerror())
  await expect(panel(page)).toContainText('Lecture indisponible')
  await press(page,'Réessayer')
  await page.evaluate(()=>window.uninstall())
  await expect(panel(page)).toContainText('Aucune voix française locale')
  expect(await active(page)).toBe('')
})

for (const mode of ['learning','practice','assessment']) {
  test(mode+' · lecture de l’énoncé visible seulement, correction au moment autorisé et note intacte',async({page})=>{
    await open(page)
    await page.goto(mode==='assessment'?'/#evaluation':'/#entrainement')
    if (mode!=='assessment') await page.locator('[name=mode][value='+mode+']').check()
    await page.locator('#session-count').fill('2')
    await page.locator('#session-setup button').click()
    for (let i=0;i<2;i++) {
      const prompt=await page.locator('#session-prompt').innerText()
      const [a,b]=prompt.match(/\d+/g).map(Number)
      const field=page.locator('#session-stage [name=answer]')
      await field.fill('mon secret')
      const before=(await spoken(page)).length
      await press(page,'Écouter l’énoncé')
      const words=['zéro','un','deux','trois','quatre','cinq','six','sept','huit','neuf','dix']
      expect(await active(page)).toBe('Calcule : '+words[a]+' plus '+words[b]+'.')
      await end(page)
      expect((await spoken(page)).length).toBe(before+1)
      await expect(page.locator('.session-correction')).toHaveCount(0)
      await press(page,'Réécouter')
      await field.fill(String(a+b))
      await press(page,'Valider ma réponse')
      await expect.poll(()=>active(page)).toBe('')
      if (mode==='learning' && !i) {
        await press(page,'Écouter le corrigé')
        expect(await active(page)).toContain('Réponse attendue')
        await end(page)
        expect(await active(page)).toContain('On part de')
        await press(page,'Question suivante')
        await expect.poll(()=>active(page)).toBe('')
      }
    }
    await expect(page.locator('.session-score strong')).toHaveText(mode==='assessment'?'20 / 20':'2 / 2')
    await expect(page.locator('.session-correction')).not.toContainText(['Indices consultés','Indices consultés'])
    const detail=page.locator('#session-stage details[open]').first()
    await detail.getByRole('button',{name:'Écouter le corrigé'}).click()
    expect(await active(page)).toContain('Réponse attendue')
    await detail.locator('summary').click()
    await expect.poll(()=>active(page)).toBe('')
    expect(JSON.stringify(await spoken(page))).not.toContain('mon secret')
  })
}

test('préférences par profil après fermeture, changement dans un autre onglet et invité temporaire',async({page,context})=>{
  test.setTimeout(60000)
  await open(page)
  await page.goto('/#parents')
  await create(page,'Lune','CP')
  await lesson(page)
  await press(page,'Écouter la leçon')
  await rate(page).selectOption('0.8')
  await voice(page).selectOption({index:1})
  expect((await spoken(page)).at(-1)).toMatchObject({rate:0.8,voice:'Sacha'})
  const second=await context.newPage()
  await second.goto('/#parents')
  await create(second,'Soleil','CP')
  await expect.poll(()=>active(page)).toBe('')
  await lesson(page)
  await press(page,'Écouter la leçon')
  expect((await spoken(page)).at(-1)).toMatchObject({rate:1,voice:'Lou'})
  await page.goto('/#profils')
  await expect.poll(()=>active(page)).toBe('')
  await page.locator('#choices button').filter({hasText:'Lune'}).click()
  await expect(page.locator('#greeting')).toContainText('Lune')
  await page.reload()
  await lesson(page)
  await press(page,'Écouter la leçon')
  expect((await spoken(page)).at(-1)).toMatchObject({rate:0.8,voice:'Sacha'})
  await page.goto('/#profils')
  await page.locator('#guest').click()
  await lesson(page)
  await press(page,'Écouter la leçon')
  expect((await spoken(page)).at(-1)).toMatchObject({rate:1,voice:'Lou'})
  await rate(page).selectOption('1.4')
  const records=await page.evaluate(()=>new Promise(resolve=>{
    const request=indexedDB.open('atelier-cartable-v2')
    request.onsuccess=()=>{
      const db=request.result
      const all=db.transaction('snapshots').objectStore('snapshots').getAll()
      all.onsuccess=()=>resolve(all.result.filter(r=>r.key==='speech-v1'))
      db.close()
    }
  }))
  expect(records).toHaveLength(1)
  expect(records[0].value.rate).toBe(0.8)
})

test.describe('Android simulé',()=>{
  const {viewport,userAgent,deviceScaleFactor,isMobile,hasTouch}=devices['Pixel 5']
  test.use({viewport,userAgent,deviceScaleFactor,isMobile,hasTouch})
  test('pause et reprise au mot ou au passage, réglage tactile et page masquée',async({page})=>{
    await open(page)
    await lesson(page)
    await page.getByRole('button',{name:'Écouter l’exemple'}).tap()
    const text=await active(page)
    await press(page,'Pause')
    expect(await active(page)).toBe('')
    await press(page,'Reprendre')
    expect(await active(page)).toBe(text)
    await page.evaluate(()=>window.nowSpeaking.onboundary({name:'word',charIndex:3}))
    await press(page,'Pause')
    await press(page,'Reprendre')
    expect(await active(page)).toBe(text.slice(3))
    await rate(page).selectOption('0.6')
    expect((await spoken(page)).at(-1).rate).toBe(0.6)
    await page.evaluate(()=>{
      Object.defineProperty(document,'hidden',{value:true})
      document.dispatchEvent(new Event('visibilitychange'))
    })
    expect(await active(page)).toBe('')
  })
})

test('fiche agrandie sans champ personnel, feuille seule et changement de présentation',async({page})=>{
  await open(page)
  await page.goto('/#fiches')
  await page.locator('#amount').fill('1')
  await page.locator('#builder button').click()
  await page.locator('#print-options summary').click()
  await page.locator('#paper-name').fill('Loutre')
  await page.locator('#mode').selectOption('sheet')
  await page.getByText('Lire en texte agrandi').click()
  await press(page,'Écouter')
  expect(await active(page)).toMatch(/^Calcule : [a-zéèû -]+ plus [a-zéèû -]+\.$/)
  await page.locator('#mode').selectOption('both')
  await expect.poll(()=>active(page)).toBe('')
  await press(page,'Écouter')
  expect(await active(page)).toContain('On part de')
  expect(JSON.stringify(await spoken(page))).not.toContain('Loutre')
})

test('un indice doit avoir été demandé pour devenir écoutable',async({page})=>{
  await open(page)
  await page.goto('/#entrainement')
  await page.locator('#session-setup button').click()
  const hints=page.getByRole('button',{name:'Écouter mes indices'})
  await expect(hints).toHaveCount(0)
  await press(page,'J’ai besoin d’aide')
  await hints.click()
  expect(await active(page)).toContain('Indice un')
  await end(page)
  expect(await active(page)).toBe('')
  await expect(page.locator('.clues p')).toHaveCount(1)
})

test('deux fenêtres, la seconde lecture interrompt la première sans échange de contenu',async({page,context})=>{
  await open(page)
  await lesson(page)
  const other=await context.newPage()
  await open(other)
  await lesson(other)
  await press(page,'Écouter la leçon')
  expect(await active(page)).toBe('Additions')
  await press(other,'Écouter le résumé')
  await expect.poll(()=>active(page)).toBe('')
  expect(await active(other)).toBe('À retenir')
  expect(await other.pageErrors()).toEqual([])
})
