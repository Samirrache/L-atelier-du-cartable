import { displayedPrompt } from '../content/editorial.js'
import { requiresListening } from '../content/literacy.js'
import { hasChoices,isFrenchChoice,frenchOptionList } from '../content/choices.js'
import { grades } from '../domain/family.js'
import { interactiveCatalogue } from '../content/activities.js'
import { difficulties } from '../content/catalogue.js'
import { maxQuestions } from './sheet.js'
import { replayable } from './replay.js'
import { modes,startSession,restoreHomework } from './session.js'

export const available=grade=>interactiveCatalogue(grade).filter(t=>t.status==='disponible')

export function assignment({grade,mode,level,count,notions,date=''}) {
  if (!grades.includes(grade) || !modes.includes(mode) || !Number.isInteger(level) ||
      !difficulties[level] || !Number.isInteger(count) || count>maxQuestions ||
      !Array.isArray(notions) || !notions.length || notions.length>count ||
      new Set(notions).size!==notions.length) throw new RangeError('Paramètres du devoir invalides')
  if (typeof date!=='string' || (date && (!/^\d{4}-\d{2}-\d{2}$/.test(date) || date.startsWith('0000') ||
      !Number.isFinite(Date.parse(date)) || new Date(date).toISOString().slice(0,10)!==date))) {
    throw new RangeError('Date invalide')
  }
  const topics=available(grade)
  if (notions.some(n=>!topics.some(t=>t.id===n))) throw new RangeError('Notion indisponible')
  return {grade,mode,level,count,notions:[...notions],date}
}

export function prepareHomework(input,task,random=Math.random) {
  const plan=assignment(input)
  const key=task?.key ?? 'task-'+crypto.randomUUID()
  return {key,revision:task?.revision,action:task?'edit':'create',prepare(history,previous) {
    // Un changement de date ne doit pas invalider une fiche déjà imprimée.
    const same=previous && ['grade','mode','level','count'].every(k=>previous.plan[k]===plan[k]) &&
      JSON.stringify(previous.plan.notions)===JSON.stringify(plan.notions)
    if (same) return {plan,session:previous.session}
    const full=startSession({status:'completed',history},plan,crypto.randomUUID(),random)
    const {history:unused,...session}=full
    return {plan,session:{...session,homework:key}}
  }}
}

// Vérifier tout le tirage avant de réserver le créneau, y compris les
// questions suivantes. Une entrée incompatible reste intacte dans IndexedDB.
export function resumeHomework(session,history,first,input,cache) {
  const plan=assignment(input)
  const {questions,responses,index,status}=session
  const valid=typeof session.id==='string' && session.id.length>0 && !session.retry && !session.review &&
    ['grade','mode','level'].every(k=>session[k]===plan[k]) &&
    JSON.stringify(session.notions)===JSON.stringify(plan.notions) &&
    Array.isArray(questions) && questions.length===plan.count &&
    Number.isInteger(index) && index>=0 && index<plan.count &&
    (!first || (index===0 && status==='question')) &&
    (status==='question' || (status==='feedback' && plan.mode==='learning' && index<plan.count-1)) &&
    Array.isArray(responses) && responses.length===index+Number(status==='feedback') &&
    [...responses].every((r,i)=>r && (!requiresListening(questions[i]?.notion) || r.heard===true) && typeof r.correct==='boolean' && typeof r.answer==='string' && r.earned===Number(r.correct)) &&
    [...questions].every(q=>q && q.grade===plan.grade && plan.notions.includes(q.notion) &&
      q.points===1 && q.generator===q.subject+'.'+q.notion && q.difficulty===difficulties[plan.level] &&
      (hasChoices(q)
        ? Array.isArray(q.choices) && q.choices.includes(q.answer) && new Set(q.choices).size>=2
        : q.choices===undefined) && replayable(q,plan.level,cache))
  if (!valid) throw new DOMException('Devoir incompatible','VersionError')
  return restoreHomework(session,history,first)
}

// Les manipulations doivent rester réalisables au crayon. Les variantes et
// propositions de réponse sont celles du tirage figé, dans le même ordre.
export function printable(q) {
  let prompt=displayedPrompt(q)
  if (q.choices) prompt+=isFrenchChoice(q)?frenchOptionList(q.choices):' Choix : '+q.choices.join(' ; ')+'.'
  if (q.notion==='associer') prompt+=' Résultats à relier : '+q.visual.options.join(' ; ')+'.'
  if (q.notion==='droite') prompt+=' Trace quatre intervalles égaux. Nomme les cinq graduations A, B, C, D et E de gauche à droite. Indique la lettre.'
  if (q.notion==='horloge') prompt+=' Dessine un cadran et ses deux aiguilles.'
  return {...q,prompt,type:['horloge','pose','droite','associer'].includes(q.notion)?'problem':q.type}
}
