import { catalogue } from '../src/content/catalogue.js'
import { bank } from '../src/engine/sheet.js'
import { paperExamples } from './paper-examples.mjs'

const examples=[
  ['5e',0,'cle-saule','sur le banc','Son ombre rendrait un coin de la cour plus frais.'],
  ['4e',1,'presse-passerelle','des piétons peuvent traverser','Pour le moment, la passerelle est ouverte aux piétons.'],
  ['3e',2,'voix-imprimees','une scène inventée fait imaginer un risque réel lié à la diffusion clandestine',
    'Je crois que les volets étaient verts, mais les photos ne le montrent pas.'],
]
const groups=examples.map(([grade,level,id,reading,writing])=>['Cycle 4 · Lire, comprendre et réviser · '+grade,[
  bank(catalogue(grade).find(topic=>topic.id==='lecturescollege'),level).find(q=>q.data.textId===id&&q.answer===reading),
  bank(catalogue(grade).find(topic=>topic.id==='ecritscollege'),level).find(q=>q.answer===writing),
]])
await paperExamples({title:'Lumélan · 13D.5 · Lecture, écriture et corrigés',file:'../docs/lot-13d5/Exemples-A4.pdf',groups})
