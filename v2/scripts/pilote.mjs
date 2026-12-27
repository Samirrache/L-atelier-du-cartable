// Exporte les supports réellement utilisés, sans profil, sans tirage en séance.
import { writeFileSync,mkdirSync } from 'node:fs'
import { catalogue } from '../src/content/catalogue.js'
import { lessonFor } from '../src/content/lessons.js'
import { hintsFor } from '../src/content/hints.js'
import { bank } from '../src/engine/sheet.js'

const folder=process.argv[2] ?? 'test-results/pilote'
mkdirSync(folder,{recursive:true})
const lessons=[], questions=[]
for (const grade of ['CP','CE1','CE2']) {
  for (const topic of catalogue(grade).filter(t=>t.objectiveId)) {
    const {id,objectiveId,objective,progression,url,pages,label}=topic
    const {rule,example,diagram,steps,caution,summary}=lessonFor(topic)
    lessons.push([objectiveId,grade,label,objective,progression,url,pages[0],rule,example,
      diagram.join(' · '),steps.join(' '),caution,summary])
    for (const level of [0,1,2]) {
      for (const [index,q] of bank(topic,level).entries()) {
        const key=[objectiveId,level+1,index+1].join('/')
        const choices=q.data.options?.toSorted().join(' • ') ?? ''
        const hints=hintsFor({grade,mode:'learning',question:q})
        questions.push([key,grade,label,q.difficulty,q.data.passage ?? '',q.prompt,
          choices,q.answer,q.explanation,...hints])
      }
    }
  }
}
function exportCsv(name,header,rows) {
  const csv=[[...header,'Avis','À corriger','Date de relecture'],...rows.map(r=>[...r,'','',''])]
    .map(r=>r.map(v=>'"'+String(v).replaceAll('"','""')+'"').join(';')).join('\r\n')
  writeFileSync(folder+'/'+name+'.csv','\uFEFF'+csv+'\r\n')
}
exportCsv('Lecons',['ID 13A','Classe','Famille','Objectif travaillé','Progression','BO','Page PDF','Règle',
  'Exemple','Schéma','Étapes','Précaution','À retenir'],lessons)
exportCsv('Exercices',['ID / palier / rang','Classe','Famille','Difficulté','Message privé','Consigne',
  'Choix hors permutation','Réponse','Explication','Indice 1','Indice 2','Indice 3'],questions)
console.log(lessons.length,'leçons et',questions.length,'questions')
