// Exécuter depuis v2 après compilation. Navigateur local et profil fictif.
import assert from 'node:assert/strict'
import { mkdirSync } from 'node:fs'
import { chromium } from 'playwright'
import { preview } from 'vite'
import AxeBuilder from '@axe-core/playwright'
import { create } from '../tests/browser/family.js'

const baseURL='http://127.0.0.1:4174'
const server=await preview()
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH})
const routes=['accueil','profils','annee','explorer','lecons','entrainement','evaluation','fiches',
  'devoirs','erreurs','revisions','jeux','progression','reussites','parents']
const formats=[
  {width:320,height:680,theme:'dark',size:'200'},
  {width:390,height:844,theme:'light',size:'100'},
  {width:768,height:1024,theme:'soft',size:'100'},
  {width:1440,height:900,theme:'dark',size:'100'},
]
const captures={
  390:{accueil:'accueil-mobile',entrainement:'seance-mobile'},
  768:{explorer:'exploration-tablette',lecons:'lecons-tablette'},
  1440:{parents:'parents-ordinateur',progression:'progression-ordinateur'},
}
const archive=process.argv[2]
const results=[]
try {
  for(const {width,height,theme,size} of formats){
    const context=await browser.newContext({baseURL,viewport:{width,height},locale:'fr-FR',reducedMotion:'reduce'})
    const page=await context.newPage()
    const requests=[]
    context.on('request',req=>requests.push([req.method(),req.url()]))
    const go=route=>page.goto('/#'+route)
    await go('parents')
    await page.waitForFunction(()=>!!navigator.serviceWorker.controller)
    await context.setOffline(true)
    await create(page,'Lune',width<400?'CP':'4e','Panda')
    await page.locator('#display-options').click()
    await page.selectOption('#accessibility [name=theme]',theme)
    await page.selectOption('#accessibility [name=size]',size)
    await page.locator('#display-close').click()
    for(const route of routes){
      await go(route)
      if(route==='annee' || route==='explorer'){
        const groups=page.locator('#parcours .path-chapters > details')
        assert(await groups.count()>0,route)
        for(const group of await groups.all()){
          const count=await group.locator('.path-topic').count()
          const label=await group.locator('summary').textContent()
          assert(label.endsWith(' · '+count+(count===1?' activité':' activités')),label)
        }
      }
      if(route==='parents'){
        await page.locator('#about > summary').press('Enter')
        await page.locator('#contact > summary').press('Enter')
        await page.locator('#about + details > summary').press('Enter')
      }
      await page.evaluate(async()=>{await document.fonts.ready})
      const overflow=await page.evaluate(()=>{
        const outside=[...document.querySelectorAll('main :is(button,input,select,a,textarea)')].filter(el=>{
          const rect=el.getBoundingClientRect()
          return rect.width && (rect.left<-.5 || rect.right>innerWidth+.5)
        })
        return {page:document.documentElement.scrollWidth-innerWidth,controls:outside.map(e=>e.id||e.textContent.slice(0,40))}
      })
      const audit=await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21a','wcag21aa']).analyze()
      const violations=audit.violations.map(v=>({id:v.id,targets:v.nodes.map(n=>n.target.join(' '))}))
      results.push({route,width,height,theme,size,overflow,violations})
      const name=captures[width]?.[route]
      if(archive && name){
        mkdirSync(archive,{recursive:true})
        if(route==='entrainement'){
          await page.fill('#session-count','2')
          await page.locator('#session-setup button').click()
          await page.locator('#session-stage [name=answer]').waitFor()
        }
        if(route==='parents') await page.locator('#about > summary').scrollIntoViewIfNeeded()
        await page.screenshot({path:archive+'/'+name+'.png'})
      }
    }
    assert.deepEqual(await page.pageErrors(),[])
    for(const [method,address] of requests){
      const url=new URL(address)
      assert(method==='GET' && url.origin===baseURL && !url.search)
    }
    await context.close()
  }
  console.log(JSON.stringify({browser:browser.version(),results},null,2))
  const failures=results.filter(r=>r.overflow.page || r.overflow.controls.length || r.violations.length)
  assert.deepEqual(failures,[])

} finally {
  await browser.close()
  await server.close()
}
