import assert from 'node:assert/strict'
import { readFileSync,writeFileSync } from 'node:fs'
import { PDFDocument,rgb } from 'pdf-lib'
import fontkit from '@pdf-lib/fontkit'
import { height,paginate,width } from '../src/print/pages.js'

// Réutilise les positions, cotes et polices de l’export A4 de l’application.
export async function paperExamples({title,file,groups}){
  const pdf=await PDFDocument.create()
  pdf.setTitle(title)
  pdf.setCreator('Lumélan')
  pdf.registerFontkit(fontkit)
  const fonts=await Promise.all([400,800].map(w=>pdf.embedFont(readFileSync(new URL(
    '../node_modules/@fontsource/nunito/files/nunito-latin-'+w+'-normal.woff',import.meta.url)),{subset:true})))
  const chars=fonts.map(font=>new Set(font.getCharacterSet()))
  for(const [heading,questions,options={}] of groups){
    assert(questions.every(Boolean),heading)
    const pages=paginate(questions,{mode:'both',title:heading,...options},
      (value,size,bold)=>fonts[Number(Boolean(bold))].widthOfTextAtSize(value,size))
    for(const {items} of pages){
      const sheet=pdf.addPage([width,height])
      for(const {value,x,y,x2,y2,size,bold,weight,color} of items){
        const ink=rgb(...color.slice(1).match(/../g).map(c=>parseInt(c,16)/255))
        if(value){
          const face=Number(Boolean(bold))
          assert(Array.from(value).every(c=>chars[face].has(c.codePointAt(0))),value)
          sheet.drawText(value,{font:fonts[face],size,x,y:height-y,color:ink})
        }else sheet.drawLine({start:{x,y:height-y},end:{x:x2??555,y:height-(y2??y)},thickness:weight??.75,color:ink})
      }
    }
  }
  writeFileSync(file,await pdf.save())
}
