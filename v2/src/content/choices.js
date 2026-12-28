import { readingTopic } from './reading-cycle.js'
import { languageTopic } from './language-cycle.js'
import { displayedPrompt } from './editorial.js'
import { literacyTopic,requiresListening } from './literacy.js'
import { frenchStudy } from './french-cycle.js'
// Alternatives de même nature pour les quiz de culture générale. Le générateur
// du lot 4 demeure la seule source de l’énoncé, du corrigé et du barème.
const groups = [
  ['L’ouïe','L’odorat','La vue','Le toucher'],
  ['La langue','Le cœur','L’œsophage','L’estomac'],
  ['Les racines','Les feuilles','Les fleurs'],
  ['Le Soleil','La Terre','La Lune','Mercure','Mars','Jupiter'],
  ['Un herbivore','Un carnivore','Un omnivore'],
  ['Le têtard','Le poussin','La chenille'],
  ['De l’eau liquide','De la vapeur d’eau','De la glace'],
  ['Omnivore','Carnivore','Herbivore'],
  ['Un ovipare','Un vivipare'],
  ['Le dioxygène','Le diazote','Le dioxyde de carbone'],
  ['Solide','Liquide','Gazeux'],
  ['Un thermomètre','Une balance','Une règle'],
  ['Un an','Un jour','Un mois'],
  ['La solidification','La vaporisation','La fusion','La liquéfaction','La sublimation'],
  ['La rotation sur elle-même','Sa révolution autour du Soleil'],
  ['100 °C','0 °C','50 °C'],
  ['Le kilogramme (kg)','Le gramme (g)','La tonne (t)'],
  ['Le système circulatoire','Le système digestif','Le système nerveux'],
  ['La digestion','La respiration','La circulation'],
  ['L’eau','Le sel'],
  ['100 g','90 g','110 g'],
  ['Non','Oui'],
  ['H2O','CO2','H2','O2'],
  ['Fe','O','C','H'],
  ['Le volt (V)','L’ampère (A)','Le newton (N)','Le watt (W)','L’ohm'],
  ['Une année-lumière','Une unité astronomique','Un kilomètre'],
  ['La masse volumique','La vitesse','La pression'],
  ['2','3','4','6','7','8','12'],
  ['Le mercredi','Le dimanche','Le jeudi','Le lundi'],
  ['Février','Décembre','Janvier','Mars'],
  ['Paris','Rome','Madrid','Athènes','Berlin','Istanbul'],
  ['L’été','L’automne','L’hiver','Le printemps'],
  ['Le sud','L’est','Le nord','L’ouest'],
  ['366','365','364'],
  ['Bleu, blanc, rouge','Rouge, blanc, bleu','Blanc, bleu, rouge'],
  ['28','29','30','31'],
  ['61','60','62','30','90'],
  ['La Seine','La Tamise','Le Nil','Le Rhône'],
  ['Liberté, Égalité, Fraternité','Liberté, Justice, Paix','Unité, Égalité, Solidarité'],
  ['L’Afrique','L’Amérique du Sud','L’Asie','L’Europe'],
  ['Charlemagne','Henri IV','Louis XIV','François Ier','Justinien','Jules César'],
  ['Le 14 juillet 1789','Le 14 juillet 1790','Le 4 août 1789'],
  ['Les Pyrénées','Les Alpes','Les Vosges'],
  ['La mer Méditerranée','La mer du Nord','La mer Noire'],
  ['L’océan Atlantique','L’océan Indien','L’océan Pacifique'],
  ['Au XVIIIe siècle','Au XVe siècle','Au XIXe siècle','Au VIIIe siècle'],
  ['L’équateur','Le tropique du Cancer','Le cercle polaire arctique'],
  ['Pompéi','Pise','Parme'],
  ['Les scriptoria','Les réfectoires','Les cloîtres'],
  ['Le détroit de Gibraltar','Le détroit de Béring','Le détroit de Magellan'],
  ['Vasco de Gama','Christophe Colomb','Fernand de Magellan'],
  ['L’Empire carolingien','L’Empire byzantin','L’Empire ottoman'],
  ['Au christianisme','Au judaïsme','À l’islam'],
  ['1789','1792','1804','1848'],
  ['Le canal de Suez','Le canal de Panama','Le canal du Midi'],
  ['La Troisième République','La Deuxième République','La Quatrième République'],
  ['La Déclaration des droits de l’homme et du citoyen','Le Code civil','La Déclaration universelle des droits de l’homme'],
  ['1914','1958','1989','1944','1945'],
  ['La zone euro','L’espace Schengen','Le Conseil de l’Europe'],
  ['Le 11 novembre 1918','Le 11 octobre 1918','Le 11 décembre 1918'],
  ['Le traité de Versailles','Le traité de Maastricht','Le traité de Rome'],
]

const alternatives = new Map(groups.flatMap(group=>group.map(value=>[value,group])))

function index(random, length) {
  const value = random()
  if (!Number.isFinite(value) || value<0 || value>=1) throw new RangeError('Tirage invalide')
  return Math.floor(value*length)
}

export function isFrenchChoice(q) {
  return (frenchStudy(q.notion) || literacyTopic(q.notion) || languageTopic(q.notion) || readingTopic(q.notion)) && q.type==='choice' && Array.isArray(q.data?.options)
}

export function frenchOptionList(options) {
  const list=options.join(' / ')
  return ' Choix : '+list+(/[.!?]$/.test(list)?'':'.')
}

export function paperPrompt(q) {
  const prompt=literacyTopic(q.notion) && requiresListening(q.notion)?
    'Un adulte lit le texte du corrigé sans le montrer. '+q.prompt:displayedPrompt(q)
  if (!isFrenchChoice(q) || q.choices) return prompt
  const options=q.data.options
  const position=Array.from(q.prompt).reduce((sum,char)=>sum+char.codePointAt(0),0)%options.length
  const rotated=options.slice(position).concat(options.slice(0,position))
  return prompt+frenchOptionList(rotated)
}

export function hasChoices({subject,notion,type,data}) {
  return isFrenchChoice({notion,type,data}) || subject==='culture' || ['graphie','comparaison','analyse','audio'].includes(notion)
}

export function choicesFor(question, random) {
  if (isFrenchChoice(question) || ['analyse','audio'].includes(question.notion)) {
    const pool=[...question.data.options]
    return Array.from({length:pool.length},()=>pool.splice(index(random,pool.length),1)[0])
  }
  if (question.notion==='graphie') return [...question.data.options]
  if (question.notion==='comparaison') return ['<','>']
  if (question.subject!=='culture') return undefined
  const group = alternatives.get(question.answer)
  if (!group) throw new RangeError('Choix indisponibles pour cette question')
  const others = group.filter(value=>value!==question.answer)
  const result = []
  const count = Math.min(2,others.length)
  for (let i=0; i<count; i++) {
    result.push(...others.splice(index(random,others.length),1))
  }
  result.splice(index(random,result.length+1),0,question.answer)
  return result
}
