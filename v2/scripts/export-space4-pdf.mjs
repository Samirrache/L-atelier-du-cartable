import { catalogue } from '../src/content/catalogue.js'
import { bank } from '../src/engine/sheet.js'
import { paperExamples } from './paper-examples.mjs'

const examples=[
  ['5e', [['transformationscycle4','axial',2],['volumescycle4','net',2],['figurescycle4','triangles',2]]],
  ['4e', [['theoremescycle4','intercept',0],['theoremescycle4','trigAngle',0],['volumescycle4','volume',0]]],
  ['3e', [['theoremescycle4','intercept',1],['transformationscycle4','dilate',1],['volumescycle4','volume',1]]],
]
const groups=examples.map(([grade,tasks])=>['Cycle 4 · Géométrie et mesures · '+grade,tasks.map(([id,model,level])=>
  bank(catalogue(grade).find(topic=>topic.id===id),level).find(q=>q.data.model===model))])
await paperExamples({title:'Lumélan · 13D.2 · Fiches et corrigés',file:'../docs/lot-13d2/Exemples-A4.pdf',groups})
