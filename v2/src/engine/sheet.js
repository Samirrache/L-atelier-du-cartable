import { activities } from './activities.js'
import { catalogue, difficulties } from '../content/catalogue.js'
import { language } from '../content/language.js'
import { world } from '../content/world.js'
import { maths } from './maths.js'

const factories = { maths, francais:language, culture:world }
export const questionTypes = ['free','choice','gap','matching','visual','audio','ordering','column','clock','fraction','problem','line','objects','correction']
export const maxQuestions = 100

export function bank(topic, level) {
  if (!Number.isInteger(level) || !difficulties[level] || topic.status !== 'disponible') {
    throw new RangeError('Notion ou difficulté indisponible')
  }
  const {id, grade, chapter, subject, version} = topic
  const rows = new Map()
  const candidates = topic.activity ? activities(topic,level) : factories[subject](id,grade,level)
  for (const candidate of candidates) {
    const {prompt, answer, explanation, data, key, type} = candidate
    // Identité pédagogique indépendante du profil, de la classe et du tirage.
    const signature = JSON.stringify([id, key ?? prompt])
    if (rows.has(signature)) continue
    rows.set(signature, {
      generator:subject+'.'+id, version, grade, chapter, subject, notion:id,
      difficulty:difficulties[level], prompt, data, answer, explanation, signature,
      type:type ?? (chapter==='problems' ? 'problem' : ['fraction','somme'].includes(id) ? 'fraction' : 'free'),
      points:1,
    })
  }
  if (!rows.size) throw new RangeError('Banque vide')
  return Array.from(rows.values())
}

export function seeded(seed) {
  let state = seed >>> 0
  return () => {
    state = (Math.imul(1664525,state) + 1013904223) >>> 0
    return state / 4294967296
  }
}

// Les banques ne se recouvrent pas entre notions. Une passe au maximum
// sur chaque banque par question, même si le hasard renvoie toujours zéro.
export function generate({grade, notions, count, level}, previous = {}, random = Math.random, available = catalogue, exclude) {
  if (!Array.isArray(notions) || !notions.length || new Set(notions).size !== notions.length ||
    !Number.isInteger(count) || count < notions.length || count > maxQuestions) {
    throw new RangeError('Prévoir au moins une question par notion')
  }
  const topics = available(grade)
  const pools = notions.map(id => {
    const topic = topics.find(t => t.id === id)
    if (!topic) throw new RangeError('Notion inconnue')
    const pool=bank(topic,level).filter(q=>q.signature!==exclude)
    if (!pool.length) throw new RangeError('Aucune variante disponible')
    return pool
  })
  const history = new Map(Object.entries(previous))
  let total = 0
  for (const times of history.values()) {
    if (!Number.isSafeInteger(times) || times < 1) throw new TypeError('Historique invalide')
    total += times
  }
  if (!Number.isSafeInteger(total+count)) throw new RangeError('Historique hors limites')
  const questions = []
  const times = item => history.get(item.signature) ?? 0
  const used = new Map()
  let cursor = 0
  while (questions.length < count) {
    // Une question par notion, puis rotation entre les banques. Privilégier
    // les inédites, puis équilibrer la fiche avant les compteurs historiques.
    const mandatory = questions.length < pools.length
    const last = questions.at(-1)?.signature
    let best, choices = [], next
    for (let offset=0; offset<(mandatory ? 1 : pools.length); offset++) {
      const index = (cursor+offset)%pools.length
      for (const q of pools[index]) {
        const occurrences = times(q)
        const rank = occurrences === 0 ? 0 :
          1 + 2*(used.get(q.signature) ?? 0) + Number(q.signature === last)
        if (!best || rank < best.rank || (rank === best.rank && occurrences < best.occurrences)) {
          best = {rank, occurrences}
          choices = [q]
          next = index
        } else if (index === next && rank === best.rank && occurrences === best.occurrences) {
          choices.push(q)
        }
      }
      if (!best.rank) break
    }
    const question = choices[Math.floor(random()*choices.length)]
    questions.push({...question, repeated:best.occurrences>0})
    used.set(question.signature,(used.get(question.signature) ?? 0)+1)
    history.set(question.signature,best.occurrences+1)
    cursor = (next+1)%pools.length
  }
  const fresh = questions.filter(q => !q.repeated).length
  return {
    questions, history:Object.fromEntries(history), fresh,
    total:total+count, unique:history.size,
  }
}

export function reportFor(question) {
  // Aucune donnée d’en-tête, de profil ou de session ne fait partie du rapport.
  return [question.generator+' v'+question.version, question.grade, question.difficulty,
    question.prompt, question.answer, question.explanation].join('\n')
}
