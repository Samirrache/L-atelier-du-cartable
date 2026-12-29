// Exécuter depuis v2. Les exports de 13A utilisent un enregistrement CSV par ligne.
import assert from 'node:assert/strict'
import { readFileSync, writeFileSync } from 'node:fs'
import { interactiveCatalogue } from '../src/content/activities.js'
import { catalogue, chapters, subjects } from '../src/content/catalogue.js'
import { library } from '../src/content/lessons.js'
import { available } from '../src/engine/homework.js'
import { isCorrect } from '../src/engine/answers.js'
import { bank } from '../src/engine/sheet.js'

const folder = '../docs/lot-13c0/'
const classes = ['CM1', 'CM2', '6e']
const check = process.argv.includes('--check')
const bo = 'https://www.education.gouv.fr/bo/2025/Hebdo16/MENE2504620A'
const base = 'https://www.education.gouv.fr/sites/default/files/'
const annexes = { F3: 'programme-de-fran-ais-pour-le-cycle-3-439824.pdf', M3: 'programme-de-math-matiques-pour-le-cycle-3-439827.pdf' }
const lots = {
  'Nombres, calcul et problèmes': '13C.1',
  Proportionnalité: '13C.1',
  'Grandeurs et mesures': '13C.2',
  'Espace et géométrie': '13C.2',
  'Données et probabilités': '13C.3',
  'Pensée informatique': '13C.3',
  'Grammaire et orthographe': '13C.4',
  Vocabulaire: '13C.4',
  Lecture: '13C.5',
  Écriture: '13C.5',
  Oral: '13C.5',
  'Culture littéraire et artistique': '13C.5',
}
function read(path) {
  const [header, ...records] = readFileSync(path, 'utf8').trim().split(/\r?\n/).map(line =>
    line.slice(1, -1).split('";"').map(cell => cell.replaceAll('""', '"')))
  assert(records.every(record => record.length === header.length), path)
  return records.map(record => Object.fromEntries(header.map((label, index) => [label, record[index]])))
}
function save(name, table) {
  const cell = item => '"' + String(item).replace(/^[=+@-]/, "'$&").replaceAll('"', '""') + '"'
  const value = '\uFEFF' + table.map(row => row.map(cell).join(';')).join('\n') + '\n'
  if (check) assert.equal(readFileSync(folder + name, 'utf8'), value, name)
  else writeFileSync(folder + name, value)
}

const matrix = read('../docs/lot-13a/Matrice-13A-actualisee.csv')
const cycle = matrix.filter(row => row.Cycle === '3')
const index = new Map(cycle.map(row => [row['ID ligne'], row]))
assert.equal(matrix.length, 1967)
assert.equal(index.size, 666)
assert.equal(cycle.length, index.size)

const evidence = new Map()
for (const row of read(folder + 'Rapprochements-BO.csv')) {
  const id = row['ID ligne']
  assert(index.has(id) && !evidence.has(id) && row['Point contrôlé'], id)
  evidence.set(id, row['Point contrôlé'])
}
assert.equal(evidence.size, 29)

const direct = 'Directement outillable'
const partial = 'Partiellement outillable'
const human = 'Intervention humaine'
const directSupport = 'Tâche ciblée disponible'
const partialSupport = 'Appui partiel disponible'
const gap = 'Aucun appui rapproché'
function potential(row) {
  const domain = row.Domaine
  const rubric = row['Compétence ou rubrique']
  const objective = row['Objectif ou connaissance'].toLowerCase()
  if (domain === 'Culture littéraire et artistique' || rubric === 'Parcours de lecteur') {
    return [human, 'Organiser les lectures et la médiation avec un adulte. Le corpus, les lectures et les échanges restent à observer.']
  }
  if (rubric === 'Lire avec fluidité' || rubric === 'Lire à voix haute avec expressivité') {
    return [human, 'Support de lecture gradué et observation humaine de la précision, de la fluidité ou de l’expressivité.']
  }
  if (domain === 'Lecture') {
    if (/plaisir de lire|développer sa culture littéraire/.test(objective)) {
      return [human, 'Prévoir des lectures, des choix et des échanges suivis par un adulte. Observer l’engagement et le développement du parcours de lecteur.']
    }
    if (/seul|autonome|stratégie|lire une œuvre|faire des liens|s’approprier|partager|expériences|justifi|interprét|mise en relation|mobiliser|reformul/.test(objective)) {
      return [partial, 'Repérage ou inférence sur un passage avec preuve textuelle. Suivre la stratégie et l’appropriation en lecture réelle.']
    }
    return [direct, 'Réponse bornée sur un passage autonome avec variantes valides et justification à partir du texte.']
  }
  if (domain === 'Oral') {
    if (rubric === 'Écouter pour comprendre' && /comprendre un message|compréhension|identifier les caractéristiques/.test(objective)) {
      return [partial, 'Faire lire le support par un adulte et vérifier un repérage ciblé. Observer la reformulation et la stratégie à l’oral.']
    }
    return [human, 'Prévoir une consigne ou une grille adulte. Observer l’écoute, la prise de parole ou l’interaction en situation.']
  }
  if (rubric === 'Écrire à la main de manière fluide et efficace') {
    return [human, 'Prévoir un modèle manuscrit ou une fiche. Observer le geste, la lisibilité et la copie sur papier.']
  }
  if (domain === 'Écriture') {
    return [partial, 'Proposer un plan, une tâche bornée sur un modèle ou une grille. Faire relire la production et ses révisions par un adulte.']
  }
  if (row.Annexe === 'F3') {
    if (/autonome|réemplo|réutilis|réinvest|dans ses écrits|dans les productions|mémoris|dictionnaire|démarche|justifi|découvrir|disciplin|à l’oral|outils de référence|s’approprier|développer un vocabulaire/.test(objective)) {
      return [partial, 'Proposer une manipulation, une recherche guidée ou un choix en contexte. Observer le raisonnement, le réemploi ou le transfert.']
    }
    return [direct, 'Proposer un repérage, un classement, une flexion ou une transformation bornée. Prévoir les variantes admises et la correction.']
  }
  if (domain === 'Pensée informatique') {
    if (row.Classe === '6e') return [direct, 'Exécuter ou construire une séquence bornée et vérifiable. Autoriser les séquences équivalentes.']
    return [partial, 'Réutiliser les activités du domaine d’origine. Observer les stratégies, les outils de classe ou le geste géométrique si requis.']
  }
  if ((domain === 'Espace et géométrie' || domain === 'Grandeurs et mesures') &&
      /mesurer|constru|tracer|reproduire|dessiner|manipul|fabriqu|instrument|compas|gabarit|rapporteur|décri|justifi|compar.*par superposition/.test(objective)) {
    return [partial, 'Permettre un repérage ou une figure contrôlée. Vérifier sur papier, aux instruments ou à l’oral la composante de construction, de mesure ou d’explication.']
  }
  if ((domain === 'Données et probabilités' && /expérien|collecter|recueillir|enquête|simuler|fréquen/.test(objective)) ||
      /justifi|démontr|stratég|procédure adaptée|raisonner|résoudre|résolution de problèmes|contrôler les résultats|poser.*(opérations|additions|soustractions|multiplications|divisions)|suite orale/.test(objective)) {
    return [partial, 'Vérifier une réponse ou une étape ciblée. Prévoir une observation du recueil réel, de la méthode ou du raisonnement selon la tâche.']
  }
  return [direct, 'Prévoir un calcul, une lecture, une comparaison ou une identification bornée. Vérifier la représentation et le résultat.']
}

// Les activités peuvent être disponibles sans rattachement annuel publié.
// Les rapprochements proposés ci-dessous sont limités à des tâches présentes.
const adjustments = {
  'CM1-M3-07.25': [partialSupport, 'echelle', 'Les facteurs 100 et 1 000 portent sur des entiers. Le facteur 10 n’est exercé que sur des nombres à un chiffre après la virgule.'],
  'CM1-M3-07.47': [gap, '', 'priorites est disponible en 6e. Préparer une variante CM1 au périmètre d’une parenthèse.'],
  'CM1-M3-18.03': [directSupport, 'horloge', 'Les trois paliers règlent heure et minute sur un cadran de 12 h. La lecture inverse relève de 18.02.'],
  'CM2-F3-14.55': [gap, '', 'alphabet travaille l’ordre des mots. Chercher une entrée et interpréter un article de dictionnaire restent à préparer.'],
  'CM2-M3-11.19': [partialSupport, 'decimaux', 'Le palier facile additionne des décimaux à un chiffre après la virgule et inférieurs à dix. Les opérandes inférieurs à deux restent absents.'],
  'CM2-M3-11.40': [gap, '', 'priorites est disponible en 6e. Préparer des tâches CM2 avec une ou deux paires de parenthèses.'],
  'CM2-M3-18.36': [partialSupport, 'rectangle', 'Aire de rectangles non carrés, en cm² uniquement. Ajouter carrés et unités d’aire de la classe.'],
  '6e-M3-13.89': [partialSupport, 'echelle', 'Produits par 10, 100 et 1 000. Ajouter le facteur 1 et varier les écritures des décimaux.'],
  '6e-M3-14.09': [gap, '', 'droite propose le placement d’une valeur donnée. La lecture d’une abscisse sans valeur donnée manque.'],
  '6e-M3-14.11': [partialSupport, 'ordre', 'Listes de décimaux croissantes de trois à cinq termes. Le test ne varie ni le sens ni les écarts entre les nombres.'],
  '6e-M3-14.12': [directSupport, 'arrondi', 'Les trois paliers couvrent l’unité, le dixième et le centième via le chiffre suivant et des cas d’égalité.'],
  '6e-M3-20.09': [directSupport, 'horloge', 'Le réglage du cadran à l’heure et à la minute correspond à cette ligne. Les conversions et calculs de durées sont distincts.'],
  '6e-M3-20.13': [partialSupport, 'duree', 'La banque exploite des fractions d’heure dans ses conversions, dont la demi-heure. Vérifier les autres repères de l’objectif.'],
  '6e-M3-27.41': [gap, '', 'echelle multiplie par des puissances de dix. Les rapports entre plan et réalité et les unités d’échelles manquent.'],
}
const crossDomain = {
  'CM1-M3-28.04': 'Déplacements et vocabulaire spatial (13C.2, CM1-M3-21.28 et 21.29).',
  'CM1-M3-28.07': 'Suites évolutives de la rubrique Algèbre (13C.1).',
  'CM1-M3-28.09': 'Programmes de calcul (13C.1, CM1-M3-09.17).',
  'CM1-M3-28.17': 'Construction géométrique (13C.2, CM1-M3-20.48 et 20.50).',
  'CM2-M3-28.23': 'Déplacements et vocabulaire spatial (13C.2, CM2-M3-22.29 et 22.30).',
  'CM2-M3-28.26': 'Suites évolutives de la rubrique Algèbre (13C.1).',
  'CM2-M3-28.49': 'Programmes de calcul (13C.1, CM2-M3-13.09).',
  'CM2-M3-28.57': 'Construction géométrique (13C.2, CM2-M3-22.05).',
}
const activeByGrade = new Map()
const inventory = [['Classe', 'Matière', 'Chapitre', 'Clé', 'Notion', 'Version', 'État', 'Leçon', 'Séance', 'Devoir', 'Fiche A4 autonome',
  'Facile', 'Intermédiaire', 'Difficile', 'Signatures distinctes', 'Référence du catalogue', 'Pages du catalogue']]
const signatures = new Map()
const totals = []
for (const grade of classes) {
  const paper = new Set(catalogue(grade).filter(topic => topic.status === 'disponible').map(topic => topic.id))
  const lessons = new Set(library(grade).map(topic => topic.id))
  const homework = new Set(available(grade).map(topic => topic.id))
  // Inventaire du jalon 13C.0, avant la création des banques 13C.1.
  const topics = interactiveCatalogue(grade).filter(topic => !topic.numberIds && !topic.measureIds && !topic.dataIds && !topic.languageIds && !topic.readingIds && !topic.numberIds4 && !topic.measureIds4 && !topic.dataIds4 && !topic.languageIds4 && !topic.readingIds4)
  const active = new Map(topics.filter(topic => topic.status === 'disponible').map(topic => [topic.id, topic]))
  const gradeStats = { grade, school: 0, culture: 0, banks: 0, entries: 0, cultureEntries: 0, schoolPaper: 0, schoolLessons: 0, schoolHomework: 0 }
  activeByGrade.set(grade, active)
  assert.equal(new Set(topics.map(topic => topic.id)).size, topics.length, grade)
  for (const topic of topics) {
    const { id, subject, status } = topic
    const distinct = new Set()
    const counts = active.has(id) ? [0, 1, 2].map(level => {
      const entries = bank(topic, level)
      for (const question of entries) {
        assert(isCorrect(question, question.answer), grade + '/' + id + '/' + question.prompt)
        if (signatures.has(question.signature)) assert.equal(signatures.get(question.signature), question.answer)
        distinct.add(question.signature)
        signatures.set(question.signature, question.answer)
      }
      gradeStats.banks++
      gradeStats.entries += entries.length
      if (subject === 'culture') gradeStats.cultureEntries += entries.length
      return entries.length
    }) : ['', '', '']
    if (active.has(id)) {
      assert(homework.has(id), grade + '/' + id)
      if (subject === 'culture') gradeStats.culture++
      else {
        gradeStats.school++
        gradeStats.schoolPaper += Number(paper.has(id))
        gradeStats.schoolLessons += Number(lessons.has(id))
        gradeStats.schoolHomework += Number(homework.has(id))
      }
    }
    inventory.push([grade, subjects[subject], chapters[topic.chapter], id, topic.label, topic.version ?? '', status,
      lessons.has(id) ? 'Oui' : '—', active.has(id) ? 'Oui' : '—', homework.has(id) ? 'Oui' : '—',
      paper.has(id) ? 'Oui' : active.has(id) && homework.has(id) ? 'Par le devoir' : '—',
      ...counts, distinct.size || '', topic.reference, topic.pages?.join(', ') ?? ''])
  }
  totals.push(gradeStats)
}

const coverage = [['ID ligne', 'ID source', 'Classe', 'Matière', 'Domaine', 'Rubrique', 'Nature', 'Portée',
  'Objectif ou connaissance', 'Lot proposé', 'BO', 'Annexe', 'Page PDF', 'Source', 'Rentrée applicable',
  'Contrôle du passage', 'État RC1', 'Clés RC1', 'Potentiel', 'Modalité et limite du potentiel',
  'État actuel', 'Clés rapprochées', 'Justification et manque actuel', 'Recouvrement', 'Visa enseignant']]
const overview = new Map()
const objectiveKeys = new Set()
const shared = new Map()
const linked = new Set()
const snapshots = Object.create(null)
for (const row of cycle) {
  const { Classe: grade, Annexe: appendix, Domaine: domain, Nature: nature, Portée: scope } = row
  const id = row['ID ligne']
  const sourceId = row['ID source']
  const path = row['Lien page']
  const page = Number(row['Page PDF'])
  const year = grade === 'CM2' ? '2026' : '2025'
  const lot = lots[domain]
  const subject = row['Matière']
  const objective = row['Objectif ou connaissance']
  assert(classes.includes(grade) && lot && row.Mission === '13C', id)
  assert.equal(appendix, subject === 'Français' ? 'F3' : 'M3', id)
  assert.equal(id, grade + '-' + sourceId, id)
  assert(Number.isInteger(page) && page >= 1 && page <= (appendix === 'F3' ? 21 : 28), id)
  assert.equal(path, base + annexes[appendix] + '#page=' + page, id)
  assert.equal(row['Référence officielle'], 'BO 16 • 17/04/2025 • MENE2504620A', id)
  assert.equal(row['Rentrée du texte'], year, id)
  assert.equal(row['Année scolaire'], '2026–2027', id)
  const normalized = objective.normalize('NFD').toLowerCase().replaceAll('œ', 'oe').replace(/[^a-z0-9]/g, '')
  const identity = grade + '/' + normalized
  assert(!objectiveKeys.has(identity), id)
  objectiveKeys.add(identity)
  let overlap = ''
  if (scope === 'Entrée commune CM1 et CM2') {
    assert.equal(nature, 'Entrée littéraire', id)
    shared.set(sourceId, [...(shared.get(sourceId) ?? []), [grade, objective]])
    overlap = 'Même entrée source pour les deux classes du cours moyen.'
  }
  if (domain === 'Pensée informatique' && grade !== '6e') {
    overlap = crossDomain[id]
    assert(overlap, id)
  }
  const [possible, modality] = potential(row)
  const old = row['État annuel']
  const oldKeys = row['RC1 • clés actives']
  const adjustment = adjustments[id]
  if (adjustment) linked.add(id)
  snapshots[old] = (snapshots[old] ?? 0) + 1
  const [status, keys, reason] = adjustment ?? (oldKeys === '—'
    ? [gap, '', row['Lien au texte'] === 'Piste inactive'
      ? 'Piste RC1 inactive pour cette classe. Instruction sur ' + row['Notion de travail'].toLowerCase() + ' à reprendre.'
      : 'Rattachement à instruire pour ' + row['Notion de travail'].toLowerCase() + '.']
    : [partialSupport, oldKeys, row['Manque ou limite']])
  for (const key of keys.split(' • ').filter(Boolean)) {
    const topic = activeByGrade.get(grade).get(key)
    assert(topic && subjects[topic.subject] === subject, id + ' / ' + key)
  }
  assert(reason?.length && (status === gap) === !keys, id)
  const summary = [grade, subject, domain, lot].join('/')
  const count = overview.get(summary) ?? [grade, subject, domain, lot, 0, 0, 0, 0, 0, 0, 0]
  count[4]++
  count[5 + [direct, partial, human].indexOf(possible)]++
  count[8 + [directSupport, partialSupport, gap].indexOf(status)]++
  overview.set(summary, count)
  coverage.push([id, sourceId, grade, subject, domain, row['Compétence ou rubrique'], nature, scope, objective, lot,
    bo, appendix, page, path, year, evidence.get(id) ?? 'Formulation retrouvée dans l’annexe, ponctuation et blancs neutralisés.',
    old, oldKeys, possible, modality, status, keys, reason, overlap, 'À relire'])
}
assert.equal(shared.size, 6)
for (const pairs of shared.values()) {
  assert.deepEqual(pairs.map(([grade]) => grade), ['CM1', 'CM2'])
  assert.equal(pairs[0][1], pairs[1][1])
}
assert.equal(linked.size, Object.keys(adjustments).length)
assert.deepEqual({ ...snapshots }, { Absent: 616, Partiel: 46, 'À vérifier': 4 })
const summary = [...overview.values()]
for (const [, , , , count, d, p, h, found, subset, missing] of summary) {
  assert.equal(d + p + h, count)
  assert.equal(found + subset + missing, count)
}
assert.deepEqual(classes.map(grade => cycle.filter(row => row.Classe === grade).length), [235, 211, 220])
save('Objectifs-cycle3.csv', coverage)
save('Bilan-cycle3.csv', [['Classe', 'Matière', 'Domaine', 'Lot proposé', 'Lignes', 'Directement outillable',
  'Partiellement outillable', 'Intervention humaine', 'Tâche ciblée disponible', 'Appui partiel disponible',
  'Aucun appui rapproché'], ...summary])
save('Inventaire-existant-cycle3.csv', inventory)
console.table(totals)
console.log({ lines: cycle.length, historic: snapshots, sourceExceptions: evidence.size, distinctSignatures: signatures.size })
