import { isCorrect } from '../../src/engine/answers.js'

const etre=['suis','es','est','sommes','êtes','sont']
const avoir=['ai','as','a','avons','avez','ont']
const compounds={
  être:'été',avoir:'eu',chanter:'chanté',jouer:'joué',manger:'mangé',lancer:'lancé',
  faire:'fait',aller:'allé',dire:'dit',venir:'venu',pouvoir:'pu',voir:'vu',vouloir:'voulu',prendre:'pris',
}
const futureStems={être:'ser',avoir:'aur',aller:'ir',venir:'viendr',vouloir:'voudr',
  pouvoir:'pourr',faire:'fer',dire:'dir',voir:'verr',prendre:'prendr'}
const imperfectStems={être:'ét',avoir:'av',aller:'all',venir:'ven',vouloir:'voul',pouvoir:'pouv',
  faire:'fais',dire:'dis',voir:'voy',prendre:'pren',manger:'mang',lancer:'lanc'}
const present={
  être:etre,avoir:avoir,aller:['vais','vas','va','allons','allez','vont'],
  venir:['viens','viens','vient','venons','venez','viennent'],
  prendre:['prends','prends','prend','prenons','prenez','prennent'],
  pouvoir:['peux','peux','peut','pouvons','pouvez','peuvent'],
  vouloir:['veux','veux','veut','voulons','voulez','veulent'],
  faire:['fais','fais','fait','faisons','faites','font'],
  dire:['dis','dis','dit','disons','dites','disent'],
  voir:['vois','vois','voit','voyons','voyez','voient'],
}
const regularEndings=['e','es','e','ons','ez','ent']

function conjugated(verb,tense,i) {
  if (tense==='compose') {
    if (!['aller','venir'].includes(verb)) return avoir[i]+' '+compounds[verb]
    return etre[i]+' '+compounds[verb]+(['','','e','','','s'][i])
  }
  if (tense==='futur') return (futureStems[verb]??verb)+['ai','as','a','ons','ez','ont'][i]
  if (tense==='imparfait') {
    let stem=imperfectStems[verb]??verb.slice(0,-2)
    if (i!==3 && i!==4) stem=({manger:'mange',lancer:'lanç'})[verb]??stem
    return stem+['ais','ais','ait','ions','iez','aient'][i]
  }
  if (present[verb]) return present[verb][i]
  const stem=i===3?({manger:'mange',lancer:'lanç'})[verb]??verb.slice(0,-2):verb.slice(0,-2)
  return stem+regularEndings[i]
}

export function auditFrench(q,level) {
  const {data,answer,prompt,grade,notion,type}=q
  if (/[\r\n]|undefined|NaN|  /u.test(prompt+answer+q.explanation) || !isCorrect(q,answer)) return false
  if (type==='choice') {
    const {options}=data
    if (options.length<2 || options.length>3 || new Set(options).size!==options.length ||
        options.filter(option=>isCorrect(q,option)).length!==1) return false
  }
  if (notion==='tempsverbes') {
    if (grade==='CP') return /« (être|avoir) » au présent|au présent avec « (être|avoir) »/.test(prompt) &&
      [...etre,...avoir].includes(answer.replace(/^(j’|je |tu |elle |nous |vous |ils )/,''))
    if (!data.verb || grade==='CE1' && !(data.verb.endsWith('er') && data.verb!=='aller' || ['être','avoir'].includes(data.verb))) return false
    return answer===conjugated(data.verb,data.tense,data.person)
  }
  if (notion==='formesverbes') {
    const {verb,tense,person}=data
    const form=conjugated(verb,tense,person)
    return prompt.includes(form+' »') && (level===1?answer.replace(' ; ','')===form:answer===verb)
  }
  if (notion==='phraseordre') {
    const expected=answer.split(' ; ')
    const phrase=expected.join(' ')
    return data.items.toSorted().join('/')===expected.toSorted().join('/') &&
      new Set(expected).size===expected.length && /^\p{Lu}.*[.?]$/u.test(phrase) &&
      (!prompt.includes('phrase négative') || /(?: ne | n’).* pas /u.test(phrase))
  }
  if (data.terms) {
    const expected=answer.split(' ; ')
    return expected.length===3 && data.terms.length===3 &&
      new Set(expected).size===3 && expected.every(word=>data.options.includes(word))
  }
  if (notion==='dictionnaire' && type==='ordering') {
    const words=prompt.slice(prompt.indexOf(' : ')+3,-1).split(' / ')
    return answer===words.toSorted((a,b)=>a.localeCompare(b,'fr')).join(' ; ')
  }
  if (data.strictCase) return /^\p{Lu}.*[.!]$/u.test(answer) && !isCorrect(q,answer[0].toLowerCase()+answer.slice(1))
  return true
}
