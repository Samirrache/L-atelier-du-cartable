import { subjects } from '../content/catalogue.js'

export const width = 595.28
export const height = 841.89

function wrap(value, limit, measure) {
  const lines = []
  let line = ''
  for (const word of value.trim().split(/\s+/)) {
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
  const {title, name, date, mode, scoring, mono} = options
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
    const size = answers ? 12 : young ? 15 : 13
    const leading = size+5
    let page, y
    const lines = (value, limit, fontSize, bold) =>
      wrap(value,limit,str=>measure(str,fontSize,bold))
    function text(value,x,y,size,bold=false,color=ink) {
      page.items.push({value,x,y,size,bold,color})
    }
    function line(y,color=rule,x=40) {
      page.items.push({x,y,color})
    }
    function start() {
      page = {label,items:[]}
      pages.push(page)
      text([label,grade,subject,difficulty].join('   /   '),40,46,12,true,accent)
      if (scoring) text('/ '+questions.length+' pts',488,46,12,true)
      y = 52
      for (const part of lines(title,508,21,true)) text(part,40,y+=26,21,true)
      if (name || date) {
        for (const part of lines([name,date].filter(Boolean).join('     ·     '),508,12,false)) {
          text(part,40,y+=18,12)
        }
      }
      line(y+=14,accent)
      y+=10
    }
    start()
    questions.forEach((question,i) => {
      const prompts = lines(question.prompt,435,size,true)
      const details = answers ? lines(question.answer+' — '+question.explanation,474,size,false) : []
      const steps = ['problem','ordering'].includes(question.type) ||
        ['equation','pythagore','division','proportion','remise','monnaie','somme','developper'].includes(question.notion)
      const space = answers ? 0 : (young ? 32 : 24)*(steps ? 2 : 1)
      const block = leading*(prompts.length+details.length)+space+20
      if (y+block > 775) start()
      text(String(i+1)+'.',40,y+leading,size,true,accent)
      if (scoring) text('1 pt',530,y+leading,10)
      for (const part of prompts) text(part,74,y+=leading,size,true)
      for (const part of details) text(part,74,y+=leading,size,false,accent)
      if (space) {
        if (steps) line(y+space/2,rule,74)
        line(y+=space,rule,74)
      }
      y+=20
    })
  }
  pages.forEach(({items,label},i) => {
    items.push({x:40,y:784,color:rule},
      {x:40,y:803,size:10,value:label,color:ink},
      {x:475,y:803,size:10,value:`Page ${i+1} / ${pages.length}`,color:ink})
  })
  return pages
}

export function preview(pages) {
  const ns = 'http://www.w3.org/2000/svg'
  return pages.map(({items,label},i) => {
    const svg = document.createElementNS(ns,'svg')
    svg.setAttribute('viewBox',`0 0 ${width} ${height}`)
    svg.setAttribute('role','group')
    svg.setAttribute('aria-label',label+' · Page '+(i+1))
    for (const {x,y,value,size,bold,color} of items) {
      const el = document.createElementNS(ns,value ? 'text' : 'line')
      const attributes = value ? {x,y,fill:color,'font-size':size,'font-weight':bold ? 800 : 400} :
        {x1:x,x2:555,y1:y,y2:y,stroke:color,'stroke-width':0.75}
      for (const [key,val] of Object.entries(attributes)) el.setAttribute(key,val)
      if (value) el.textContent = value
      svg.append(el)
    }
    return svg
  })
}
