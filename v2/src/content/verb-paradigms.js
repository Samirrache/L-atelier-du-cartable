// Paradigmes des verbes ciblés. L’ordre des personnes va de je à ils/elles.
// Au passé simple, le radical et les terminaisons sont séparés.
export const verbs={
  être:{present:['suis','es','est','sommes','êtes','sont'],imperfect:'ét',future:'ser',simple:['f','u'],participle:'été',imperative:['sois','soyons','soyez']},
  avoir:{present:['ai','as','a','avons','avez','ont'],imperfect:'av',future:'aur',simple:['e','u'],participle:'eu',imperative:['aie','ayons','ayez']},
  parler:{present:['parle','parles','parle','parlons','parlez','parlent'],imperfect:'parl',future:'parler',simple:['parl','a'],participle:'parlé',imperative:['parle','parlons','parlez']},
  finir:{present:['finis','finis','finit','finissons','finissez','finissent'],imperfect:'finiss',future:'finir',simple:['fin','i'],participle:'fini',imperative:['finis','finissons','finissez']},
  faire:{present:['fais','fais','fait','faisons','faites','font'],imperfect:'fais',future:'fer',simple:['f','i'],participle:'fait',imperative:['fais','faisons','faites']},
  aller:{present:['vais','vas','va','allons','allez','vont'],imperfect:'all',future:'ir',simple:['all','a'],participle:'allé',auxiliary:'être',imperative:['va','allons','allez']},
  dire:{present:['dis','dis','dit','disons','dites','disent'],imperfect:'dis',future:'dir',simple:['d','i'],participle:'dit',imperative:['dis','disons','dites']},
  venir:{present:['viens','viens','vient','venons','venez','viennent'],imperfect:'ven',future:'viendr',simple:['v','in'],participle:'venu',auxiliary:'être',imperative:['viens','venons','venez']},
  pouvoir:{present:['peux','peux','peut','pouvons','pouvez','peuvent'],imperfect:'pouv',future:'pourr',simple:['p','u'],participle:'pu'},
  voir:{present:['vois','vois','voit','voyons','voyez','voient'],imperfect:'voy',future:'verr',simple:['v','i'],participle:'vu',imperative:['vois','voyons','voyez']},
  vouloir:{present:['veux','veux','veut','voulons','voulez','veulent'],imperfect:'voul',future:'voudr',simple:['voul','u'],participle:'voulu',imperative:['veuille','veuillons','veuillez']},
  prendre:{present:['prends','prends','prend','prenons','prenez','prennent'],imperfect:'pren',future:'prendr',simple:['pr','i'],participle:'pris',imperative:['prends','prenons','prenez']},
  choisir:{present:['choisis','choisis','choisit','choisissons','choisissez','choisissent'],imperfect:'choisiss',future:'choisir',simple:['chois','i'],participle:'choisi',imperative:['choisis','choisissons','choisissez']},
  jouer:{present:['joue','joues','joue','jouons','jouez','jouent'],imperfect:'jou',future:'jouer',simple:['jou','a'],participle:'joué',imperative:['joue','jouons','jouez']},
}
const pastEndings={
  a:['ai','as','a','âmes','âtes','èrent'],
  i:['is','is','it','îmes','îtes','irent'],
  u:['us','us','ut','ûmes','ûtes','urent'],
  in:['ins','ins','int','înmes','întes','inrent'],
}
const imperfectEndings=['ais','ais','ait','ions','iez','aient']
const futureEndings=['ai','as','a','ons','ez','ont']
export const persons=['je','tu','elle','nous','vous','elles']
export const times={
  present:'présent de l’indicatif',imperfect:'imparfait',future:'futur simple',perfect:'passé composé',
  simple:'passé simple',pluperfect:'plus-que-parfait',conditional:'conditionnel présent',imperative:'impératif présent',
}

export function conjugate(verb,time,person,agreement=''){
  const forms=verbs[verb]
  if(time==='perfect' || time==='pluperfect'){
    const aux=forms.auxiliary??'avoir'
    const auxiliary=conjugate(aux,time==='perfect'?'present':'imperfect',person)
    return auxiliary+' '+forms.participle+(aux==='être'?agreement:'')
  }
  if(time==='simple'){
    const [stem,group]=forms.simple
    return stem+pastEndings[group][person]
  }
  if(time==='imperative') return forms.imperative[[1,3,4].indexOf(person)]
  if(time==='present') return forms.present[person]
  if(time==='imperfect') return forms.imperfect+imperfectEndings[person]
  return forms.future+(time==='future'?futureEndings:imperfectEndings)[person]
}
