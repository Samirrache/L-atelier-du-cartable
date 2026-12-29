import { test,expect } from 'vitest'
import { catalogue } from '../../src/content/catalogue.js'
import { bank } from '../../src/engine/sheet.js'
import { replayable } from '../../src/engine/replay.js'
import { sessionView } from '../../src/engine/session.js'
import { printable } from '../../src/engine/homework.js'
import { paperPrompt } from '../../src/content/choices.js'
import { numberWorkshops3 } from '../../src/content/number-workshops.js'

test('13C.6 · pinceaux, prix minimal avec une seule offre, reprise et papier',()=>{
  let checked=0
  for(const grade of ['CM1','CM2']){
    const t=catalogue(grade).find(t=>t.id==='problemescycle3')
    for(const level of [0,1,2]) for(const q of bank(t,level)){
      if(!q.prompt.includes('pinceaux')) continue
      const before=structuredClone(q)
      // Contre-calcul par énumération à partir de la seule consigne publique.
      const prompt=paperPrompt(q)
      expect(prompt).toContain('une seule offre')
      expect(prompt.endsWith(q.prompt)).toBe(true)
      const [need,a,p,b,r]=prompt.match(/\d+/g).map(Number)
      let best=Infinity,mixed=Infinity
      for(let x=0;x<=need;x++) for(let y=0;y<=need;y++){
        if(a*x+b*y<need) continue
        mixed=Math.min(mixed,p*x+r*y)
        if(!x || !y) best=Math.min(best,p*x+r*y)
      }
      expect(mixed).toBeLessThan(best)
      expect(best).toBe(Number(q.answer))
      const session={status:'question',index:0,questions:[q],responses:[]}
      expect(sessionView(session).question.prompt).toBe(prompt)
      expect(sessionView({...session,status:'completed',responses:[{correct:true}]}).corrections[0].prompt).toBe(prompt)
      expect(printable(q).prompt).toBe(prompt)
      expect(replayable(q,level)).toBe(true)
      expect(q).toEqual(before)
      checked++
    }
  }
  expect(checked).toBe(30)
})

test('13C.6 · activité ouverte de fractions réservée à la 6e, sans barème',()=>{
  expect([...numberWorkshops3('CM1'),...numberWorkshops3('CM2')]).toEqual([])
  const [task]=numberWorkshops3('6e')
  expect(task.refs).toEqual(['16.10'])
  expect(task).toMatchObject({physical:true,privateModel:true,splitSupport:true})
  expect(task).not.toHaveProperty('answer')
  expect(task.model.join(' ')).toContain('48 − 12 = 36')
  expect(task.studentGuide.join(' ')).not.toContain('36')
})
