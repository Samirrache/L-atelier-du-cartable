import { readingTopic } from './reading-cycle.js'
import { readingBank } from './reading-bank.js'
import { languageTopic } from './language-cycle.js'
import { languageBank } from '../engine/language-cycle.js'
import { literacyTopic } from './literacy.js'
import { literacyBank } from './literacy-bank.js'
import { frenchStudy } from './french-cycle.js'
import { grammarBank } from './french-grammar.js'
import { wordsBank } from './french-words.js'
import { analysis } from './pilot.js'
import { listening } from './listening.js'
import verbs from './verbs.json' with { type: 'json' }

const nouns = [
  ['des chats','des lions','des chevaux','des voisins','des acteurs'],
  ['une lionne','une voisine','une actrice','une sportive','une chanteuse'],
  ['des lionnes','des voisines','des actrices','des sportives','des chanteuses'],
]
const regularNouns = [
  ['des chats','des lions','des chiens','des lapins','des renards'],
  ['une chatte','une lionne','une chienne','une lapine','une renarde'],
  ['des chattes','des lionnes','des chiennes','des lapines','des renardes'],
]
const regularAdjectives = ['noir','brun','bavard','amusant','gourmand'].map(a=>[a,a+'s',a+'e',a+'es'])
const adjectives = [
  ['attentif','attentifs','attentive','attentives'],
  ['joyeux','joyeux','joyeuse','joyeuses'],
  ['fier','fiers','fière','fières'],
  ['curieux','curieux','curieuse','curieuses'],
  ['courageux','courageux','courageuse','courageuses'],
]

const graphies = [
  [['bateau','a','o'],['banane','a','e'],['lapin','a','i'],['pomme','o','a'],['cheval','e','u'],
    ['domino','o','a'],['tomate','a','i'],['salade','a','u'],['citron','i','a'],['moto','o','i']],
  [['maison','ai','oi'],['tortue','or','ar'],['mouton','ou','on'],['voiture','oi','ou'],['fleur','eu','ou'],
    ['hibou','ou','an'],['poisson','oi','eu'],['pigeon','on','ou'],['pinceau','eau','ou'],['ballon','on','in']],
  [['éléphant','é','a'],['étoile','é','u'],['fenêtre','ê','a'],['crayon','ay','ei'],['soleil','eil','ail'],
    ['écureuil','euil','eil'],['abeille','eille','aille'],['montagne','gn','gu'],['château','â','i'],['oiseau','oi','ou']],
]

const words = [
  ['pomme','banane','cerise','abricot','tigre','girafe','lapin','renard'],
  ['cahier','stylo','crayon','craie','cartable','gomme','ardoise','livre'],
  ['poule','poussin','poutre','poudre','pouce','poupée','poubelle','poumon'],
]
const tenseNames = {
  present:'présent de l’indicatif', futur:'futur simple', imparfait:'imparfait de l’indicatif',
  passe_simple:'passé simple', conditionnel:'conditionnel présent',
}

function conjugation(grade, level) {
  const advanced = ['6e','5e','4e','3e'].includes(grade)
  const tense = (advanced ? ['imparfait','conditionnel','passe_simple'] :
    ['present','futur',grade==='CM2'?'passe_simple':'imparfait'])[level]
  const prep = tense==='imparfait' ? 'à l’' : 'au '
  const pool = grade === 'CE1' ? ['chanter','jouer','être','avoir'] :
    Object.keys(verbs).filter(verb=>grade!=='CE2' || verb!=='finir')
  return pool.filter(verb => verbs[verb][tense]).flatMap(verb =>
    ['je','tu','il','nous','vous','elles'].map((subject, index) => {
      const answer = verbs[verb][tense][index]
      const variant = verb==='pouvoir' && tense==='present' && index===0 ? ' « Je puis » est aussi correct.' : ''
      const prefix = subject === 'je' && /^[aeéioûu]/.test(answer) ? 'j’' : subject+' '
      const instruction = article => `Conjugue « ${verb} » ${article}${tenseNames[tense]} avec « ${subject} ».`
      return {
        // La correction de l’article ne doit pas créer une fausse nouveauté.
        key:instruction('au '), data:{verb,subject,tense}, prompt:instruction(prep),
        answer, explanation:`À la ${['1re','2e','3e'][index%3]} personne du ${index<3?'singulier':'pluriel'}, on écrit « ${prefix}${answer} ».${variant}`,
      }
    }))
}

export function language(id, grade, level) {
  if (readingTopic(id)) return readingBank(id,grade,level)
  if (literacyTopic(id)) return literacyBank(id,grade,level)
  if (frenchStudy(id)) return grammarBank(id,grade,level) ?? wordsBank(id,grade,level)
  if (languageTopic(id)) return languageBank(id,grade,level)
  if (id==='analyse') return analysis(grade,level)
  if (id==='audio') return listening(grade,level)
  switch (id) {
    case 'conjugaison': return conjugation(grade,level)
    case 'accord': {
      const [names, forms] = grade==='CE1' ? [regularNouns, regularAdjectives] : [nouns, adjectives]
      return names[level].flatMap(noun => forms.map(row => ({
        data:{noun, adjective:row[0]},
        prompt:`Accorde l’adjectif : ${noun} (${row[0]}).`,
        answer:row[level+1],
        explanation:`Le nom est au ${['masculin pluriel','féminin singulier','féminin pluriel'][level]}. On écrit « ${noun} ${row[level+1]} ».`,
      })))
    }
    case 'graphie': return graphies[level].map(([word,missing,other],i) => {
      const masked = word.replace(missing,'…')
      const options = i%2 ? [missing,other] : [other,missing]
      // Le distracteur « ai » formait aussi le mot rare « paisson ».
      const key = word==='poisson' ? 'Complète « p…sson » avec « ai » ou « oi ».' : undefined
      return { key, data:{masked,options}, prompt:`Complète « ${masked} » avec « ${options[0]} » ou « ${options[1]} ».`,
        answer:missing, explanation:`La graphie « ${missing} » donne le mot « ${word} ».`, type:'gap' }
    })
    case 'alphabet': {
      const list = grade==='CP' && level===2 ? ['lune','lama','loup','livre','lion','lac','lit','lilas'] : words[level]
      return triples(list).map(items => {
        const sorted = items.toSorted((a,b)=>a.localeCompare(b,'fr'))
        if (items[0]===sorted[0]) items.reverse()
        return { data:{items}, prompt:`Range dans l’ordre alphabétique : ${items.join(', ')}.`,
          answer:sorted.join(', '), explanation:'Compare les lettres de gauche à droite jusqu’à la première différence.', type:'ordering',
          key:sorted }
      })
    }
    default: throw new RangeError('Notion inconnue')
  }
}

// Une seule entrée pour chacune des 56 combinaisons de trois mots.
function triples(list) {
  const groups = []
  for (let i=0; i<list.length-2; i++) {
    for (let j=i+1; j<list.length-1; j++) {
      for (let k=j+1; k<list.length; k++) groups.push([list[i],list[j],list[k]])
    }
  }
  return groups
}
