import { literacyWorkshops } from '../content/literacy-workshops.js'
import { node,button } from './elements.js'
import { listen } from './speech.js'

// Dessins originaux pour les fiches à observer. Le texte reste accessible.
function illustration(kind) {
  const canvas=node('canvas',null,'literacy-drawing')
  canvas.width=720
  canvas.height=kind==='scene'?240:350
  canvas.setAttribute('role','img')
  canvas.setAttribute('aria-label',kind==='scene'?
    'Dans le jardin, la cabane est à gauche. À droite se trouvent un arbre et un banc. Un arrosoir est devant le banc et une flaque devant la cabane.':
    'Modèles cursifs minuscules i, u et l, puis enchainements li, lu et lulu. L’adulte montre le point de départ et le sens du geste.')
  const ctx=canvas.getContext('2d')
  ctx.fillStyle='#fff'
  ctx.fillRect(0,0,canvas.width,canvas.height)
  ctx.strokeStyle='#244368'
  ctx.lineWidth=5
  ctx.lineCap='round'
  ctx.lineJoin='round'
  function draw(path,fill) {
    const shape=new Path2D(path)
    if (fill) {
      ctx.fillStyle=fill
      ctx.fill(shape)
    }
    ctx.stroke(shape)
  }
  if (kind==='scene') {
    draw('M25 187 L695 187')
    draw('M100 100 L179 46 L256 100 Z','#e99f65')
    draw('M113 100 H243 V186 H113 Z','#ffe1a7')
    draw('M157 186 V124 H199 V186 Z','#f2be81')
    draw('M260 204 C296 181 370 205 326 218 C298 226 259 219 260 204 Z','#c3e7fa')
    draw('M545 88 V186 H575 V88','#dfb78c')
    draw('M511 116 C468 87 485 37 523 38 C552 1 617 26 611 64 C643 99 607 127 576 120 Z','#b6e0b4')
    draw('M455 125 H527 V141 H455 Z M455 154 H527 V168 H455 Z M461 168 V185 M520 168 V185','#f2ce9f')
    draw('M430 185 H482 V220 H430 Z M430 192 L403 174 L398 185 L430 212 M482 193 C508 184 509 213 482 213','#c9d9ff')
  } else {
    ctx.lineWidth=2
    ctx.strokeStyle='#9aadc3'
    for(const y of [44,101,158,172,229,286]) draw('M33 '+y+' H687')
    ctx.strokeStyle='#244368'
    ctx.lineWidth=5
    const i='M0 155 Q22 141 40 102 Q31 132 29 146 Q27 167 56 143 M41 85 L41 86'
    const u='M0 155 Q22 141 40 102 Q29 132 28 146 Q25 175 60 143 Q68 132 78 102 Q69 133 66 147 Q67 165 94 143'
    const l='M0 155 Q25 134 39 84 Q62 28 74 47 Q87 65 49 104 L29 138 Q19 169 57 143'
    for(const [offset,path] of [[72,i],[215,u],[408,l],[570,l+' Q76 131 90 102 Q81 133 80 146 Q82 167 108 143 M92 85 L92 86']]) {
      ctx.save()
      ctx.translate(offset,0)
      draw(path)
      ctx.restore()
    }
    ctx.save()
    ctx.translate(100,128)
    draw(l+' Q76 131 90 102 Q79 130 78 147 Q76 174 106 145 Q117 133 127 102 Q110 142 116 152 Q123 165 145 143')
    ctx.translate(258,0)
    // La sortie de chaque lettre rejoint le geste de la suivante.
    draw(l+' Q76 131 90 102 Q79 130 78 147 Q76 174 106 145 Q117 133 127 102 Q110 142 116 152 Q123 165 145 143 Q161 134 175 84 Q198 28 210 47 Q223 65 185 104 L165 138 Q155 169 193 143 Q212 131 226 102 Q215 130 214 147 Q212 174 242 145 Q253 133 263 102 Q246 142 252 152 Q259 165 281 143')
    ctx.restore()
    ctx.fillStyle='#244368'
    ctx.font='22px sans-serif'
    ctx.fillText('lu',177,326)
    ctx.fillText('lulu',478,326)
    for(const [x,label] of [[107,'i'],[270,'u'],[450,'l'],[630,'li']]) ctx.fillText(label,x,29)
  }
  return canvas
}

function writingLines(count) {
  const room=node('div',null,'literacy-writing-lines')
  room.setAttribute('aria-hidden','true')
  for(let i=0;i<count;i++) room.append(node('div'))
  return room
}

function reviewList(review) {
  const list=node('ul',null,'literacy-checklist')
  list.append(...review.map(criterion=>node('li',criterion)))
  return list
}

function separateReaderSheet(article,task) {
  if(task.supportIds?.length>=2) article.classList.add('multiple-passages')
  article.append(...task.studentGuide.map(line=>node('p',line)),writingLines(task.lines))
  const adult=node('div',null,'literacy-model')
  adult.append(node('h4','Texte à lire et repères pour l’adulte'),
    ...task.model.map(line=>node('p',line)),reviewList(task.review),
    node('p','Observation et retour de l’adulte, sans note automatique.'))
  const details=node('details',null,'literacy-adult-screen')
  details.append(node('summary','Ouvrir la feuille réservée à l’adulte'),adult)
  const print=adult.cloneNode(true)
  print.classList.add('literacy-adult-print')
  article.append(details,print)
  return article
}

export function workshopArticle(grade,task) {
  const article=node('article',null,'lesson-card panel literacy-card')
  const title=node('h3',task.title)
  title.tabIndex=-1
  const cue=node('p',task.cue)
  article.append(node('p',grade+' · '+task.domain+' · Avec un adulte','context'),title,cue)
  if (task.splitSupport) return separateReaderSheet(article,task)
  if (task.art) article.append(illustration(task.art))
  const model=node(task.privateModel?'details':'div',null,'literacy-model')
  model.append(node(task.privateModel?'summary':'h4',task.privateModel?'Message à lire par l’adulte':'Support de l’activité'))
  const lines=task.model.map(line=>node('p',line))
  model.append(...lines)
  article.append(model)
  if (task.lines) article.append(writingLines(task.lines))
  article.append(node('h4','Repères pour la relecture'),reviewList(task.review),
    node('p','Observation et retour de l’adulte, sans note automatique.'))
  if (!task.physical) {
    cue.before(listen('Écouter la consigne',()=>[title,cue]))
    if (!task.privateModel) model.append(listen('Écouter le support',()=>lines))
  }
  return article
}

export function workshopMenu(parent,grade,show,tasks=literacyWorkshops(grade)) {
  if (!tasks.length) return
  const group=node('section',null,'chapter literacy-workshops')
  group.append(node('h3','Ateliers avec un adulte'))
  for(const task of tasks) {
    const link=button(task.title,()=>show(task,link),'lesson-link')
    group.append(link)
  }
  parent.append(group)
}
