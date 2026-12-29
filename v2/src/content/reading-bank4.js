import { choice,writing } from './french-grammar.js'
import { passages4 } from './reading-passages4.js'
import { writingCollege4 } from './writing-college4.js'

function task(prompt,answer,reason,choices,variants){
  if(choices) return choice(prompt,answer,choices,reason)
  const explanation=variants?.length?reason+' Formes également admises · '+variants.join(' / ')+'.':reason
  return writing(prompt,answer,explanation,variants?.length?{variants}:{})
}

export function readingBank4(id,grade,level){
  if(id==='ecritscollege'){
    return writingCollege4.flatMap(([classes,tier,model,prompt,answer,reason,choices,variants],index)=>{
      if(!classes.includes(grade[0])||tier!==level) return []
      const exercise=task(prompt,answer,reason,choices,variants)
      return [{...exercise,data:{...exercise.data,model,index}}]
    })
  }
  return passages4[grade].flatMap(([textId,title,,,lines,quizzes])=>quizzes[level].map(
    ([model,prompt,answer,evidence,reason,choices,variants],index)=>{
      const exercise=task(prompt,answer,reason,choices,variants)
      return {...exercise,key:[textId,prompt],data:{...exercise.data,model,index,
        reading:{title,lines},textId,evidence}}
    }))
}
