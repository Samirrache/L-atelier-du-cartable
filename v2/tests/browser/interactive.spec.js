import { test, expect } from '@playwright/test'

// Modules de production chargés dans un document de test, sans ajouter de route à la PWA.
test('évaluation hors réseau, réouverture et validation concurrente dans IndexedDB natif', async ({context})=>{
  const external = []
  const errors = []
  context.on('request',request=>{
    if (new URL(request.url()).origin!=='http://127.0.0.1:4174') external.push(request.url())
  })
  await context.route('**/fixture5a', route=>route.fulfill({contentType:'text/html',body:'<!doctype html>'}))
  await context.route('**/src/**',route=>{
    const file = new URL(route.request().url()).pathname
    const cycleModule = /^\/src\/(content|engine)\/(numbers[234]|space[34]|data4|data-figures4|language4(?:-[a-z]+)?|language-workshops4|reading4|reading-(?:bank|passages|workshops)4|writing-college4)\.js$/.test(file)
    if (!cycleModule && !/^\/src\/(engine|content|storage|domain)\/[a-z-]+\.(js|json)$/.test(file)) return route.abort()
    return route.fulfill({path:'.'+file,contentType:file.endsWith('.json')?'application/json':'text/javascript'})
  })

  async function openPage(){
    const page = await context.newPage()
    page.on('pageerror',error=>errors.push(error.message))
    await page.goto('/fixture5a')
    await page.evaluate(async()=>{
      const {openStorage} = await import('/src/storage/database.js')
      const {profileSessions} = await import('/src/storage/sessions.js')
      window.db = await openStorage()
      const {active} = await db.family()
      window.profileId = active ?? (await db.change({type:'create',name:'Lune',grade:'CP',avatar:'fox'})).active
      window.sessionClient = profileSessions(db,profileId,()=>0)
    })
    return page
  }

  const page = await openPage()
  await context.setOffline(true)
  const second = await page.evaluate(async()=>{
    const first = await sessionClient.start({mode:'assessment',grade:'CP',notions:['addition'],level:0,count:2})
    return sessionClient.answer(first,'3')
  })
  expect(second).toMatchObject({status:'question',answered:1,question:{prompt:'Calcule : 1 + 7.'}})
  expect(second.score).toBeUndefined()
  expect(second.feedback).toBeUndefined()
  expect(second.question.answer).toBeUndefined()
  await page.close()
  await context.setOffline(false)
  const tabs = await Promise.all([openPage(),openPage()])
  await context.setOffline(true)
  for (const tab of tabs) expect(await tab.evaluate(()=>sessionClient.resume())).toEqual(second)
  const results = await Promise.all(tabs.map(tab=>tab.evaluate(async token=>{
    try { return (await sessionClient.answer(token,'8')).score.outOf20 }
    catch(error){ return error.name }
  },second)))
  expect(results).toEqual(expect.arrayContaining([20,'ConflictError']))
  for (const tab of tabs) {
    const end = await tab.evaluate(()=>sessionClient.resume())
    expect(end).toMatchObject({answered:2,status:'completed',revision:3,score:{earned:2,maximum:2,outOf20:20}})
    expect(end.corrections.map(q=>q.expected)).toEqual(['3','8'])
  }
  expect(external).toEqual([])
  expect(errors).toEqual([])
})
