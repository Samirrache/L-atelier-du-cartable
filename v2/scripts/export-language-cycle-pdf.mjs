// Depuis v2. Exemples tirés des banques effectivement accessibles.
import { catalogue } from '../src/content/catalogue.js'
import { bank } from '../src/engine/sheet.js'
import { paperExamples } from './paper-examples.mjs'

const examples=[
  ['CM1',2,[
    ['phrasescycle','Est-ce que Lina ferme la porte ?'],
    ['accordscycle','Les fillettes sont arrivées.'],
    ['verbescycle','paie'],
    ['lexiquecycle','calme'],
  ]],
  ['CM2',1,[
    ['phrasescycle','des roseaux'],
    ['accordscycle','sèchent'],
    ['verbescycle','vînmes'],
    ['lexiquecycle','le bas du relief'],
  ]],
  ['6e',2,[
    ['phrasescycle','quand la terre se réchauffe'],
    ['accordscycle','ouverts'],
    ['verbescycle','prendriez'],
    ['lexiquecycle','l’adjectif meuble'],
  ]],
]
const groups=examples.map(([grade,level,rows])=>['Étude de la langue · '+grade,rows.map(([id,answer])=>
  bank(catalogue(grade).find(topic=>topic.id===id),level).find(question=>question.answer===answer))])
await paperExamples({title:'Lumélan · 13C.4 · Étude de la langue et corrigés',file:'../docs/lot-13c4/Exemples-A4.pdf',groups})
