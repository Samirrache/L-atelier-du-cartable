import { readingTopic4 } from './reading4.js'
import { readingBank4 } from './reading-bank4.js'
import { choice,writing } from './french-grammar.js'
import { cm1,cm2 } from './reading-passages-cm.js'
import { sixieme } from './reading-passages-college.js'
import { writingExercises } from './writing-cycle.js'

const corpus={CM1:cm1,CM2:cm2,'6e':sixieme}
export const readingCorpus=grade=>corpus[grade]

function exercises(model,prompt,answer,explanation,options,variants,strictCase){
  const task=options?choice(prompt,answer,options,explanation):
    writing(prompt,answer,explanation,{type:strictCase?'correction':'free',variants,strictCase})
  return {...task,data:{...task.data,model}}
}

export function readingBank(id,grade,level){
  if(readingTopic4(id)) return readingBank4(id,grade,level)
  if(id==='ecritscycle') return writingExercises(grade,level).map(args=>exercises(...args))
  return readingCorpus(grade).flatMap(({id,title,lines,quizzes})=>quizzes[level].map(
    ([model,prompt,answer,evidence,explanation,options,variants])=>{
      // Chaque forme écrite admise reste une réponse bornée. Les arguments
      // libres sont réservés aux ateliers et ne passent pas dans ce moteur.
      if(variants?.length && !options) explanation+=' Formes également admises · '+variants.join(' / ')+'.'
      const task=exercises(model,prompt,answer,explanation,options,variants)
      return {...task,key:[id,prompt],data:{...task.data,reading:{title,lines},textId:id,evidence}}
    }))
}
