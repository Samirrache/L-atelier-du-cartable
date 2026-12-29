import { literacyOrdering } from '../content/literacy.js'
import { frenchArrangement,frenchMatching } from '../content/french-cycle.js'
import { spaceTopic } from '../content/space.js'
import { numberTopic } from '../content/numbers3.js'
import { spaceTopic3 } from '../content/space3.js'
import { dataTopic } from '../content/data-cycle.js'
import { journeys } from '../content/pilot.js'
import { maths } from './maths.js'
import { grades } from '../domain/family.js'

const list = (n,make) => Array.from({length:n},(_,i)=>make(i))
const number = n => String(n).replace('.',',')
const row = (type,data,prompt,answer,explanation,key=data) =>
  ({type,data,prompt,answer:String(answer),explanation,key})

// Les trois résultats doivent être distincts, y compris pour des calculs commutatifs.
function matching({anchor,grade}, level) {
  const pool = maths(anchor,grade,level)
  return list(Math.min(60,pool.length),i=>{
    const group = new Map()
    for (let j=0;j<pool.length && group.size<3;j++) {
      const item = pool[(i+j)%pool.length]
      group.set(item.answer,item.prompt.slice('Calcule : '.length,-1))
    }
    if (group.size!==3) throw new RangeError('Trois résultats distincts sont nécessaires')
    const pairs = [...group].sort((a,b)=>a[1].localeCompare(b[1],'fr'))
    const terms = pairs.map(pair=>pair[1])
    const results = pairs.map(pair=>pair[0])
    return row('matching',{terms},'Associe chaque calcul à son résultat. '+terms.join(' ; ')+'.',
      results.join(' ; '),terms.map((term,k)=>term+' = '+results[k]+'.').join(' '),terms)
  })
}

function placement(id,index,level,i) {
  const signed = index>=6
  const factor = index<3 ? 1 : 10**Math.min(level+(index===5?1:0),index===3?2:3)
  const step = index===0 ? 1 : index===1 ? [1,2,10][level] : index===2 ? 10**level : [1,2,5][level]
  const base = signed ? -1-(i%10) : index===0 ? [0,10,20][level]+i%[7,7,77][level] : (i%10)+level*10
  const at = k=>number((base+k)*step/factor)
  if (id==='ordre') {
    const items = list(3+level,j=>at(j+(j>0?Math.floor(i/10):0)))
    const answer = items.join(' ; ')
    return row('ordering',{items},'Range du plus petit au plus grand.',answer,
      (signed?'Un nombre négatif est plus petit que zéro. ':'')+
      'Sur la droite, on lit de gauche à droite : '+items.join(' < ')+'.')
  }
  const pos = 1+Math.floor(i/10)%3
  const first = at(0), last = at(4), target = at(pos)
  return row('line',{first,last,target},'Place '+target+' sur la droite graduée de '+first+' à '+last+'.',
    'ABCDE'[pos], 'Les quatre intervalles sont égaux. Un pas vaut '+number(step/factor)+
      '. Depuis '+first+', avance de '+pos+' pas pour arriver à '+target+'.')
}

// Au CP, pas de calcul de durée. Repérer l’activité demandée parmi
// deux ou trois horaires, puis placer l’aiguille sur une heure entière.
function schedule(hour,count) {
  const events=['Jeu','Danse','Dessin'].slice(0,count)
  const target=(hour+Math.floor(hour/4))%count
  const hours=events.map((_,i)=>(hour-1+12+2*(i-target))%12+1)
  const agenda=events.map((name,i)=>name+' à '+hours[i]+' h.').join(' ')
  return row('clock',{hour,m:0,hours,target},
    agenda+' Règle l’horloge pour « '+events[target]+' ».',
    hour+' h 00',events[target]+' à '+hour+' h. La petite aiguille pointe le '+hour+
    '. La grande aiguille reste sur le 12 car il est pile '+hour+' h.',{hours,target})
}

function clocks(index,level) {
  // Heures entières au CP, quarts en CE1, puis lecture à la minute.
  const minutes = index===0 ? [0] : index===1 ? [[0],[30],[15,45]][level] :
    [[0,30,15,45],[5,10,20,25,35,40,50,55],[2,9,17,28,34,41,53,59]][level]
  const hours = list(12,i=>i+1)
  if (index===0 && level>0) return hours.map(h=>schedule(h,level+1))
  return hours.flatMap(h=>minutes.map(m=>{
    const hour = h+(index>0 && level>0 && h<12 ? 12 : 0)
    const time = hour+' h '+String(m).padStart(2,'0')
    const mark = m/5 || 12
    const minute = m%5 ? m+' graduations après le 12' : 'sur le '+mark
    return row('clock',{hour,m},'Règle les aiguilles pour indiquer '+time+'.',
      h+' h '+String(m).padStart(2,'0'),
      'La grande aiguille se place '+minute+'. La petite '+(m?
        'avance entre le '+h+' et le '+(h%12+1)+' au fil des minutes.':'pointe le '+h+'.')+
        (hour>12?' Après midi, '+hour+' h correspond à '+h+' h sur le cadran.':''))
  }))
}

function column(index,level,i) {
  const size = index===0 ? 1 : index===1 ? 2 : 3
  const range = 10**size
  const a = (level+1)*range+1+(i*7)%(range-1)
  const b = 1+(i*13)%(level===0?9:range-1)
  const c = 1+(i*3)%(level===2?range-1:9)
  const terms = [a,b,c]
  const steps = []
  let carry = 0
  for (let k=0;k<=size;k++) {
    const digits = terms.map(n=>Math.floor(n/10**k)%10)
    if (carry) digits.push(carry)
    const sum = digits.reduce((x,y)=>x+y)
    carry = Math.floor(sum/10)
    steps.push(['Unités','Dizaines','Centaines','Milliers'][k]+' : '+digits.join(' + ')+' = '+sum+
      (carry?', je pose '+sum%10+' et je retiens '+carry:'')+'.')
  }
  return row('column',{terms},'Calcule en colonnes : '+terms.join(' + ')+'.',a+b+c,
    steps.join(' '),terms.toSorted((x,y)=>x-y))
}

export function activities(topic,level) {
  const {id,grade} = topic
  const index = grades.indexOf(grade)
  switch (id) {
    case 'associer': return matching(topic,level)
    case 'ordre': case 'droite': return list(30,i=>placement(id,index,level,i))
    case 'horloge': return clocks(index,level)
    case 'pose': return list(60,i=>column(index,level,i))
    case 'objets': return list(32,i=>{
      const n = [6,11,16][level]+i%5
      const remove = 1+Math.floor(i/5)%(n-1)
      return row('objects',{n,remove},'Il y a '+n+' billes. On retire '+remove+' bille'+(remove>1?'s':'')+
        '. Combien de billes restent dans le sac ?',n-remove,
        'On enlève les billes écartées : '+n+' − '+remove+' = '+(n-remove)+'.')
    })
    case 'trajet': return journeys(grade,level)
    default: throw new RangeError('Activité inconnue')
  }
}

// Seulement les éléments nécessaires à l’affichage. Aucune donnée de correction
// dans cette structure, y compris lors de la reprise d’une évaluation.
function shuffled(values,random) {
  const result = [...values]
  for (let i=result.length-1;i>0;i--) {
    const j = Math.floor(random()*(i+1))
    const value = result[i]
    result[i] = result[j]
    result[j] = value
  }
  return result
}

export function illustrate(q,random) {
  const d = q.data
  if (frenchArrangement(q.notion) || (literacyOrdering(q.notion) && d.items)) return {items:d.items}
  if (frenchMatching(q.notion) && d.terms) return {terms:d.terms,options:d.options}
  if ((spaceTopic(q.notion) || numberTopic(q.notion) || spaceTopic3(q.notion) || dataTopic(q.notion)) && d.figure) return {figure:d.figure}
  switch (q.notion) {
    case 'associer': return {terms:d.terms, options:shuffled(q.answer.split(' ; '),random)}
    case 'ordre': {
      const items = shuffled(d.items,random)
      if (items.every((v,i)=>v===d.items[i])) items.reverse()
      return {items}
    }
    case 'inverse': case 'alphabet': return {items:d.items}
    case 'file': return d.point?{first:d.first,last:d.first+4*d.tick,point:d.point}:undefined
    case 'collections':
      if (d.kind==='count') return {groups:d.groups}
      if (d.kind==='make') return {unit:d.unit}
      break
    case 'colonne': case 'multipose': case 'retrait': return {terms:d.terms ?? [d.a,d.b],op:d.op}
    case 'lirepart':
      if (d.kind==='paint') return {paint:d.d}
      if (d.kind==='length') return {parts:d.d,filled:d.a}
      if (d.kind==='equiv') return {parts:d.small,filled:d.numerator}
      break
    case 'comparerpart': return {bands:[[d.n,d.d],[d.m,d.b]]}
    case 'calculpart': return {bands:[[d.left,d.d],[d.m,d.b]]}
    case 'horloge': return {tick:q.grade==='CP'?60:q.grade==='CE1'?15:1}
    case 'pose': return {terms:d.terms}
    case 'droite': return {first:d.first,last:d.last}
    case 'objets': return {n:d.n}
    case 'fraction': return {parts:d.d,filled:d.num}
    case 'rectangle': return {width:d.width,length:d.length}
    case 'pythagore': return {a:d.a,b:d.b}
  }
}
