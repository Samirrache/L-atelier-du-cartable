import { isCorrect } from '../../src/engine/answers.js'
import { requiresListening } from '../../src/content/literacy.js'

// Compare les items aux informations que l’élève peut réellement consulter.
export function auditLiteracy(q,level) {
  const {prompt,answer,data,type,notion}=q
  if (!isCorrect(q,answer) || /undefined|\p{Cc}/u.test(prompt+q.explanation)) return false
  if (type==='choice') {
    if (new Set(data.options).size!==data.options.length || data.options.length<2 ||
        data.options.filter(option=>isCorrect(q,option)).length!==1) return false
  }
  if (requiresListening(notion)) {
    if (!data.passage || prompt.includes('« '+data.passage+' »') || !q.explanation.includes(data.passage)) return false
    if (notion==='dicteescycle') return data.passage===answer && (type==='gap') &&
      (!data.strictCase || /^\p{Lu}.*\.$/u.test(answer))
    if (notion==='consignesentendues') {
      const text=data.passage
      const textOrder=data.options.toSorted((a,b)=>text.indexOf(a)-text.indexOf(b))
      const position=prompt.includes('juste avant')?1:prompt.includes('premier')?0:prompt.includes('deuxième')?1:2
      return textOrder.every(option=>text.includes(option)) && answer===textOrder[position]
    }
  }
  if (notion==='copierelecture') return prompt.endsWith('« '+answer+' »') && (!data.strictCase || answer.endsWith('.'))
  if (data.items) {
    const pieces=answer.split(' ; ')
    return pieces.length>=3 && data.items.length===pieces.length && new Set(pieces).size===pieces.length &&
      pieces.every(part=>data.items.includes(part)) && pieces.join(' ')!==data.items.join(' ')
  }
  if (notion==='decodelecture' && level===0) {
    const components=prompt.match(/écrits : (.+)\. Quel mot/u)?.[1]
    return components?.split(' · ').join('')===answer
  }
  if (notion==='lettressons' && prompt.startsWith('Dans « ')) {
    const samples=Array.from(prompt.matchAll(/« ([^»]+) »/g),m=>m[1])
    return samples.length===2 && samples.every(word=>word.includes(answer))
  }
  return q.explanation.length>=12
}
