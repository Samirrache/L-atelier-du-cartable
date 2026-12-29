import { evidence } from './evidence.js'

// Bibliographie fournie pour 2026–2027. Aucune consultation automatique.
export const sources = {
  cycle2: { label:'Enseigner au cycle 2', url:'https://eduscol.education.gouv.fr/4347/enseigner-au-cycle-2' },
  cycle3: { label:'Enseigner au cycle 3', url:'https://eduscol.education.gouv.fr/4356/enseigner-au-cycle-3' },
  cycle4: { label:'Enseigner au cycle 4', url:'https://eduscol.education.gouv.fr/4362/enseigner-au-cycle-4' },
  calendar: { label:'Calendrier d’application', url:'https://eduscol.education.gouv.fr/4332/niveaux' },
  landmarks: { label:'Repères annuels et attendus du CP à la 3e', url:'https://eduscol.education.gouv.fr/6910/reperes-annuels-de-progression-et-attendus-de-fin-annee-du-cp-la-troisieme' },
  c2: { label:'Français et maths · Cycle 2 · 31 octobre 2024', url:'https://www.education.gouv.fr/bo/2024/Hebdo41/MENE2415135A' },
  c3: { label:'Français et maths · Cycle 3 · 17 avril 2025', url:'https://www.education.gouv.fr/bo/2025/Hebdo16/MENE2504620A' },
  c4: { label:'Français et maths · Cycle 4 · 5 mars 2026', url:'https://www.education.gouv.fr/bo/2026/Hebdo10/MENE2602912A' },
  cycles: { label:'Programmes antérieurs · 30 juillet 2020', url:'https://www.education.gouv.fr/bo/20/Hebdo31/MENE2018714A.htm' },
  science3: { label:'Sciences et technologie · Cycle 3 · 22 juin 2023', url:'https://www.education.gouv.fr/bo/2023/Hebdo25/MENE2314101A' },
  history: { label:'Histoire-géographie · 28 mai 2026', url:'https://www.education.gouv.fr/bo/2026/Hebdo22/MENE2608631A' },
  science: { label:'Sciences et technologie · 11 juin 2026', url:'https://www.education.gouv.fr/bo/2026/Hebdo24/MENE2611650A' },
}

export const documents = {
  m2:'Mathématiques, cycle 2 (2024)', f2:'Français, cycle 2 (2024)',
  m3:'Mathématiques, cycle 3 (2025)', f3:'Français, cycle 3 (2025)',
  m4:'Mathématiques, cycle 4 (2026)', f4:'Français, cycle 4 (2026)',
  old:'Programme du cycle 4 (2020)', calendar:'Calendrier Éduscol (juillet 2026)',
}

// Le calendrier oriente le contrôle documentaire. Une question de culture
// générale ne vaut jamais preuve de couverture d’un attendu de la classe.
export function alignment(grade, subject, chapter, id, status) {
  const culture = subject === 'culture'
  let source = 'cycles', effectiveFrom = 2020
  if (culture) {
    if (['CP','CM1'].includes(grade)) {
      source = chapter==='science' ? 'science' : 'history'
      effectiveFrom = 2026
    } else if (chapter==='science' && ['CM2','6e'].includes(grade)) {
      source = 'science3'
      effectiveFrom = 2023
    }
  } else if (['CP','CE1','CE2'].includes(grade)) {
    source = 'c2'
    effectiveFrom = 2025
  } else if (['CM1','CM2','6e'].includes(grade)) {
    source = 'c3'
    effectiveFrom = grade==='CM2' ? 2026 : 2025
  } else if (grade==='5e') {
    source = 'c4'
    effectiveFrom = 2026
  }
  const available = status==='disponible'
  const note = available ? evidence(grade,subject,id,source) : {}
  const cycleOnly = ['4e','3e'].includes(grade) && !note.numberIds4 && !note.measureIds4 && !note.dataIds4 && !note.languageIds4 && !note.readingIds4
  const verification = !available ? 'Texte officiel à contrôler' :
    note.document==='calendar' ? 'P1 calendrier seulement · P2 à contrôler' :
    culture ? 'P1 contexte thématique uniquement' :
    cycleOnly ? 'P1 cycle ou acquis antérieur · année à confirmer' :
    note.position==='Révision' ? 'P1 révision documentée' : 'P1 objectif annuel documenté'
  return {
    source, reference:sources[source].label, url:sources[source].url, effectiveFrom,
    scope:culture ? 'Culture générale hors progression annuelle' :
      !available ? 'Piste non contrôlée' : cycleOnly ? 'Cycle 4 sans attribution annuelle' : note.position,
    verification, ...note, review:'Relecture enseignante requise',
  }
}
