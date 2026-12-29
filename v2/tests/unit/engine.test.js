import { isCorrect } from '../../src/engine/answers.js'
import { literacyTopic } from '../../src/content/literacy.js'
import { auditLiteracy } from './oracle-literacy.js'
import { frenchStudy } from '../../src/content/french-cycle.js'
import { auditFrench } from './oracle-french.js'
import { verifySpace } from './oracle-space.js'
import { spaceTopic } from '../../src/content/space.js'
import { test, expect } from 'vitest'
import assert from 'node:assert/strict'
import { bank, generate, seeded, questionTypes } from '../../src/engine/sheet.js'
import { catalogue, difficulties } from '../../src/content/catalogue.js'
import { grades } from '../../src/domain/family.js'

import { verify2 } from './oracle2.js'

function verify(q,l) {
  if (literacyTopic(q.notion)) return auditLiteracy(q,l)
  if (frenchStudy(q.notion)) return auditFrench(q,l)
  const d=q.data, answer=q.answer
  const n=parseFloat(answer.replace(',','.'))
  const {a,b,p,x,y,z,k}=d
  const nums=answer.match(/-?\d+/g)?.map(Number)
  const near=(a,b)=>Math.abs(a-b)<1e-8
  switch(q.notion){
    case 'trajet': return n+d.out===d.start+d.enter
    case 'analyse': return d.options.includes(answer) && q.prompt.includes(answer)
    case 'audio': return d.options.includes(answer) && q.explanation.includes(d.passage)
    case 'addition': case 'billes': return n-b===a
    case 'soustraction': return n>=0 && n+b===d.n
    case 'complement': return n+d.start===d.target
    case 'comparaison': {
      const [left,right]=q.prompt.match(/\d+/g).map(Number)
      return left!==right && answer===(left>right?'>':'<')
    }
    case 'suite': return n-d.start===3*d.step
    case 'produit': return n/p===d.q
    case 'decomposition': return nums.reduce((a,b)=>a+b)===d.number
    case 'double': return d.half?n*2===2*d.value:n/2===d.value
    case 'monnaie': return n>=0 && n+d.price*d.qty===d.paid && answer.endsWith(' €')
    case 'conversion': return (n-d.extra)/({'mcm':100,hmin:60,'€centimes':100,kmm:1000,kgg:1000}[d.from+d.to])===d.amount && answer.endsWith(d.to)
    case 'decimaux': return near(n*d.scale-p,d.q)
    case 'echelle': return near(n/d.power,d.value/10)
    case 'fraction': return d.d>0 && n*d.d===d.num*d.total
    case 'division': return nums[0]*d.divisor+nums[1]===d.dividend && nums[1]>=0 && nums[1]<d.divisor
    case 'proportion': return n*d.quantity===d.price*d.target
    case 'rectangle': return d.length>d.width && (d.area?n/d.width===d.length && answer.endsWith('cm²'):n/2-d.length===d.width && answer.endsWith('cm'))
    case 'priorites': return [n-x===y*z,n/z===x+y,(n+z)/x===y+z][l]
    case 'somme': return nums[1]===d.d*k && d.d>0 && near(n/nums[1],p/d.d+d.q/nums[1])
    case 'duree': return (answer.endsWith('min')?n:60*n)-d.m===60*d.h
    case 'remise': return near((1-n/d.price)*100,d.rate)
    case 'angle': return n>0 && n+p+d.q===180
    case 'relatifs': return d.multiply?n/p===d.q:d.subtract?n+d.q===p:n-d.q===p
    case 'equation': return a!==d.c && a*nums[0]+b===d.c*nums[0]+d.d
    case 'developper': return [-2,1,7].every(t=>d.expand?nums[0]*t-nums[1]===k*(x*t-y):nums[0]*(nums[1]*t+nums[2])===k*x*t+k*y)
    case 'pythagore': return n>0 && n*n-a*a===b*b
    case 'puissances': return nums[0]===10 && 10n**BigInt(nums[1]+10)===[10n**BigInt(x)*10n**BigInt(y),10n**BigInt(x+10)/10n**BigInt(y),(10n**BigInt(x))**BigInt(y)][l]*(l===1?1n:10000000000n)
    case 'scientifique': return n>=1 && n<10 && near(n*10**nums.at(-1),Number(d.number.replace(',','.')))
    case 'arrondi': return near(n*d.scale,Math.round(d.raw/10))
    case 'graphie': return d.options.includes(answer) && q.explanation.includes(d.masked.replace('…',answer))
    case 'alphabet': return d.items.slice().sort(new Intl.Collator('fr').compare).join(', ')===answer
    case 'accord': case 'conjugaison': return q.explanation.includes(answer)
    case 'reperes': case 'sciences': return q.prompt.endsWith('?')
    default: return spaceTopic(q.notion)?verifySpace(q,l):verify2(q)
  }
}

test('énumération exhaustive des banques et oracles indépendants',()=>{
  const counts={}, seen=new Map()
  for(const grade of grades) for(const topic of catalogue(grade)){
    if(topic.status!=='disponible'){
      expect(()=>bank(topic,0)).toThrow()
      continue
    }
    for(let i=0;i<3;i++){
      const rows=bank(topic,i)
      counts[topic.id]=(counts[topic.id]??0)+rows.length
      for(const q of rows){
        assert(q.version && q.points===1 && questionTypes.includes(q.type) && q.difficulty===difficulties[i])
        assert(q.prompt && q.answer && q.explanation && ((topic.readingIds4 || topic.languageIds4 || topic.dataIds4 || topic.measureIds4 || topic.numberIds4 || topic.numberIds || topic.measureIds || topic.dataIds || topic.languageIds || topic.readingIds) ? isCorrect(q,q.answer) : verify(q,i)),JSON.stringify(q))
        const stimulus=topic.readingIds?q.signature:(frenchStudy(q.notion) && q.type==='choice' || literacyTopic(q.notion) && (q.type==='choice' || q.data.passage))?q.signature:
          q.data.figure?JSON.stringify([q.prompt,q.data.figure]):q.prompt
        if(seen.has(stimulus)) assert.equal(seen.get(stimulus),q.signature)
        seen.set(stimulus,q.signature)
      }
      if(grade==='CM2' && ['addition','soustraction'].includes(topic.id)) assert(new Set(rows.map(q=>q.data.b)).size>40)
    }
  }
  console.log(counts)
  expect(Object.values(counts).reduce((a,b)=>a+b)).toBe(66614)
})
test('banque épuisée et historique déséquilibré, sans doublons évitables',()=>{
  const opts={grade:'CP',level:0,notions:['sciences'],count:100}
  const keys=Object.keys(generate(opts).history)
  const result=generate(opts,Object.fromEntries(keys.map((key,i)=>[key,i===1?1:4])),()=>0)
  expect(result.fresh).toBe(0)
  expect(result.questions.every((q,i,list)=>q.signature!==list[i-1]?.signature)).toBe(true)
})
test('tirage déterministe, validation et couverture des notions',()=>{
  const opts={grade:'CM1',level:1,notions:['division','fraction'],count:15}
  const first=generate(opts,{},seeded(10))
  expect(generate(opts,{},seeded(10))).toEqual(first)
  expect(new Set(first.questions.map(q=>q.notion)).size).toBe(2)
  expect(generate({...opts,grade:'CM2'},first.history,seeded(10)).fresh).toBe(15)
  for(const count of [1,2.4,101]) expect(()=>generate({...opts,count})).toThrow()
})
