// Exécuter depuis v2 avec node scripts/catalogue.mjs
import {writeFileSync} from 'node:fs'
import {grades} from '../src/domain/family.js'
import {catalogue, chapters, subjects} from '../src/content/catalogue.js'
import {bank} from '../src/engine/sheet.js'

const rows = [['Année','Classe','Matière','Chapitre','ID','Notion','Version','État','Portée',
  'Référence proposée','URL','Rentrée proposée','Contrôle du texte','Relecture','Facile','Intermédiaire','Difficile']]
for(const t of grades.flatMap(catalogue)){
  const counts=[0,1,2].map(level=>t.status==='disponible'?bank(t,level).length:0)
  rows.push([t.year,t.grade,subjects[t.subject],chapters[t.chapter],t.id,t.label,t.version,t.status,t.scope,
    t.reference,t.url,t.effectiveFrom,t.verification,t.review,...counts])
}
const csv = rows.map(row=>row.map(cell=>'"'+String(cell).replaceAll('"','""')+'"').join(',')).join('\n')
writeFileSync(new URL('../../docs/lot-4/catalogue-2026-2027.csv',import.meta.url), csv+'\n')
