// Exécuter depuis v2. Les documents officiels restent hors du build.
import { writeFileSync } from 'node:fs'
import { interactiveCatalogue } from '../src/content/activities.js'
import { skills,skillOf } from '../src/content/skills.js'
import { grades } from '../src/domain/family.js'

const files={
  m2:'2024-c2-maths',f2:'2024-c2-francais',m3:'2025-c3-maths',f3:'2025-c3-francais',
  m4:'2026-c4-maths',f4:'2026-c4-francais',old:'2020-c4',calendar:'calendrier-2026',
}
const rows=[['Groupe interne','Intitulé','Classe','Matière','Notion','Support','Ancrage','Document P1','Pages PDF','Limite']]
for (const topic of grades.flatMap(interactiveCatalogue).filter(t=>t.status==='disponible')) {
  const skill=skillOf(topic.id)
  const scope=topic.document==='calendar'?'Calendrier uniquement, annexes P2 attendues':
    topic.subject==='culture'?'Contexte de cycle uniquement':
    topic.document==='old'?'Cycle, répartition annuelle à confirmer':
    topic.activity?'Support interactif rattaché à un objectif':'Voir le registre du lot 4'
  rows.push([skill,skills[skill][0],topic.grade,topic.subject,topic.id,topic.label,
    topic.anchor ?? topic.id,files[topic.document]+'.pdf',topic.pages.join(', '),scope])
}
const quote=s=>'"'+s.replaceAll('"','""')+'"'
writeFileSync('../docs/lot-6c/rattachements.csv',rows.map(row=>row.map(quote).join(';')).join('\n')+'\n')
