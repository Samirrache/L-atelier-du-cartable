import verbs from './verbs.json' with { type: 'json' }

const nouns = [
  ['des chats','des lions','des chevaux','des voisins','des acteurs'],
  ['une lionne','une voisine','une actrice','une sportive','une chanteuse'],
  ['des lionnes','des voisines','des actrices','des sportives','des chanteuses'],
]
const adjectives = [
  ['attentif','attentifs','attentive','attentives'],
  ['joyeux','joyeux','joyeuse','joyeuses'],
  ['fier','fiers','fière','fières'],
  ['curieux','curieux','curieuse','curieuses'],
  ['courageux','courageux','courageuse','courageuses'],
]

const graphies = [
  [['bateau','a','o'],['banane','a','e'],['lapin','a','i'],['pomme','o','a'],['cheval','e','u']],
  [['maison','ai','oi'],['tortue','or','ar'],['mouton','ou','on'],['voiture','oi','ou'],['fleur','eu','ou']],
  [['éléphant','é','a'],['étoile','é','u'],['fenêtre','ê','a'],['crayon','ay','ei'],['soleil','eil','ail']],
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
  const advanced = ['5e','4e','3e'].includes(grade)
  const tense = (advanced ? ['imparfait','passe_simple','conditionnel'] :
    ['present','futur','imparfait'])[level]
  const pool = grade === 'CE1' ? ['chanter','jouer','être','avoir'] : Object.keys(verbs)
  return pool.filter(verb => verbs[verb][tense]).flatMap(verb =>
    ['je','tu','il','nous','vous','elles'].map((subject, index) => {
      const answer = verbs[verb][tense][index]
      const prefix = subject === 'je' && /^[aeéioûu]/.test(answer) ? 'j’' : subject+' '
      return {
        data:{verb,subject,tense}, prompt:`Conjugue « ${verb} » au ${tenseNames[tense]} avec « ${subject} ».`,
        answer, explanation:`À la ${['1re','2e','3e'][index%3]} personne du ${index<3?'singulier':'pluriel'}, on écrit « ${prefix}${answer} ».`,
      }
    }))
}

export function language(id, grade, level) {
  switch (id) {
    case 'conjugaison': return conjugation(grade,level)
    case 'accord': return nouns[level].flatMap(noun => adjectives.map(row => ({
      data:{noun, adjective:row[0]},
      prompt:`Accorde l’adjectif : ${noun} (${row[0]}).`,
      answer:row[level+1],
      explanation:`Le nom est au ${['masculin pluriel','féminin singulier','féminin pluriel'][level]}. On écrit « ${noun} ${row[level+1]} ».`,
    })))
    case 'graphie': return graphies[level].map(([word,missing,other],i) => {
      const masked = word.replace(missing,'…')
      const options = i%2 ? [missing,other] : [other,missing]
      return { data:{masked,options}, prompt:`Complète « ${masked} » avec « ${options[0]} » ou « ${options[1]} ».`,
        answer:missing, explanation:`La graphie « ${missing} » donne le mot « ${word} ».`, type:'gap' }
    })
    case 'alphabet': return words[level].map((_,i,list) => {
      const items = [0,2,5].map(offset=>list[(i+offset)%list.length])
      const sorted = items.toSorted((a,b)=>a.localeCompare(b,'fr'))
      if (items[0]===sorted[0]) items.reverse()
      return { data:{items}, prompt:`Range dans l’ordre alphabétique : ${items.join(', ')}.`,
        answer:sorted.join(', '), explanation:'Compare les lettres de gauche à droite jusqu’à la première différence.', type:'ordering',
        key:sorted }
    })
    default: throw new RangeError('Notion inconnue')
  }
}
