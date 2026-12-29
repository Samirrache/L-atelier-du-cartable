import { catalogue } from '../src/content/catalogue.js'
import { bank } from '../src/engine/sheet.js'
import { paperExamples } from './paper-examples.mjs'

const examples=[
  ['5e', [['dependancescycle4','classify',0],['algorithmescycle4','route',0],['hasardcycle4','chance',0]]],
  ['4e', [['statistiquescycle4','pie',1],['statistiquescycle4','median',1],['algorithmescycle4','branch',1]]],
  ['3e', [['dependancescycle4','graph',1],['statistiquescycle4','histogram',1],['hasardcycle4','doubleDraw',1]]],
]
const groups=examples.map(([grade,tasks])=>['Cycle 4 · Données, dépendances et algorithmes · '+grade,tasks.map(([id,model,level])=>
  bank(catalogue(grade).find(topic=>topic.id===id),level).find(q=>q.data.model===model))])
await paperExamples({title:'Lumélan · 13D.3 · Fiches et corrigés',file:'../docs/lot-13d3/Exemples-A4.pdf',groups})
