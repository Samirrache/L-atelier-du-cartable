import { expect,test } from 'vitest'
import { catalogue } from '../../src/content/catalogue.js'
import { choicesFor,paperPrompt } from '../../src/content/choices.js'
import { readingClasses } from '../../src/content/reading-cycle.js'
import { readingWorkshops } from '../../src/content/reading-workshops.js'
import { requiresListening } from '../../src/content/literacy.js'
import { isCorrect } from '../../src/engine/answers.js'
import { replayable } from '../../src/engine/replay.js'
import { bank } from '../../src/engine/sheet.js'
import { modes,startSession,sessionView,transition } from '../../src/engine/session.js'

function pool(grade,id,level){
  return bank(catalogue(grade).find(topic=>topic.id===id),level)
}

test('13C.5 · seuls le texte à lire et la consigne sont projetés avant de répondre',()=>{
  const questions=pool('CM1','lecturescycle',0)
  const index=questions.findIndex(q=>q.data.textId==='lanterne')
  expect(index).toBeGreaterThanOrEqual(0)
  for(const mode of modes){
    let state=startSession(null,{mode,grade:'CM1',notions:['lecturescycle'],level:0,count:1},mode,()=>(index+.5)/questions.length)
    const s=sessionView(state)
    expect(s.question.reading.title).toBe('La lanterne du pont')
    expect(s.question.reading.lines[0]).toContain('Au retour du marché')
    for(const key of ['data','evidence','expected','answer','explanation']){
      expect(s.question).not.toHaveProperty(key)
    }
    expect(replayable(state.questions[0],0)).toBe(true)
    state=transition(state,'answer','le marché')
    if(state.status==='feedback') {
      expect(sessionView(state).feedback.expected).toBe('du marché')
      state=transition(state,'next')
    }
    expect(sessionView(state).score.earned).toBe(1)
    expect(sessionView(state).corrections[0].reading.title).toBe('La lanterne du pont')
  }
})

test('13C.5 · choix interprétatif justifié et graphie des transformations bornées',()=>{
  const q=pool('6e','lecturescycle',2).find(q=>q.data.textId==='cordee')
  const options=choicesFor(q,()=>.5)
  expect(options.filter(value=>isCorrect(q,value))).toEqual([q.answer])
  expect(options.every(value=>paperPrompt(q).includes(value))).toBe(true)
  expect(q.answer).toContain('tremble')
  const rewrite=pool('6e','ecritscycle',2).find(q=>q.answer==='L’auteur affirme qu’il a vu les traces.')
  expect(isCorrect(rewrite,"L'auteur affirme qu'il a vu les traces.")).toBe(true)
  expect(isCorrect(rewrite,"l'auteur affirme qu'il a vu les traces.")).toBe(false)
  expect(isCorrect(rewrite,"L'auteur affirme quil a vu les traces.")).toBe(false)
})

test('13C.5 · les activités d’écoute et de dictée demandent un adulte et séparent le modèle',()=>{
  const workshops=readingClasses.flatMap(readingWorkshops)
  expect(workshops).toHaveLength(28)
  expect(workshops.filter(task=>task.splitSupport)).toHaveLength(6)
  expect(workshops.every(task=>task.physical && task.review.length>=3 && !Object.hasOwn(task,'answer'))).toBe(true)
  for(const task of workshops.filter(task=>task.splitSupport)){
    expect(task).toMatchObject({privateModel:true})
    expect(task.studentGuide.join(' ')).not.toContain(task.model[0])
  }
  expect(requiresListening('lecturescycle')).toBe(false)
  expect(requiresListening('ecritscycle')).toBe(false)
})
