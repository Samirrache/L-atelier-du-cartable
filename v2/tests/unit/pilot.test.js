import { recommend } from '../../src/engine/adaptive.js'
import { test,expect } from 'vitest'
import { catalogue } from '../../src/content/catalogue.js'
import { bank,generate,seeded } from '../../src/engine/sheet.js'
import { isCorrect } from '../../src/engine/answers.js'
import { startSession,startRetry,transition,sessionView } from '../../src/engine/session.js'
import { projectArchive } from '../../src/engine/progress.js'
import { replayable } from '../../src/engine/replay.js'
import { guestSessions } from '../../src/storage/sessions.js'

const grades=['CP','CE1','CE2']
const levels=[0,1,2]
const settings={grade:'CP',mode:'assessment',notions:['trajet'],count:1,level:2}
const pool=(grade,id,level)=>bank(catalogue(grade).find(t=>t.id===id),level)

test('432 problèmes · reconstruire les effectifs depuis le texte et contrôler les deux étapes',()=>{
  const texts=new Set()
  for (const grade of grades) for (const level of levels) {
    for (const q of pool(grade,'trajet',level)) {
      const [start,out,enter]=q.prompt.replace('un enfant descend','1 enfant descend').match(/\d+/g).map(Number)
      const left=start-out
      expect(q.data).toEqual({start,out,enter})
      expect(q.prompt.includes('un enfant descend')).toBe(out===1)
      expect(q.answer).toBe((left+enter)+' enfants')
      expect(q.explanation.match(/\d+/g).map(Number)).toEqual([start,out,left,left,enter,left+enter,left+enter])
      expect([start,out,enter,left,left+enter].every(n=>n>0 && n<=(grade==='CP'?30:100))).toBe(true)
      texts.add(q.prompt)
    }
  }
  expect(texts.size).toBe(432)
})

test('trajet RC1 figé · ancien corrigé lisible, nouveau tirage conforme et non rétroactif',()=>{
  const s=startSession(null,settings,'ancien',()=>0)
  const data={start:31,out:1,enter:4}
  Object.assign(s.questions[0],{version:1,data,signature:JSON.stringify(['trajet',data]),
    prompt:'Un bus transporte 31 enfants. À l’arrêt, un enfant descend, puis 4 enfants montent. Combien d’enfants sont maintenant dans le bus ?',
    answer:'34 enfants',explanation:'Après la descente : 31 − 1 = 30. Après la montée : 30 + 4 = 34. Le bus transporte maintenant 34 enfants.'})
  expect(replayable(s.questions[0],2)).toBe(true)
  expect(replayable({...s.questions[0],answer:'35 enfants'},2)).toBe(false)
  const old=transition(s,'answer','33')
  expect(sessionView(old).corrections[0].expected).toBe('34 enfants')
  expect(()=>startRetry(null,old,0,'same','id')).toThrow()
  expect(startRetry(null,old,0,'similar','id').questions[0].data.start).toBeLessThanOrEqual(30)
  expect(projectArchive(old,'session-ancien').score.outOf20).toBe(0)
})

test('108 questions de langue · segmentation indépendante et réponse unique',()=>{
  const verbs='saute|avance|aboie|plonge|picore|grimpe|hulule|grignote|dort|broute|nage|pond'
  for (const grade of grades) for (const level of levels) {
    for (const q of pool(grade,'analyse',level)) {
      const pair=q.prompt.match(/\. (Il|Elle) est (\w+)\. » Dans la deuxième phrase/)
      if (pair) {
        const expected=q.prompt.endsWith('adjectif.')?pair[2]:pair[1]
        expect(q.data.options.filter(c=>isCorrect(q,c))).toEqual([expected])
        expect(q.explanation).toContain('« '+expected+' »')
        continue
      }
      const [,subject,verb,rest,target]=q.prompt.match(new RegExp('^« (.+?) ('+verbs+')(.*?)\\. » Retrouve le (.+)\\.$'))
      const [det,noun]=subject.split(' ')
      const expected={nom:noun,verbe:verb,déterminant:det,'groupe sujet':subject,complément:rest.trim()}[target]
      expect(q.data.options.filter(c=>isCorrect(q,c))).toEqual([expected])
      expect(q.explanation).toContain('« '+expected+' »')
    }
  }
})

test('27 banques · épuisement honnête, choix uniques et cohérence des messages',()=>{
  const texts=new Set()
  for (const grade of grades) for (const level of levels) for (const [id,size] of [['trajet',48],['analyse',12],['audio',6]]) {
    const draw=generate({grade,level,count:size+1,notions:[id]}, {},seeded(10))
    expect(draw.fresh).toBe(size)
    expect(draw.questions.at(-1).repeated).toBe(true)
    if (id!=='audio') continue
    for (const q of draw.questions.slice(0,size)) {
      expect(q.explanation).toContain(q.data.passage)
      expect(q.prompt).not.toContain(q.data.passage)
      expect(new Set(q.data.options).size).toBe(3)
      expect(q.data.options.filter(c=>isCorrect(q,c))).toEqual([q.answer])
      texts.add(q.data.passage)
    }
  }
  expect(texts.size).toBe(54)
})

test('écoute par vue, par client et par question, aucune note sans écoute',async()=>{
  const c=guestSessions(seeded(5))
  const first=await c.start({...settings,notions:['audio'],count:2})
  const story=c.listening(first)
  expect(()=>guestSessions().listening(first)).toThrow()
  expect(JSON.stringify(first)).not.toContain(story.passage)
  story.finish()
  const restored=await c.resume()
  const value=first.question.choices[0]
  await expect(c.answer(restored,value)).rejects.toThrow('Écoute')
  c.listening(restored).finish()
  const next=await c.answer(restored,value)
  await expect(c.answer(next,next.question.choices[0])).rejects.toThrow('Écoute')
  expect(next.corrections).toBeUndefined()
  const s=startSession(null,{...settings,notions:['audio']},'oral')
  const done=transition(s,'answer',s.questions[0].answer,undefined,true)
  expect(projectArchive(done,'session-oral').score.outOf20).toBe(20)
  delete done.responses[0].heard
  expect(projectArchive(done,'session-oral')).toBeNull()
})

test('neuf rattachements · le moteur adaptatif reste progressif et exclut les évaluations',()=>{
  for (const grade of grades) for (const notion of ['analyse','audio','trajet']) {
    const rows=[]
    let s
    for (const sequence of [1,2]) {
      s=startSession(s,{grade,mode:'practice',level:0,count:3,notions:[notion]},'s'+sequence,seeded(sequence))
      for (const q of s.questions) s=transition(s,'answer',q.answer,undefined,notion==='audio')
      rows.push(projectArchive({...s,sequence,completedAt:sequence},'session-'+s.id))
    }
    const options={grade,subject:s.questions[0].subject,now:3,mode:'practice'}
    expect(recommend({rows},options).picks.find(p=>p.notion===notion).level).toBe(1)
    expect(recommend({rows},{...options,mode:'assessment'}).picks).toEqual([])
  }
})
