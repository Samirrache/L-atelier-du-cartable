import { displayedPrompt } from '../content/editorial.js'
import { requiresListening } from '../content/literacy.js'
import { interactiveCatalogue } from '../content/activities.js'
import { replayable,outsideRange } from './replay.js'
import { illustrate } from './activities.js'
import { guided } from './work.js'
import { generate } from './sheet.js'
import { choicesFor } from '../content/choices.js'
import { isCorrect, responseText } from './answers.js'

export const modes = Object.freeze(['learning','practice','assessment'])

// L’état interne contient les questions figées. Seule la projection sessionView
// est destinée au client. Les signatures elles-mêmes peuvent révéler la réponse.
export function startSession(previous, options, id, random = Math.random, exclude) {
  const {mode, grade, notions, count, level} = options
  if (!modes.includes(mode)) throw new RangeError('Mode inconnu')
  if (!id || typeof id!=='string') throw new TypeError('Identifiant de séance invalide')
  if (previous && !['abandoned','completed'].includes(previous.status)) {
    throw new DOMException('Une séance est déjà en cours', 'ConflictError')
  }
  const history = previous?.history ?? {}
  const draw = generate({grade,notions,count,level}, history, random, interactiveCatalogue, exclude)
  const questions = draw.questions.map(question=>{
    const visual = illustrate(question,random)
    const prompt = question.notion==='ordre' ? question.prompt+' '+visual.items.join(' ; ')+'.' : question.prompt
    return {...question,prompt,...(visual && {visual}),choices:choicesFor(question,random)}
  })
  const session = {
    version:1, id, mode, grade, level, notions:[...notions], questions,
    status:'question', index:0, responses:[], history:{...history}, fresh:0,
  }
  if (options.review && mode!=='assessment') session.review=true
  present(session)
  return session
}

// Un essai utilise exactement le formulaire, les brouillons et le correcteur
// scolaires. Le lien vers l’archive sépare son bilan des séances ordinaires.
export function startRetry(previous,archive,index,kind,id,random) {
  if (previous && !['completed','abandoned'].includes(previous.status)) {
    throw new DOMException('Séance en cours','ConflictError')
  }
  if (!Number.isSafeInteger(index) || archive.responses[index]?.correct!==false ||
      !['same','similar'].includes(kind)) throw new TypeError('Reprise invalide')
  const {grade,level}=archive
  const q=archive.questions[index]
  if (!replayable(q,level) || (kind==='same' && outsideRange(q))) throw new TypeError('Support incompatible')
  const options={grade,level,mode:'learning',notions:[q.notion],count:1}
  const retry={origin:archive.id,index,kind}
  if (kind==='similar') {
    return {...startSession(previous,options,id,random,q.signature),retry}
  }
  const session={id,version:1,grade,level,mode:'learning',notions:options.notions,retry,
    status:'question',index:0,responses:[],history:{...previous?.history},fresh:0,
    questions:[{...structuredClone(q),repeated:true}]}
  present(session)
  return session
}

// Une question tirée à l’avance n’est comptée qu’à sa présentation effective.
function present(session) {
  const question=session.questions[session.index]
  const {signature}=question
  const repeated=session.homework?Boolean(session.history[signature]):question.repeated
  if (repeated!==question.repeated) {
    session.questions=session.questions.with(session.index,{...question,repeated})
  }
  session.history[signature] = (session.history[signature] ?? 0)+1
  if (!repeated) session.fresh++
}

// Un devoir est tiré à la préparation. Seules les présentations réelles
// alimentent la mémoire commune, même en alternant avec des séances libres.
export function restoreHomework(snapshot,history,first) {
  const session={...snapshot,history:{...history}}
  if (first) {
    session.fresh=0
    present(session)
  }
  return session
}

function nextQuestion(session) {
  session.index++
  session.status='question'
  present(session)
}

function mark(session, input, draft) {
  const question = session.questions[session.index]
  const answer = responseText(input)
  if (question.choices && !question.choices.includes(answer)) throw new TypeError('Choix non proposé')
  // Sur une reprise ou un devoir déjà préparé, seule la nouvelle réponse
  // utilise la règle révisée. Les résultats antérieurs gardent leur version.
  if (question.notion==='developper' && question.version<4) {
    session.questions=session.questions.with(session.index,{...question,version:4})
  }
  const correct = isCorrect(session.questions[session.index],answer)
  const response = {answer, correct, earned:correct ? question.points : 0}
  if (session.mode!=='assessment') {
    if (draft?.hints) response.hints = draft.hints
    if (draft?.work?.length && guided({mode:session.mode,question})) response.steps = [...draft.work]
  }
  session.responses.push(response)
  if (session.responses.length===session.questions.length) {
    session.status='completed'
    const earned = session.responses.reduce((total,r)=>total+r.earned,0)
    const maximum = session.questions.reduce((total,q)=>total+q.points,0)
    session.score = {earned, maximum}
    if (session.mode==='assessment') session.score.outOf20 = Math.round(200*earned/maximum)/10
  } else if (session.mode==='learning') {
    session.status='feedback'
  } else {
    nextQuestion(session)
  }
}

export function transition(previous, action, input, draft, heard=false) {
  if (!previous || !['question','feedback'].includes(previous.status)) {
    throw new DOMException('Séance inactive','InvalidStateError')
  }
  if (action==='abandon' && previous.homework) throw new DOMException('Devoir en cours','ConflictError')
  if (action==='abandon') {
    // Aucune réponse ou note d’une séance abandonnée n’entre dans un bilan.
    return {id:previous.id, version:previous.version, status:'abandoned', history:previous.history}
  }
  const session = {...previous, history:{...previous.history}, responses:[...previous.responses]}
  if (action==='answer' && session.status==='question') {
    const oral=requiresListening(session.questions[session.index].notion)
    if (oral && heard!==true) throw new TypeError('Écoute nécessaire')
    mark(session,input,draft)
    if (oral) session.responses.at(-1).heard=true
  }
  else if (action==='next' && session.status==='feedback') nextQuestion(session)
  else throw new DOMException('Étape inattendue','InvalidStateError')
  return session
}

function promptFor(q) {
  const {type, notion, subject, difficulty, points, choices} = q
  return {prompt:displayedPrompt(q), type:choices && type!=='gap' ? 'choice' : type, notion, subject, difficulty, points,
    ...(q.data?.reading && {reading:structuredClone(q.data.reading)}),
    ...(q.visual && {visual:structuredClone(q.visual)}),
    ...(choices && {choices:[...choices]})}
}

function correction(session, index) {
  const q = session.questions[index]
  const response = session.responses[index]
  return {...promptFor(q), submitted:response.answer, correct:response.correct,
    ...(response.hints && {hints:response.hints}), ...(response.steps && {steps:[...response.steps]}),
    earned:response.earned, expected:q.answer, explanation:q.explanation}
}

export function sessionView(session) {
  const {id, status, mode, grade, index, questions, responses, fresh} = session
  if (status==='abandoned') return {id,status}
  const view = {id, status, mode, grade, count:questions.length, answered:responses.length,
    presented:index+1, fresh, repeated:index+1-fresh}
  if (session.homework) Object.assign(view,{homework:session.homework,homeworkRevision:session.homeworkRevision})
  if (session.retry) view.retry=session.retry.kind
  if (session.review) view.review=true
  if (status==='completed') {
    view.score = {...session.score}
    view.corrections = responses.map((_,i)=>correction(session,i))
  } else if (status==='feedback' && mode==='learning') {
    view.feedback = correction(session,index)
  } else if (status==='question') {
    view.question = promptFor(questions[index])
  } else {
    throw new TypeError('État de séance invalide')
  }
  return view
}
