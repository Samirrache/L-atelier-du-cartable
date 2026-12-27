// Depuis v2, après mise à jour des captures si les écrans ont changé.
import { chromium } from 'playwright'
import { preview } from 'vite'
import { PDFDocument } from 'pdf-lib'
import assert from 'node:assert/strict'

const server=await preview({build:{outDir:'public'}})
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH})
try {
  const page=await browser.newPage({locale:'fr-FR'})
  await page.emulateMedia({media:'print'})
  await page.goto('http://127.0.0.1:4174/guide-parents.html')
  const issues=await page.evaluate(async()=>{
    await document.fonts.ready
    await Promise.all(Array.from(document.images,i=>i.decode()))
    return Array.from(document.querySelectorAll('section')).filter(s=>
      s.scrollWidth>s.clientWidth || s.scrollHeight>s.clientHeight ||
      s.querySelector('footer').getBoundingClientRect().bottom>s.getBoundingClientRect().bottom-30
    ).map(s=>s.id)
  })
  assert.deepEqual(issues,[])
  const bytes=await page.pdf({path:'public/guide-parents.pdf',preferCSSPageSize:true,printBackground:true,tagged:true,outline:true})
  assert.equal((await PDFDocument.load(bytes)).getPageCount(),12)
} finally {await browser.close(); await server.close()}
