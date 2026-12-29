// Depuis v2, sortie standard CSV, synthèse par classe sur stderr.
import assert from 'node:assert/strict'
import { grades } from '../src/domain/family.js'
import { subjects,chapters,difficulties } from '../src/content/catalogue.js'
import { interactiveCatalogue } from '../src/content/activities.js'
import { library } from '../src/content/lessons.js'
import { documents } from '../src/content/references.js'
import { skillLabel,skillOf } from '../src/content/skills.js'
import { hintsFor } from '../src/content/hints.js'
import { choicesFor } from '../src/content/choices.js'
import { bank,seeded } from '../src/engine/sheet.js'
import { illustrate } from '../src/engine/activities.js'
import { replayable } from '../src/engine/replay.js'
import { isCorrect } from '../src/engine/answers.js'

const row=items=>console.log(items.map(s=>'"'+String(s ?? '').replaceAll('"','""')+'"').join(';'))
row(['Année','Classe','Matière','Chapitre','Notion','Identifiant','État','Version','Groupe interne',
  'Papier','Interactif','Leçon',...difficulties,'Référence','Lien','Application','Document P1',
  'Pages PDF','Ancrage','Objectif ou support','Portée','Contrôle documentaire','Limite'])
const ids=new Set(), signatures=new Map(), random=seeded(12), cache=new Map()
let total=0, choices=0
for (const grade of grades) {
  const lessons=library(grade)
  const all=interactiveCatalogue(grade)
  const live=all.filter(t=>t.status==='disponible')
  let volume=0
  for (const t of all) {
    const available=live.includes(t)
    const count=available?difficulties.map((_,level)=>{
      const pool=bank(t,level)
      for (const q of pool) {
        const visual=illustrate(q,random)
        const prompt=q.notion==='ordre'?q.prompt+' '+visual.items.join(' ; ')+'.':q.prompt
        const question={...q,prompt,visual,choices:choicesFor(q,random)}
        assert(replayable(question,level,cache),prompt)
        assert(isCorrect(q,q.answer),prompt)
        if (question.choices) {
          choices++
          assert.deepEqual(question.choices.filter(c=>isCorrect(q,c)),[q.answer])
        }
        for (const mode of ['learning','practice','assessment']) {
          const hints=hintsFor({grade,question,mode})
          assert.equal(hints.length,mode==='assessment'?0:3)
          assert(hints.every(s=>s.trim()))
        }
        if (signatures.has(q.signature)) assert.equal(signatures.get(q.signature),q.answer)
        signatures.set(q.signature,q.answer)
        ids.add(t.id)
        volume++
      }
      return pool.length
    }):['','','']
    const yes=b=>b?'oui':'non'
    row([t.year,grade,subjects[t.subject],chapters[t.chapter],t.label,t.id,t.status,available?t.version:'',
      available?skillLabel(skillOf(t.id)):'',yes(available&&!t.activity),yes(available),yes(lessons.some(l=>l.id===t.id)),
      ...count,t.reference,t.url,t.effectiveFrom,documents[t.document],t.pages?.join(', '),t.anchor ?? t.id,
      t.activity?t.label:t.objective,t.scope ?? 'Support interactif',
      t.verification ?? 'Référence liée à la notion support, attribution à confirmer',t.review])
  }
  total+=volume
  console.error('|',[grade,...Object.keys(subjects).map(s=>live.filter(t=>t.subject===s).length),
    live.filter(t=>!t.activity).length,live.length,lessons.length,all.length-live.length,volume].join(' | '),'|')
}
console.error({total,choices,notions:ids.size,signatures:signatures.size})
