import { catalogue } from '../src/content/catalogue.js'
import { bank } from '../src/engine/sheet.js'
import { paperExamples } from './paper-examples.mjs'

const samples=[
  ['5e', [['rationnelscycle4','axis'],['rationnelscycle4','decimalBasics'],['algebrecycle4','equation']]],
  ['4e', [['rationnelscycle4','fractionOps'],['puissancescycle4','scientific'],['algebrecycle4','equation']]],
  ['3e', [['divisibilitecycle4','irreducible'],['algebrecycle4','product'],['algebrecycle4','expand']]],
]
const groups=samples.map(([grade,tasks])=>['Cycle 4 · Nombres et calculs · '+grade,tasks.map(([id,model])=>
  bank(catalogue(grade).find(topic=>topic.id===id),grade==='5e'?2:1).find(q=>q.data.model===model))])
await paperExamples({title:'Lumélan · 13D.1 · Fiches et corrigés',file:'../docs/lot-13d1/Exemples-A4.pdf',groups})
