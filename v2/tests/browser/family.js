import { expect } from '@playwright/test'

export async function create(page, name, grade = 'CE2', avatar = 'Lion') {
  await page.locator('#add').click()
  await page.locator('#nickname').fill(name)
  await page.getByRole('radio', { name: avatar }).check()
  await page.locator('#grade').selectOption(grade)
  await page.getByText('Enregistrer', {exact:true}).click()
  await expect(page.locator('#editor')).toBeHidden()
  await expect(page.locator('#children')).toContainText(name)
}

export async function registry(page) {
  return page.evaluate(async () => new Promise((resolve, reject) => {
    const req = indexedDB.open('atelier-cartable-v2')
    req.onerror = () => reject(req.error)
    req.onsuccess = () => {
      const db = req.result
      const read = db.transaction('family').objectStore('family').get('local')
      read.onsuccess = () => resolve(read.result)
      db.close()
    }
  }))
}
