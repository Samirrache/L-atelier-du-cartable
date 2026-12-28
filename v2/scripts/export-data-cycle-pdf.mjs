// Depuis v2 : node scripts/export-data-cycle-pdf.mjs
import { catalogue } from '../src/content/catalogue.js'
import { bank } from '../src/engine/sheet.js'
import { paperExamples } from './paper-examples.mjs'

const samples=[
  ['CM1',[['donneescycle3','chart'],['probabilitescycle3','likelihood']]],
  ['CM2',[['donneescycle3','pie'],['probabilitescycle3','twice']]],
  ['6e',[['donneescycle3','filter'],['probabilitescycle3','frequency'],['instructionscycle3','path']]],
]
const groups=samples.map(([grade,notions])=>['Données, hasard et chemins · '+grade,
  notions.map(([id,model])=>bank(catalogue(grade).find(t=>t.id===id),1)
    .find(q=>q.data.model===model&&(model!=='twice'||q.data.figure)&&(model!=='path'||q.data.input[3].length)))])
await paperExamples({title:'Lumélan · 13C.3 · Fiches et corrigés du CM1 à la 6e',file:'../docs/lot-13c3/Exemples-A4.pdf',groups})
