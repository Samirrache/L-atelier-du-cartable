// Exemples choisis dans les banques, avec la pagination et les polices de Lumélan.
// Depuis v2 : node scripts/export-space3-pdf.mjs
import assert from 'node:assert/strict'
import { readFileSync, writeFileSync } from 'node:fs'
import { PDFDocument, rgb } from 'pdf-lib'
import fontkit from '@pdf-lib/fontkit'
import { catalogue } from '../src/content/catalogue.js'
import { bank } from '../src/engine/sheet.js'
import { height, paginate, width } from '../src/print/pages.js'

const pdf=await PDFDocument.create()
pdf.setTitle('Lumélan · 13C.2 · Fiches et corrigés du CM1 à la 6e')
pdf.setCreator('Lumélan')
pdf.registerFontkit(fontkit)
const fonts=await Promise.all([400,800].map(w=>pdf.embedFont(readFileSync(new URL(
  '../node_modules/@fontsource/nunito/files/nunito-latin-'+w+'-normal.woff',import.meta.url)),{subset:true})))
const characterSets=fonts.map(font=>new Set(font.getCharacterSet()))
const samples=[
  ['CM1',[['contourscycle3','perimeter'],['airescycle3','gridArea'],['tempscycle3','readDial']]],
  ['CM2',[['airescycle3','areaUnits'],['anglescycle3','composeAngles'],['symetriecycle3','reflect']]],
  ['6e',[['contourscycle3','diskPerimeter'],['anglescycle3','protractor'],['solidescycle3','stacks']]],
]
for(const [grade,notions] of samples){
  const questions=notions.map(([id,model])=>bank(catalogue(grade).find(t=>t.id===id),1)
    .find(q=>q.data.model===model && (model!=='stacks'||q.data.figure) && (model!=='diskPerimeter'||q.data.unit)))
  assert(questions.every(Boolean),grade)
  const pages=paginate(questions,{mode:'both',title:'Grandeurs et géométrie · '+grade},
    (value,size,bold)=>fonts[Number(Boolean(bold))].widthOfTextAtSize(value,size))
  for(const {items} of pages){
    const sheet=pdf.addPage([width,height])
    for(const {value,x,y,x2,y2,size,bold,weight,color} of items){
      const ink=rgb(...color.slice(1).match(/../g).map(c=>parseInt(c,16)/255))
      if(value){
        const face=Number(Boolean(bold))
        assert(Array.from(value).every(c=>characterSets[face].has(c.codePointAt(0))),value)
        sheet.drawText(value,{font:fonts[face],size,x,y:height-y,color:ink})
      } else sheet.drawLine({start:{x,y:height-y},end:{x:x2??555,y:height-(y2??y)},thickness:weight??.75,color:ink})
    }
  }
}
writeFileSync('../docs/lot-13c2/Exemples-A4.pdf',await pdf.save())
