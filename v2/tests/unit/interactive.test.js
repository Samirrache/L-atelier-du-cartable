import { isFrenchChoice } from '../../src/content/choices.js'
import { displayedPrompt } from '../../src/content/editorial.js'
import { requiresListening } from '../../src/content/literacy.js'
import { expect, test } from 'vitest'
import assert from 'node:assert/strict'
import { grades } from '../../src/domain/family.js'
import { catalogue } from '../../src/content/catalogue.js'
import { bank, seeded } from '../../src/engine/sheet.js'
import { isCorrect } from '../../src/engine/answers.js'
import { modes, startSession, transition, sessionView } from '../../src/engine/session.js'
import { guestSessions } from '../../src/storage/sessions.js'

const options = {mode:'learning',grade:'CP',level:0,count:3,notions:['addition']}
const conflict = {name:'ConflictError'}

test('les 1266 banques acceptent leur corrigé et rejettent les valeurs parasites',()=>{
  let total = 0
  for (const topic of grades.flatMap(catalogue).filter(t=>t.status==='disponible')) {
    for (const level of [0,1,2]) {
      const rows = bank(topic,level)
      for (const question of rows) {
        assert.equal(isCorrect(question,question.answer),true,question.prompt)
        assert.equal(isCorrect(question,question.answer+' !'),false,question.prompt)
        total++
      }
    }
  }
  expect(total).toBe(66614)
})

test('les trois modes conservent les mêmes tirages, choix, décomptes et barèmes', {timeout:60000}, ()=>{
  let sessions = 0
  for (const {id,grade} of grades.flatMap(catalogue).filter(t=>t.status==='disponible')) {
    for (const level of [0,1,2]) {
      let baseline
      for (const mode of modes) {
        const config = {mode,grade,level,notions:[id],count:100}
        let state = startSession(null,config,'simulation',seeded(455+level))
        baseline ??= state.questions
        assert.deepEqual(state.questions,baseline)
        const seen = new Set()
        for (const q of state.questions) {
          seen.add(q.signature)
          const view = sessionView(state)
          assert.equal(view.fresh,seen.size)
          assert.equal(view.question.prompt,displayedPrompt(q))
          if (isFrenchChoice(q) || q.subject==='culture' || ['graphie','comparaison','analyse','audio'].includes(q.notion)) {
            const {choices} = view.question
            assert(choices.length>=2 && new Set(choices).size===choices.length)
            assert.deepEqual(choices.filter(value=>isCorrect(q,value)),[q.answer])
          }
          state = transition(state,'answer',q.answer,undefined,requiresListening(q.notion))
          if (state.status==='feedback') {
            assert.equal(mode,'learning')
            assert.equal(sessionView(state).feedback.correct,true)
            state = transition(state,'next')
          }
        }
        const final = sessionView(state)
        assert.equal(final.score.earned,100)
        assert.equal(final.corrections.length,100)
        sessions++
      }
    }
  }
  expect(sessions).toBe(4095)
})

test('nombres, unités et écritures imposées, sans arrondi caché ni évaluation de code',()=>{
  const cases = [
    ['decimaux','1234,5',['1 234.50','+01234,500'],['12 34,5','1234,500000000000001','1234,5 kg','1.234,5']],
    ['relatifs','-8',['−8','- 8,0'],['8','--8','-9+1']],
    ['rectangle','16 cm²',['16','16 cm2','16 centimètres carrés'],['16 cm','16 m²','16²']],
    ['angle','45°',['45 degrés','45 °'],['45 min','45%']],
    ['remise','2,3 €',['2.30 euros','2,3€'],['2,3 centimes','230','2.3 $']],
    ['division','Quotient 12, reste 3',['12 ; 3','Q=12 R=3'],['3,12','12','12,3','12,3,0']],
    ['decomposition','400 + 0 + 2',['400+2'],['402','401+1','0+0+0','400+2+0','0+400+2']],
    ['decomposition','100 + 0 + 0',['100 + 0'],['100','0 + 100']],
    ['somme','2/4',['2 / 4'],['1/2','0,5','2/0']],
    ['equation','x = -2',['-2','X=−2'],['x = 2','-2x']],
    ['developper','8(3x + 2)',['8 × (3x+2)','8(2+3x)'],['24x+16','8(3x-2)']],
    ['scientifique','2,5 × 10^-4',['2.50*10^−4'],['25 × 10^-5','2,5 × 10^4']],
    ['decomposition','1000 + 300 + 20 + 5',['1 000 + 300 + 20 + 5'],['10 00 + 300 + 20 + 5']],
    ['puissances','10^2',['10²'],['10³','102']],
    ['puissances','10^-2',['10⁻²'],['10²','10-2']],
    ['puissances','10^0',['10 ^ 0'],['1','10^','10^1']],
  ]
  for(const [notion,answer,yes,no] of cases){
    const q={subject:'maths',notion,answer}
    for(const value of yes) expect(isCorrect(q,value),value).toBe(true)
    for(const value of no) expect(isCorrect(q,value),value).toBe(false)
  }
})

test('respect des accents, du pronom, des variantes et de l’ordre des mots',()=>{
  const french=(notion,answer,data={})=>({subject:'francais',notion,answer,data})
  const etre=french('conjugaison','étais',{subject:'je'})
  expect(isCorrect(etre," J'E\u0301TAIS ")).toBe(true)
  expect(isCorrect(etre,'j’etais')).toBe(false)
  expect(isCorrect(etre,'tu étais')).toBe(false)
  const peux=french('conjugaison','peux',{subject:'je',tense:'present',verb:'pouvoir'})
  expect(isCorrect(peux,'je puis')).toBe(true)
  expect(isCorrect(peux,'je peut')).toBe(false)
  const ordre=french('alphabet','banane, cerise, pomme')
  expect(isCorrect(ordre,'Banane ; cerise ; pomme')).toBe(true)
  expect(isCorrect(ordre,'pomme banane cerise')).toBe(false)
})

test('apprentissage immédiat, étapes explicites et dernière explication dans le bilan',async()=>{
  const client=guestSessions(()=>0)
  const start=await client.start({...options,count:2})
  expect(start.question.prompt).toBe('Calcule : 1 + 2.')
  await expect(client.next(start)).rejects.toMatchObject({name:'InvalidStateError'})
  const feedback=await client.answer(start,'4')
  expect(feedback).toMatchObject({status:'feedback',answered:1,presented:1,
    feedback:{correct:false,expected:'3',submitted:'4',explanation:expect.any(String)}})
  expect(feedback.question).toBeUndefined()
  await expect(client.answer(feedback,'3')).rejects.toMatchObject({name:'InvalidStateError'})
  const next=await client.next(feedback)
  expect(next.question.prompt).toBe('Calcule : 1 + 7.')
  const end=await client.answer(next,'8')
  expect(end.score).toEqual({earned:1,maximum:2})
  expect(end.corrections[1]).toMatchObject({expected:'8',correct:true,explanation:expect.any(String)})
  await expect(client.abandon(end)).rejects.toMatchObject({name:'InvalidStateError'})
})

for(const mode of ['practice','assessment']){
  test(mode+' sans fuite du corrigé, du score ni des signatures avant le bilan',async()=>{
    const client=guestSessions(()=>0)
    let view=await client.start({...options,mode})
    for(const input of ['3','0','0']){
      expect(Object.keys(view).sort()).toEqual(['id','revision','mode','status','grade','count',
        'presented','fresh','repeated','answered','question'].sort())
      expect(Object.keys(view.question).sort()).toEqual(['type','notion','prompt','subject','difficulty','points'].sort())
      expect(await client.resume()).toEqual(view)
      view=await client.answer(view,input)
    }
    expect(view.status).toBe('completed')
    expect(view.score).toEqual(mode==='assessment'?{earned:1,maximum:3,outOf20:6.7}:{earned:1,maximum:3})
    expect(view.corrections.map(c=>c.correct)).toEqual([true,false,false])
    view.corrections[0].expected='altéré'
    expect((await client.resume()).corrections[0].expected).toBe('3')
  })
}

test('abandon non noté, seules les questions présentées entrent dans la mémoire',async()=>{
  const client=guestSessions(()=>0)
  const config={...options,notions:['complement'],count:12}
  const first=await client.start(config)
  const feedback=await client.answer(first,'4')
  const abandoned=await client.abandon(feedback)
  expect(abandoned).toEqual({id:first.id,revision:3,status:'abandoned'})
  const restart=await client.start({...config,mode:'assessment'})
  expect(restart.question.prompt).not.toBe(first.question.prompt)
  let final=restart
  for(let i=0;i<12;i++) final=await client.answer(final,'0')
  expect(final).toMatchObject({fresh:9,repeated:3,answered:12,score:{earned:0,maximum:12,outOf20:0}})
  expect(await guestSessions().resume()).toBeNull()
})

test('aucune transition implicite pour les erreurs, contrôles concurrents ou clics périmés',async()=>{
  const client=guestSessions()
  for(const patch of [{mode:'aide'},{count:0},{count:101},{grade:'CM1',notions:['audio']},{notions:[]},{level:3}]){
    await expect(client.start({...options,...patch})).rejects.toThrow()
  }
  let calls=0
  const invalidRandom=guestSessions(()=>calls++===0?0:1)
  await expect(invalidRandom.start({...options,count:1,notions:['sciences']})).rejects.toThrow('Tirage invalide')
  expect(await invalidRandom.resume()).toBeNull()
  const current=await client.start({...options,notions:['comparaison']})
  await expect(client.start(options)).rejects.toMatchObject(conflict)
  for(const input of [null,'',42,'  ','x'.repeat(257),'\u202e','=',{}]){
    await expect(client.answer(current,input)).rejects.toThrow()
    expect(await client.resume()).toEqual(current)
  }
  current.question.choices.push('=')
  await expect(client.answer(current,'=')).rejects.toThrow()
  const actions=await Promise.allSettled([client.answer(current,'<'),client.answer(current,'>')])
  expect(actions.filter(a=>a.status==='fulfilled')).toHaveLength(1)
  await expect(client.abandon(current)).rejects.toMatchObject(conflict)
})

test('sélection multiple, tirage injectable, 100 réponses et sérialisation exacte',()=>{
  const config={...options,grade:'CM2',mode:'assessment',level:2,count:100,notions:['accord','fraction','sciences']}
  let session=startSession(null,config,'test',seeded(987))
  expect(session).toEqual(startSession(null,config,'test',seeded(987)))
  expect(new Set(session.questions.map(q=>q.notion))).toEqual(new Set(config.notions))
  for(const q of session.questions) {
    session=transition(JSON.parse(JSON.stringify(session)),'answer',q.answer)
  }
  expect(sessionView(session).score).toEqual({earned:100,maximum:100,outOf20:20})
})

test('distributivité · ordres, signes et coefficients sur les trois niveaux',()=>{
  for (const grade of ['4e','3e']) for (const level of [0,1,2]) {
    for (const q of bank(catalogue(grade).find(t=>t.id==='developper'),level)) {
      if (level===2) {
        const [a,b,k]=q.prompt.match(/\d+/g).map(Number)
        assert(isCorrect(q,'('+b/k+' + x × '+a/k+') × '+k))
        assert(!isCorrect(q,'('+b/k+' - x × '+a/k+') × '+k))
        assert(!isCorrect(q,'('+a+'x + '+b+') × 1'))
        continue
      }
      const [k,a,b]=q.prompt.match(/\d+/g).map(Number)
      assert(isCorrect(q,'−'+k*b+' + '+k*a+'x'))
      assert(isCorrect(q,'-'+k*b+' + x × '+k*a))
      assert(!isCorrect(q,k*b+' - '+k*a+'x'))
      assert(!isCorrect(q,'-'+k*b+' - '+k*a+'x'))
      assert(!isCorrect(q,k+'('+a+'x-'+b+')'))
      if (k*a===12) assert(!isCorrect(q,'1x*2-'+k*b))
    }
  }
})

test('barème exhaustif de 1 à 100 questions, arrondi au dixième par quotient entier',()=>{
  const s=startSession(null,{...options,mode:'assessment',count:1},'score',seeded(42))
  const [q]=s.questions
  for (let count=1;count<=100;count++) {
    const questions=Array(count).fill(q)
    for (let right=0;right<=count;right++) {
      const responses=Array.from({length:count-1},(_,i)=>({earned:Number(i<right)}))
      const result=transition({...s,questions,index:count-1,responses},'answer',right===count?q.answer:'999')
      const tenth=(400n*BigInt(right)+BigInt(count))/(2n*BigInt(count))
      assert.deepEqual(result.score,{earned:right,maximum:count,outOf20:Number(tenth)/10})
    }
  }
})
