// Exécuter depuis v2. Les fiches proviennent des banques et ateliers de l’application.
import { catalogue } from '../src/content/catalogue.js'
import { readingClasses } from '../src/content/reading-cycle.js'
import { readingWorkshops } from '../src/content/reading-workshops.js'
import { bank } from '../src/engine/sheet.js'
import { paperExamples } from './paper-examples.mjs'

const examples=[
  ['CM1',0,'pochevent','genre','Inès'],
  ['CM2',1,'vallon','documents','prêts'],
  ['6e',2,'cordee','interpretation','L’auteur affirme qu’il a vu les traces.'],
]
const groups=examples.map(([grade,level,id,model,answer])=>{
  const questions=(notion)=>bank(catalogue(grade).find(topic=>topic.id===notion),level)
  return ['Lecture et écriture · '+grade,[
    questions('lecturescycle').find(q=>q.data.textId===id && q.data.model===model),
    questions('ecritscycle').find(q=>q.answer===answer),
  ]]
})
await paperExamples({title:'Lumélan · 13C.5 · Fiches et corrigés',file:'../docs/lot-13c5/Exemples-A4.pdf',groups})

const workshopSheets=readingClasses.flatMap(grade=>{
  const workshops=readingWorkshops(grade)
  const copy=workshops.find(task=>task.key==='lecture-copie')
  const dictation=workshops.find(task=>task.key==='lecture-dictee')
  const question={grade,notion:'ecritscycle',subject:'francais',difficulty:'Atelier accompagné',type:'correction'}
  return [
    ['Copie et relecture · '+grade,[{
      ...question,prompt:copy.cue,data:{reading:{title:'Modèle de copie',lines:copy.model}},
    }],{mode:'sheet',roomy:true}],
    ['Dictée avec un adulte · '+grade,[{
      ...question,prompt:dictation.cue+' '+dictation.studentGuide.join(' '),
      answer:dictation.model[0],explanation:'Repères de relecture · '+dictation.review.join(' '),
    }],{roomy:true}],
  ]
})
await paperExamples({title:'Lumélan · 13C.5 · Copie, dictée et textes réservés',file:'../docs/lot-13c5/Ateliers-A4.pdf',groups:workshopSheets})
