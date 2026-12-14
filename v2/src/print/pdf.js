import { PDFDocument, rgb } from 'pdf-lib'
import fontkit from '@pdf-lib/fontkit'
import regular from '@fontsource/nunito/files/nunito-latin-400-normal.woff?url'
import bold from '@fontsource/nunito/files/nunito-latin-800-normal.woff?url'
import { width, height } from './pages.js'

export async function makePDF(pages) {
  const pdf = await PDFDocument.create()
  pdf.registerFontkit(fontkit)
  const fonts = await Promise.all([regular,bold].map(async url => {
    const response = await fetch(url)
    if (!response.ok) throw new Error('Police indisponible')
    const font = await pdf.embedFont(await response.arrayBuffer(),{subset:true})
    return {font, codes:new Set(font.getCharacterSet())}
  }))
  for (const {items} of pages) {
    const sheet = pdf.addPage([width,height])
    for (const item of items) {
      const {x,value,size} = item
      const y = height-item.y
      const color = rgb(...item.color.slice(1).match(/../g).map(c=>parseInt(c,16)/255))
      if (value) {
        const {font,codes} = fonts[item.bold?1:0]
        if (Array.from(value).some(char => !codes.has(char.codePointAt(0)))) {
          throw new DOMException('Caractère non couvert','NotSupportedError')
        }
        sheet.drawText(value,{font,size,x,y,color})
      } else {
        sheet.drawLine({start:{x,y},end:{x:555,y},thickness:0.75,color})
      }
    }
  }
  return pdf.save()
}
