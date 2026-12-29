import { test, expect } from '@playwright/test'

// Seuls les modules nécessaires au stockage sont chargés, sans bundle de test dans dist.
test('IndexedDB natif, concurrence entre onglets et séparation de profils', async ({ context }) => {
  await context.route('**/{storage,domain,engine}/*.js', route => {
    const file = new URL(route.request().url()).pathname
    if (!['/storage/database.js', '/storage/transfer.js', '/storage/schema.js', '/storage/homework.js', '/domain/family.js', '/domain/periods.js', '/storage/drafts.js', '/engine/work.js'].includes(file)) return route.abort()
    return route.fulfill({ path: 'src' + file, contentType: 'text/javascript' })
  })
  await context.route('**/fixture', route => route.fulfill({ contentType: 'text/html', body: '<!doctype html>' }))
  const pages = await Promise.all([context.newPage(), context.newPage()])
  for (const page of pages) {
    await page.goto('/fixture')
    await page.evaluate(async () => {
      const { openStorage } = await import('/storage/database.js')
      window.client = await openStorage()
    })
  }
  const results = await Promise.all(pages.map(page => page.evaluate(async () => {
    try {
      return await window.client.forProfile('a').commit('state', 0, { fixture: 1 })
    } catch (error) {
      return error.name
    }
  })))
  expect(results).toEqual(expect.arrayContaining([1, 'ConflictError']))
  expect(await pages[1].evaluate(async () => {
    const b = window.client.forProfile('b')
    const before = await b.read('state')
    await b.commit('state', 0, { fixture: 2 })
    return [before, (await window.client.forProfile('a').read('state')).value]
  })).toEqual([undefined, { fixture: 1 }])
})
