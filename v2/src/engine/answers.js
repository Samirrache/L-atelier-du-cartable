import { readingTopic } from '../content/reading-cycle.js'
import { languageTopic } from '../content/language-cycle.js'
import { literacyTopic } from '../content/literacy.js'
import { frenchStudy } from '../content/french-cycle.js'
import { spaceTopic } from '../content/space.js'
import { cycleTopic } from '../content/numbers2.js'
import { numberTopic } from '../content/numbers3.js'
import { spaceTopic3 } from '../content/space3.js'
import { dataTopic } from '../content/data-cycle.js'
import { follow,readMoves } from './data-cycle.js'
// Les valeurs attendues proviennent du générateur partagé avec les fiches.
// Aucun calcul ni code saisi par l’élève n’est exécuté.
const normalize = value => value.normalize('NFC').trim().replace(/\s+/gu, ' ')
  .replaceAll('−','-').replaceAll("'",'’').toLocaleLowerCase('fr')

// Les accents et les majuscules didactiques sont conservés. Les versions
// typographiques de l’apostrophe et les espaces avant les signes sont équivalentes.
const typography=value=>value.normalize('NFC').trim().replaceAll("'",'’')
  .replace(/ +/g,' ').replace(/\p{Zs}+/gu,' ').replace(/ +([.!?;:])/g,'$1')

export function responseText(input) {
  if (typeof input !== 'string' || input.length > 256 || !input.trim() ||
      /[\p{Cc}\p{Cf}]/u.test(input)) throw new TypeError('Réponse vide ou invalide')
  return input.trim().normalize('NFC')
}

// Comparaison exacte par chiffres, y compris au-delà de la précision de Number.
// Un espace intérieur n’est admis qu’entre des groupes de milliers.
function decimal(text) {
  if (!/^[+-]? *(?:\d+|\d{1,3}(?: \d{3})+)(?:[.,]\d+)?$/.test(text)) return null
  const [whole, fraction=''] = text.replaceAll(' ','').split(/[.,]/)
  const digits = whole.replace(/^[+-]?0*/, '') || '0'
  const rest = fraction.replace(/0+$/, '')
  const negative = whole.startsWith('-') && (digits!=='0' || rest)
  return (negative ? '-' : '') + digits + '.' + rest
}

const unitNames = {
  ...Object.fromEntries(['livre','carte','sac','chaise','perle','badge'].flatMap(unit=>
    [unit,unit+'s'].map(label=>[label,[unit,unit+'s']]))),
  '€':['€','euro','euros'], centimes:['centime','centimes','c','ct','cts'],
  cl:['cl','centilitre','centilitres'], dl:['dl','décilitre','décilitres'], kg:['kg','kilogramme','kilogrammes'],
  mm:['mm','millimètre','millimètres'], dm:['dm','décimètre','décimètres'],
  cm:['cm','centimètre','centimètres'], 'cm²':['cm²','cm2','cm^2','centimètre carré','centimètres carrés'],
  m:['m','mètre','mètres'], g:['g','gramme','grammes'], min:['min','minute','minutes'],
  h:['h','heure','heures'], '°':['°','degré','degrés'], billes:['bille','billes'], enfants:['enfant','enfants'],
  '%':['%','pour cent'],
}
const measureNames = {
  km:'kilomètre',hm:'hectomètre',dam:'décamètre',m:'mètre',dm:'décimètre',cm:'centimètre',mm:'millimètre',
  t:'tonne',kg:'kilogramme',hg:'hectogramme',dag:'décagramme',g:'gramme',dg:'décigramme',cg:'centigramme',mg:'milligramme',
  hl:'hectolitre',dal:'décalitre',l:'litre',dl:'décilitre',cl:'centilitre',ml:'millilitre',
  s:'seconde',min:'minute',h:'heure','°':'degré',
}

function measureHours(text) {
  const hms=text.match(/^(\d{1,2})\s*(?:h\s*|:\s*)(\d{1,2})(?:(?:\s*min(?:utes?)?\s*|\s*:\s*)(\d{1,2})\s*s?)?\s*(?:min)?$/)
  if (!hms) return null
  const h=Number(hms[1]),m=Number(hms[2]),s=hms[3]===undefined?null:Number(hms[3])
  return h<24 && m<60 && (s===null || s<60) ? [h,m,s].join(':') : null
}
function measureAnswer({format,unit},text,expected,notion) {
  if(format==='time') {
    const time=measureHours(text)
    return time!==null && time===measureHours(expected)
  }
  if(!unit) return numberAnswer({format},text,expected,notion)
  const symbol=unit.toLocaleLowerCase('fr')
  const aliases=[symbol]
  if(symbol==='km/h') aliases.push('km·h⁻¹','kilomètres par heure','kilomètre par heure')
  if(symbol==='m/s') aliases.push('m·s⁻¹','mètres par seconde','mètre par seconde')
  const name=measureNames[symbol]
  if(name) aliases.push(name,name+'s')
  if(/[²³]$/.test(symbol)){
    const suffix=symbol.endsWith('²')?'carré':'cube', base=measureNames[symbol.slice(0,-1)]
    const digit=suffix==='carré'?'2':'3'
    aliases.push(symbol.slice(0,-1)+digit,symbol.slice(0,-1)+'^'+digit,base+' '+suffix,base+'s '+suffix+'s')
  }
  const suffix=aliases.find(label=>text.endsWith(label) && /\d$/.test(text.slice(0,-label.length).trim()))
  return numberAnswer({format},suffix?text.slice(0,-suffix.length).trim():text,expected,notion)
}

function quantity(text, expected, notion) {
  const [number, label] = expected.split(' ')
  const unit = ['billes','objets'].includes(notion) ? 'billes' : label
  const suffix = unitNames[unit]?.find(name=>text.endsWith(name) && /\d$/.test(text.slice(0,-name.length).trim()))
  const numeric = suffix ? text.slice(0,-suffix.length).trim() : text
  const target = decimal(number)
  if (target===null) throw new RangeError('Format de correction inconnu')
  return decimal(numeric) === target
}

function french({notion, data}, text, expected) {
  switch (notion) {
    case 'conjugaison': {
      const pronoun = data.subject==='je' && /^[aeéioûu]/.test(expected) ? 'j’' : data.subject+' '
      if (data.verb==='pouvoir' && data.subject==='je' && data.tense==='present' &&
          ['puis','je puis'].includes(text)) return true
      return text===expected || text===pronoun+expected
    }
    case 'accord': return text===expected || text===data.noun+' '+expected
    case 'alphabet': return text.split(/[, ;]+/).join(', ')===expected
    case 'analyse': case 'audio': return text===expected
    case 'graphie': return text===expected || text===data.masked.replace('…',expected)
    default: throw new RangeError('Correction indisponible')
  }
}

function fractionParts(text) {
  const match = text.match(/^(\d+) *\/ *(\d+)$/)
  if (!match || BigInt(match[2]) === 0n) return null
  return [BigInt(match[1]), BigInt(match[2])]
}
function ratioParts(text) {
  const fraction = fractionParts(text)
  if (fraction) return fraction
  const mixed = text.match(/^(\d+) *\+ *(\d+ *\/ *\d+)$/)
  if (mixed) {
    const part = fractionParts(mixed[2])
    if (!part) return null
    return [BigInt(mixed[1]) * part[1] + part[0], part[1]]
  }
  const normalized = decimal(text)
  if (normalized === null) return null
  const [integer, tail] = normalized.split('.')
  return [BigInt(integer + tail), 10n ** BigInt(tail.length)]
}
function sameFraction(left, right) {
  return !!left && !!right && left[0] * right[1] === right[0] * left[1]
}
// Les formats de 13D.1 conservent les correcteurs historiques.
function signedRatio(text) {
  const fraction=text.match(/^([+-]? *\d+) *\/ *([+-]? *\d+)$/)
  if (fraction) {
    const n=BigInt(fraction[1].replaceAll(' ',''))
    const d=BigInt(fraction[2].replaceAll(' ',''))
    return d===0n?null:d<0n?[-n,-d]:[n,d]
  }
  const match=text.match(/^([+-]?) *(.+)$/)
  if (!match || /^[+-]/.test(match[2]) || match[2].includes('+')) return null
  const parts=ratioParts(match[2])
  return parts && [match[1]==='-'?-parts[0]:parts[0],parts[1]]
}

function solutionSet(text,expected) {
  if (expected==='aucune') return ['aucune','aucune solution','∅'].includes(text)
  const values=expected.split(' ; ')
  const parts=text.split(/ *; */).map(value=>value.replace(/^x *= */, ''))
  if (parts.length!==values.length) return false
  return values.every(value=>parts.filter(part=>sameFraction(signedRatio(part),signedRatio(value))).length===1)
}

function numberAnswer({format, unit}, text, expected, notion) {
  switch (format) {
    case 'number': return unit ? quantity(text, expected + ' ' + unit, notion)
      : decimal(text) !== null && decimal(text) === decimal(expected)
    case 'text': return text === expected
    case 'words': return text.replace(/[\s\-‐‑]+/gu,' ') === expected.replace(/[\s\-‐‑]+/gu,' ')
    case 'fraction': return sameFraction(fractionParts(text),fractionParts(expected))
    case 'signed-ratio': return sameFraction(signedRatio(text),signedRatio(expected))
    case 'solution-set': return solutionSet(text,expected)
    case 'ratio': return sameFraction(ratioParts(text),ratioParts(expected))
    case 'denominator': {
      const left = fractionParts(text), right = fractionParts(expected)
      return !!left && !!right && left[0] === right[0] && left[1] === right[1]
    }
    case 'mixed': {
      const [first,second,...rest] = text.split(/ *\+ */)
      const [integer,fraction] = expected.split(' + ')
      if (!second || rest.length) return false
      return (decimal(first) === decimal(integer) && sameFraction(fractionParts(second),fractionParts(fraction))) ||
        (decimal(second) === decimal(integer) && sameFraction(fractionParts(first),fractionParts(fraction)))
    }
    case 'ranksum': {
      const compact = value => value.split(/ *\+ */).map(term => term.replaceAll(' ','')).toSorted().join('+')
      return compact(text) === compact(expected)
    }
    case 'list': case 'fraction-list': {
      const parts = text.split(/ *; */), values = expected.split(' ; ')
      return parts.length === values.length && values.every((value,i) => format === 'list'
        ? decimal(parts[i]) !== null && decimal(parts[i]) === decimal(value)
        : sameFraction(ratioParts(parts[i]),ratioParts(value)))
    }
    default: return false
  }
}

function dataAnswer({format,input}, text, expected, notion) {
  if(format==='text-list') return text.split(/ *[;,] */).join(' ; ')===expected
  if(format==='set'){
    if(expected==='aucun') return ['aucun','aucun résultat'].includes(text)
    const parts=value=>value.split(/ *[;,] */).toSorted()
    const answer=parts(text), solution=parts(expected)
    return answer.length===solution.length && answer.every((value,i)=>value===solution[i])
  }
  if(format==='chance'){
    const pair=value=>value.match(/^(\d+|une) *(?:chances? *)?(?:sur|\/) *(\d+)$/)
    const left=pair(text),right=pair(expected)
    return !!left && !!right && BigInt(left[1]==='une'?1:left[1])===BigInt(right[1]) &&
      BigInt(left[2])===BigInt(right[2])
  }
  if(format==='probability'){
    const percent=text.endsWith('%')
    const parsed=ratioParts(percent?text.slice(0,-1).trim():text)
    if(!parsed) return false
    return sameFraction([parsed[0],parsed[1]*(percent?100n:1n)],ratioParts(expected))
  }
  if(format==='moves'||format==='path'){
    const tokens=readMoves(text)
    if(!tokens) return false
    if(format==='moves') return tokens.join(' ; ').toLowerCase()===expected
    const [start,target,size,blocked]=input
    return tokens.length===size && follow(start,tokens,blocked)===target
  }
  return numberAnswer({format},text,expected,notion)
}

export function isCorrect(question, input) {
  const text = normalize(responseText(input))
  const expected = normalize(question.answer)
  if (dataTopic(question.notion)) return dataAnswer(question.data,text,expected,question.notion)
  if (numberTopic(question.notion)) return numberAnswer(question.data,text,expected,question.notion)
  if (spaceTopic3(question.notion)) return measureAnswer(question.data,text,expected,question.notion)
  if (languageTopic(question.notion) || readingTopic(question.notion)) {
    const compare=question.data.strictCase?typography:normalize
    const spelling=value=>compare(value).replace(/[‐‑]/gu,'-')
    return [question.answer,...(question.data.variants??[])].some(value=>spelling(input)===spelling(value))
  }
  if (frenchStudy(question.notion) || literacyTopic(question.notion)) {
    const {data}=question
    const variants=[question.answer,...(data?.variants??[])]
    if (data?.strictCase) return variants.some(v=>typography(input)===typography(v))
    if (data?.items) return typography(input).replaceAll(/ *; */g,' ')===typography(question.answer.replaceAll(' ; ',' '))
    if (data?.terms || data?.sequence) {
      const parts=s=>normalize(s).split(/ *[;,] */).join(' ; ')
      return parts(input)===parts(question.answer)
    }
    return variants.some(v=>text===normalize(v))
  }
  if (spaceTopic(question.notion)) {
    if (question.data.time) {
      const match=text.match(/^(\d{1,2}) *(?:h|:) *(\d{1,2})$/)
      return !!match && Number(match[1])===question.data.time[0] && Number(match[2])===question.data.time[1]
    }
    return quantity(text,expected,question.notion)
  }
  if (cycleTopic(question.notion)) {
    if (typeof question.data.unit==='string') return quantity(text,expected,question.notion)
    if (question.notion==='numeration' && question.data.spell) {
      const spelling=s=>s.replace(/[-‐‑ ]/gu,'-')
      return spelling(text)===spelling(expected)
    }
    if (expected.includes(' ; ')) {
      const values=expected.split(' ; ')
      const parts=text.split(/ *[;,] */)
      return parts.length===values.length && parts.every((v,i)=>decimal(v)===decimal(values[i]))
    }
    if (expected.includes('/')) {
      // Comparaison exacte par produits en croix. Aucun arrondi implicite.
      const [a,b]=expected.split('/').map(BigInt)
      const ratio=text.match(/^(\d+) *\/ *(\d+)$/)
      if (ratio) return BigInt(ratio[2])>0n && BigInt(ratio[1])*b===BigInt(ratio[2])*a
      const value=decimal(text)
      if (value===null) return false
      const [whole,tail]=value.split('.')
      return BigInt(whole+tail)*b===a*10n**BigInt(tail.length)
    }
    return /^\d+$/.test(expected)?decimal(text)===decimal(expected):text===expected
  }
  if (question.subject==='francais') return french(question,text,expected)
  if (question.subject==='culture' || question.notion==='comparaison') return text===expected
  switch (question.notion) {
    case 'associer': case 'ordre': case 'horloge': case 'droite': return text===expected
    case 'equation': return decimal(text.replace(/^x *= */,''))===decimal(expected.slice(4))
    case 'division': {
      // « 12,3 » seul peut désigner un nombre décimal, pas deux résultats.
      if (/^\d+,\d+$/.test(text)) return false
      const match = text.match(/^(?:q(?:uotient)? *[=:]? *)?(\d+) *(?:[,;]| +) *(?:r(?:este)? *[=:]? *)?(\d+)$/)
      return Boolean(match && 'quotient '+Number(match[1])+', reste '+Number(match[2])===expected)
    }
    case 'decomposition': {
      // Les rangs nuls peuvent être omis. Conserver la décomposition demandée.
      const parts = text.split(/ *\+ */)
      if (parts.length<2 || !parts.every(x=>/^(?:\d+|\d{1,3}(?: \d{3})+)$/.test(x))) return false
      const values = parts.map(x=>Number(x.replaceAll(' ','')))
      let position = 0
      for (const rank of expected.split(' + ')) {
        if (values[position]===Number(rank)) position++
        else if (rank!=='0') return false
      }
      return position===parts.length
    }
    case 'somme':
      // Le dénominateur est explicitement imposé dans la consigne.
      return text.replace(/ *\/ */g,'/')===expected
    case 'developper': {
      if (/\d \d/.test(text)) return false
      const expression = text.replaceAll(' ','').replace(/(\d)[*×](?=[x(])/g,'$1')
      // Version 4 : accepter les deux ordres d’une différence développée.
      // Comparer seulement les monômes attendus, sans évaluer l’expression.
      if (question.version>=4 && question.data?.expand) {
        const [linear,constant]=expected.split(' - ')
        const term=expression.replace(/(^|\+)x[*×](\d+)/,'$1$2x')
        return term===linear+'-'+constant || term==='-'+constant+'+'+linear
      }
      // Même facteur imposé, à droite ou à gauche de la parenthèse.
      const product=question.version>=4 ?
        expression.replace(/^(\(.*\))[*×](\d+)$/,'$2$1').replace(/([(+])x[*×](\d+)/,'$1$2x') : expression
      // Dans la forme factorisée, les termes de la somme sont interchangeables.
      return product.replace(/\((\d+)\+(\d+x)\)/,'($2+$1)')===expected.replaceAll(' ','')
    }
    case 'puissances': {
      const power = text.replace(/^10([⁻⁰¹²³⁴⁵⁶⁷⁸⁹]+)$/, (_,digits) =>
        '10^'+Array.from(digits,c=>c==='⁻'?'-':'⁰¹²³⁴⁵⁶⁷⁸⁹'.indexOf(c)).join(''))
      return power.replace(/ *\^ */g,'^')===expected
    }
    case 'scientifique': {
      const parts = text.match(/^(.+?) *[×*x] *10 *\^ *([+-]?\d+)$/)
      const [mantissa, power] = expected.split(' × 10^')
      return Boolean(parts && decimal(parts[1])===decimal(mantissa) && Number(parts[2])===Number(power))
    }
    case 'angle': return quantity(text, expected.replace('°',' °'), question.notion)
    default: return quantity(text, expected, question.notion)
  }
}
