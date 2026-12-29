import { catalogue } from '../src/content/catalogue.js'
import { bank } from '../src/engine/sheet.js'
import { paperExamples } from './paper-examples.mjs'

const examples=[
  ['5e', [['syntaxeconfirmee','roles',2,'avec précaution'],['accordscomplexes','participle',2,'écrite'],
    ['parolesetphrases','reported',2,'« La navette arrive. »']]],
  ['4e', [['syntaxeconfirmee','propositions',1,'conjonction de subordination'],['tempsetdiscours','voice',1],
    ['motsencontexte','spelling',1,'événement']]],
  ['3e', [['parolesetphrases','reported',2,'discours indirect libre'],['accordscomplexes','participle',2,'ajouté'],
    ['tempsetdiscours','forms',2,'fallu']]],
]
const groups=examples.map(([grade,tasks])=>['Cycle 4 · Étude de la langue · '+grade,tasks.map(([id,model,level,value])=>
  bank(catalogue(grade).find(topic=>topic.id===id),level).find(q=>
    q.data.model===model&&(!value||(model==='forms'?q.answer.endsWith(value):q.answer===value))))])
await paperExamples({title:'Lumélan · 13D.4 · Étude de la langue et corrigés',file:'../docs/lot-13d4/Exemples-A4.pdf',groups})
