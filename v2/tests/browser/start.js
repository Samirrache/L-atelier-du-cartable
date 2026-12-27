import { expect } from '@playwright/test'

export async function start(page,mode,grade,topics,level=1) {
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
  await expect(page.locator('#session-prompt')).toBeFocused()
}
