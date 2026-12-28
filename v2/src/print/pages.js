import { readingTopic } from '../content/reading-cycle.js'
import { languageTopic } from '../content/language-cycle.js'
import { literacyTopic } from '../content/literacy.js'
import { frenchStudy } from '../content/french-cycle.js'
import { paperPrompt } from '../content/choices.js'
import { drawing } from '../engine/figures.js'
import { subjects } from '../content/catalogue.js'

export const width = 595.28
export const height = 841.89

function wrap(value, limit, measure, french=false) {
  const lines = []
  let line = ''
  const text=french?value.replace(/ +([:;!?»])/g,'\u00a0$1').replace(/« +/g,'«\u00a0'):value
  for (const word of text.trim().split(french?/ +/:/\s+/)) {
    const next = line ? line+' '+word : word
    if (measure(next) <= limit) {
      line = next
      continue
    }
    if (line) lines.push(line)
    line = ''
    for (const char of word) {
      if (measure(line+char) > limit) {
        lines.push(line)
        line = ''
      }
      line += char
    }
  }
  if (line) lines.push(line)
  return lines
}

// Le SVG, l’impression et le PDF partagent les mêmes coordonnées en points.
export function paginate(questions, options, measure) {
  const {title, name, date, mode, scoring, mono, roomy, dyslexic} = options
  const {grade, difficulty} = questions[0]
  const young = ['CP','CE1','CE2'].includes(grade)
  const pages = []
  const subject = new Set(questions.map(q => q.subject)).size === 1 ? subjects[questions[0].subject] : 'Plusieurs matières'
  const ink = mono ? '#000000' : '#24364b'
  const rule = mono ? '#666666' : '#96a7bf'
  const kinds = mode === 'both' ? ['sheet','answers'] : [mode]

  for (const kind of kinds) {
    const answers = kind === 'answers'
    const label = answers ? 'Corrigé' : 'Fiche'
    const accent = mono ? ink : answers ? '#146354' : '#1e40af'
    const size = (answers ? 12 : young ? 15 : 13)+(roomy ? 3 : 0)
    const leading = roomy || dyslexic ? Math.ceil(size*1.85) : size+5
    const left = Math.max(74,48+Math.ceil(measure(questions.length+'.',size,true)))
    const limit = (scoring?503:544)-left
    let page, y
    const lines = (value, limit, fontSize, bold, french) =>
      wrap(value,limit,str=>measure(str,fontSize,bold),french)
    function text(value,x,y,size,bold=false,color=ink) {
      page.items.push({value,x,y,size,bold,color})
    }
    function line(y,color=rule,x=40) {
      page.items.push({x,y,color})
    }
    function start() {
      page = {label,items:[],dyslexic}
      pages.push(page)
      y = 24
      for (const part of lines([label,grade,subject,difficulty].join(' / '),scoring?396:500,12,true)) {
        text(part,40,y+=22,12,true,accent)
      }
      if (scoring) text('/ '+questions.length+' pts',455,46,12,true)
      y += 6
      for (const part of lines(title,508,21,true)) text(part,40,y+=(dyslexic?38:26),21,true)
      if (name || date) {
        for (const part of lines([name,date].filter(Boolean).join('     ·     '),508,12,false)) {
          text(part,40,y+=(dyslexic?24:18),12)
        }
      }
      line(y+=14,accent)
      y+=10
    }
    start()
    const top=y
    questions.forEach((question,i) => {
      const french=frenchStudy(question.notion) || Boolean(literacyTopic(question.notion) || languageTopic(question.notion) || readingTopic(question.notion))
      const prompts = lines(question.notion==='audio'?'Un adulte lit le message du corrigé sans le montrer. '+question.prompt:paperPrompt(question),limit,size,true,french)
      const reading = question.data?.reading
      const support = reading ? [
        ...lines(reading.title,limit,size,true,french).map(value=>[value,true]),
        ...reading.lines.flatMap(part=>part?lines(part,limit,size,false,french).map(value=>[value,false]):[['',false]]),
      ] : []
      const details = answers ? lines(question.answer+' — '+question.explanation,544-left,size,false,french) : []
      const steps = ['problem','ordering','column','fraction','visual','matching','correction'].includes(question.type) ||
        ['equation','pythagore','division','proportion','remise','monnaie','somme','developper'].includes(question.notion)
      const space = answers ? 0 : (young ? 32 : 24)*(steps ? 2 : 1)*(roomy ? 1.6 : 1)
      const figure=question.data?.figure
      const picture=figure?144:0
      const block = picture+leading*(prompts.length+support.length+details.length)+space+20
      if (y+block > 775 && y>top) start()
      // Pour une consigne exceptionnellement longue, couper uniquement entre
      // deux lignes, en gardant la zone de réponse avec la dernière ligne.
      function row(part,bold,color,last) {
        if (y+leading+(last?space+picture:0)>769) start()
        text(part,left,y+=leading,size,bold,color)
      }
      text(String(i+1)+'.',40,y+leading,size,true,accent)
      if (scoring) text('1 pt',514,y+leading,10)
      prompts.forEach((part,j)=>row(part,true,ink,!support.length && j===prompts.length-1))
      support.forEach(([part,bold],j)=>{
        if(part) row(part,bold,ink,j===support.length-1)
        else y+=leading/2
      })
      if (figure) {
        const ox=left+Math.max(0,(limit-300)/2),oy=y+7
        for (const part of drawing(figure).items) {
          const pos=part.value?{}:{x2:part.x2+ox,y2:part.y2+oy}
          page.items.push({...part,x:part.x+ox,y:part.y+oy,...pos,color:ink})
        }
        y+=picture
      }
      details.forEach(part=>row(part,false,accent,false))
      if (space) {
        if (steps) line(y+space/2,rule,left)
        line(y+=space,rule,left)
      }
      y+=20
    })
  }
  pages.forEach(({items,label},i) => {
    items.push({x:40,y:784,color:rule},
      {x:40,y:803,size:10,value:label,color:ink},
      {x:268,y:803,size:10,value:'Lumélan',bold:true,color:mono?ink:'#03355D'},
      {x:414,y:803,size:10,value:`Page ${i+1} / ${pages.length}`,color:ink})
  })
  return pages
}

export function preview(pages) {
  const ns = 'http://www.w3.org/2000/svg'
  return pages.map(({items,label,dyslexic},i) => {
    const svg = document.createElementNS(ns,'svg')
    if (dyslexic) svg.classList.add('dyslexic')
    svg.setAttribute('viewBox',`0 0 ${width} ${height}`)
    svg.setAttribute('role','group')
    svg.setAttribute('aria-label',label+' · Page '+(i+1))
    for (const {x,y,value,size,bold,color,x2=555,y2=y,weight=0.75} of items) {
      const el = document.createElementNS(ns,value ? 'text' : 'line')
      const attributes = value ? {x,y,fill:color,'font-size':size,'font-weight':bold ? 800 : 400} :
        {x1:x,x2,y1:y,y2,stroke:color,'stroke-width':weight}
      for (const [key,val] of Object.entries(attributes)) el.setAttribute(key,val)
      if (value) el.textContent = value
      svg.append(el)
    }
    return svg
  })
}
