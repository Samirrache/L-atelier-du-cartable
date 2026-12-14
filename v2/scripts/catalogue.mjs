// Exécuter depuis v2 avec node scripts/catalogue.mjs
import {readFileSync, writeFileSync} from 'node:fs'
import {grades} from '../src/domain/family.js'
import {catalogue, chapters, subjects} from '../src/content/catalogue.js'
import {bank} from '../src/engine/sheet.js'

// Les chemins et les URL directes des PDF restent dans l’outillage de revue.
const library = new URL('../../docs/programmes/2026-2027/README.md',import.meta.url)
const files = {
  m2:'2024-c2-maths.pdf', f2:'2024-c2-francais.pdf',
  m3:'2025-c3-maths.pdf', f3:'2025-c3-francais.pdf',
  m4:'2026-c4-maths.pdf', f4:'2026-c4-francais.pdf',
  old:'2020-c4.pdf', calendar:'calendrier-2026.pdf',
}
const urls = new Map()
for(const line of readFileSync(library,'utf8').split('\n')){
  if(!line.startsWith('| P1 |')) continue
  const [, ,name,pages,link] = line.split('|').map(s=>s.trim())
  urls.set(name,{length:Number(pages),url:link.match(/\((https:.*)\)/)[1]})
}

function pending(t) {
  if(t.document!=='calendar') return ''
  const cycle=['CP','CE1','CE2'].includes(t.grade)?'c2':'c3'
  if(t.source==='cycles') return '2020-'+cycle+'.pdf'
  return [t.effectiveFrom,cycle,t.id==='sciences'?'sciences':'histoire-geographie'].join('-')+'.pdf'
}

export function asCsv(){
  const rows = [['Année','Classe','Matière','Chapitre','ID','Notion','Version','État','Portée',
    'BO de la classe','URL du BO','Rentrée','Contrôle documentaire','Relecture','Facile','Intermédiaire','Difficile',
    'Position','Document consulté','Pages PDF','Lien première page citée','Objectif de la fiche','Progression et limites','Annexe P2 attendue']]
  for(const t of grades.flatMap(catalogue)){
    const active = t.status==='disponible'
    const counts = [0,1,2].map(level=>active ? bank(t,level).length : 0)
    const name = files[t.document]
    const file = urls.get(name)
    if(active && (!file || !t.pages.length || !t.pages.every(n=>Number.isInteger(n) && n>0 && n<=file.length)))
      throw new Error('Référence absente ou page invalide pour '+t.grade+' / '+t.id)
    rows.push([t.year,t.grade,subjects[t.subject],chapters[t.chapter],t.id,t.label,t.version,t.status,t.scope,
      t.reference,t.url,t.effectiveFrom,t.verification,t.review,...counts,t.position,name,t.pages?.join(', '),
      active ? file.url+'#page='+t.pages[0] : '',t.objective,t.progression,pending(t)])
  }
  return rows.map(row=>row.map(cell=>'"'+String(cell??'').replaceAll('"','""')+'"').join(',')).join('\n')+'\n'
}
if(import.meta.main) writeFileSync(new URL('../../docs/lot-4/catalogue-2026-2027.csv',import.meta.url), asCsv())
