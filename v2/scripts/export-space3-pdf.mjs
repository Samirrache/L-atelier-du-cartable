// Exemples choisis dans les banques, avec la pagination et les polices de Lumélan.
// Depuis v2 : node scripts/export-space3-pdf.mjs
import { catalogue } from '../src/content/catalogue.js'
import { bank } from '../src/engine/sheet.js'
import { paperExamples } from './paper-examples.mjs'

const samples=[
  ['CM1',[['contourscycle3','perimeter'],['airescycle3','gridArea'],['tempscycle3','readDial']]],
  ['CM2',[['airescycle3','areaUnits'],['anglescycle3','composeAngles'],['symetriecycle3','reflect']]],
  ['6e',[['contourscycle3','diskPerimeter'],['anglescycle3','protractor'],['solidescycle3','stacks']]],
]
const groups=samples.map(([grade,notions])=>['Grandeurs et géométrie · '+grade,
  notions.map(([id,model])=>bank(catalogue(grade).find(t=>t.id===id),1)
    .find(q=>q.data.model===model && (model!=='stacks'||q.data.figure) && (model!=='diskPerimeter'||q.data.unit)))])
await paperExamples({title:'Lumélan · 13C.2 · Fiches et corrigés du CM1 à la 6e',file:'../docs/lot-13c2/Exemples-A4.pdf',groups})
