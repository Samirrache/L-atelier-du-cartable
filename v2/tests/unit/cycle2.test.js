import { expect,test } from 'vitest'
import { catalogue } from '../../src/content/catalogue.js'
import { paperPrompt } from '../../src/content/choices.js'
import { displayedPrompt } from '../../src/content/editorial.js'
import { requiresListening } from '../../src/content/literacy.js'
import { recommend } from '../../src/engine/adaptive.js'
import { printable } from '../../src/engine/homework.js'
import { replayable } from '../../src/engine/replay.js'
import { projectArchive } from '../../src/engine/progress.js'
import { startSession,transition,sessionView } from '../../src/engine/session.js'
import { bank } from '../../src/engine/sheet.js'

test('13B.5 · clarifier le pronom sans rompre la reprise des anciennes séances',()=>{
  const notion='indiceslecture'
  const topic=catalogue('CP').find(t=>t.id===notion)
  const question=bank(topic,1).find(q=>q.prompt.includes('Nino attrape la corde'))
  expect(displayedPrompt(question)).toContain('dans « il la pose »')
  expect(paperPrompt(question)).toContain('dans « il la pose »')
  const config={grade:'CP',mode:'assessment',level:1,notions:[notion],count:1}
  const session=startSession(null,config,'test',()=>0.2)
  expect(session.questions[0].signature).toBe(question.signature)
  expect(replayable(session.questions[0],1)).toBe(true)
  expect(sessionView(session).question.prompt).toContain('dans « il la pose »')
  expect(printable(session.questions[0]).prompt).toContain('dans « il la pose »')
  expect(transition(session,'answer',question.answer).score.earned).toBe(1)
})

test('13B.5 · proposition adaptée à l’audio disponible, sans modification des acquis',()=>{
  const options={grade:'CP',mode:'practice',level:0,notions:['dicteescycle'],count:1}
  const current=startSession(null,options,'test',()=>0)
  const completed=transition(current,'answer','erreur',undefined,true)
  const row=projectArchive({...completed,sequence:1,completedAt:1},'session-test')
  expect(row).not.toBeNull()
  const source={rows:[row]}
  const context={grade:'CP',subject:'francais',mode:'practice',now:2}
  expect(recommend(source,context).picks[0].notion).toBe('dicteescycle')
  expect(recommend(source,{...context,audioAvailable:false}).picks.every(pick=>!requiresListening(pick.notion))).toBe(true)
  expect(recommend(source,context).picks[0].notion).toBe('dicteescycle')
})
