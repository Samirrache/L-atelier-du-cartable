import { spaceWorkshops4 } from '../content/space-workshops4.js'
import { numberWorkshops3,numberWorkshops4 } from '../content/number-workshops.js'
import { readingWorkshops4 } from '../content/reading-workshops4.js'
import { readingWorkshops } from '../content/reading-workshops.js'
import { languageWorkshops4 } from '../content/language-workshops4.js'
import { languageWorkshops } from '../content/language-workshops.js'
import { literacyWorkshops } from '../content/literacy-workshops.js'
import { workshopArticle,workshopMenu } from './literacy-workshops.js'
import { spaceWorkshops3 } from '../content/space-workshops.js'
import { dataWorkshops4 } from '../content/data-workshops4.js'
import { dataWorkshops } from '../content/data-workshops.js'
import { listen } from './speech.js'
import { node,button,select } from './elements.js'
import { fraction,geometry,clockPicture } from './diagrams.js'
import { lessonFor,library } from '../content/lessons.js'
import { chapters,subjects } from '../content/catalogue.js'
import { documents } from '../content/references.js'
import { grades } from '../domain/family.js'
import './lessons.css'

const byGrade=new Map()

function illustration(data) {
  if (data.parts) return fraction(data)
  if (data.a || data.width) return geometry(data)
  if (data.hour) return clockPicture(data)
  const strip=node('div',null,'lesson-strip')
  if (data.angle) {
    const shape=node('div',null,'angle')
    shape.setAttribute('role','img')
    shape.setAttribute('aria-label','Triangle rectangle avec un angle de 45 degrés et un angle à trouver')
    shape.append(node('span','45°'),node('span','90°'),node('span','?'))
    strip.append(shape)
  } else if (data.dots) {
    data.dots.forEach((n,i)=>{
      const type=i===1 && (data.removed?'barrés':data.empty?'vides':'')
      const group=node('span',null,'beads '+(type || ''))
      group.setAttribute('role','img')
      group.setAttribute('aria-label',n+' ronds '+(type || 'pleins'))
      for(let k=0;k<n;k++) group.append(node('i'))
      strip.append(group)
    })
  } else if (data.column) {
    const column=node('div',null,'column-sum')
    data.column.forEach((value,i)=>column.append(node('div',(i===0?'':i===data.column.length-1?'= ':'+ ')+value)))
    strip.append(column)
  } else {
    if (data.line) strip.classList.add('graduations')
    for (const label of data.line ?? data) strip.append(node('span',label))
  }
  return strip
}

// Manipulation facultative limitée au modèle de la leçon, sans note.
function counters(total) {
  const panel=node('div',null,'lesson-counters')
  const beads=node('div')
  const status=node('p')
  status.setAttribute('role','status')
  let count=total
  const down=button('Faire descendre',()=>draw(count-1),'cancel')
  const up=button('Faire monter',()=>draw(count+1),'cancel')
  function draw(n) {
    count=n
    down.disabled=n===0
    up.disabled=n===30
    status.textContent=n+(n>1?' enfants dans le bus':' enfant dans le bus')
    beads.replaceChildren(illustration({dots:[n]}))
    beads.setAttribute('aria-hidden','true')
  }
  draw(total)
  panel.append(status,beads,down,up,button('Recommencer',()=>draw(total),'cancel'))
  return panel
}

function article(topic) {
  const {rule,example,diagram,steps,caution,summary,version}=lessonFor(topic)
  const card=node('article',null,'lesson-card panel')
  const title=node('h3',topic.label)
  title.tabIndex=-1
  const model=node('div',null,'model')
  model.append(node('h4','Un exemple'),node('p',example),illustration(diagram))
  if (topic.id==='trajet' && topic.grade==='CP') model.append(counters(Number(diagram[0])))
  const method=node('ol')
  for(const step of steps) method.append(node('li',step))
  const memo=node('div',null,'memo')
  memo.append(node('h4','À retenir'),node('p',summary))
  const source=node('details',null,'lesson-source')
  source.append(node('summary','Repères pour les adultes'),
    node('p',documents[topic.document]+' · p. '+topic.pages.join(', ')+' · '+topic.year),
    node('p',(['4e','3e'].includes(topic.grade)&&!topic.numberIds4 && !topic.measureIds4 && !topic.dataIds4 && !topic.languageIds4 && !topic.readingIds4?'Repère de cycle ou révision. Attribution annuelle à confirmer. ':'')+
      'Leçon v'+version+' · '+topic.review+'.'))
  card.append(node('p',topic.grade+' · '+subjects[topic.subject]+' · '+chapters[topic.chapter],'context'),
    title,node('p',rule),model,method,node('h4','Le piège à éviter'),node('p',caution),memo,source)
  const exampleParts=()=>[model.querySelector('p'),
    ...model.querySelectorAll('.lesson-strip > span:not(.beads), .column-sum > div'),...method.children]
  const memoParts=()=>[memo.querySelector('h4'),memo.querySelector('p')]
  const ruleText=title.nextElementSibling
  const warning=method.nextElementSibling
  title.after(listen('Écouter la leçon',()=>[title,ruleText,model.querySelector('h4'),
    ...exampleParts(),warning,warning.nextElementSibling,...memoParts()]))
  model.querySelector('h4').after(listen('Écouter l’exemple',exampleParts))
  memo.append(listen('Écouter le résumé',memoParts))
  return card
}

// Un indice accompagne la lecture avant validation. La trace habituelle des
// aides suffit, sans créer un second historique ni compter une réponse.
export function reading(box,grade,notion,assist) {
  if (!grades.includes(grade)) return
  if (!byGrade.has(grade)) byGrade.set(grade,new Map(library(grade).map(topic=>[topic.id,topic])))
  const topic=byGrade.get(grade).get(notion)
  if (!topic) return
  const slot=node('div',null,'lesson-inline')
  const label=assist?'Lire la leçon avec un indice':'Revoir la leçon'
  const open=button(label,()=>{
    if (slot.childElementCount) {
      slot.replaceChildren()
      open.textContent=label
      open.setAttribute('aria-expanded','false')
      return
    }
    assist?.()
    slot.append(article(topic),button('Retour à l’exercice',()=>{
      open.click()
      open.focus()
    },'cancel'))
    open.textContent='Fermer la leçon'
    open.setAttribute('aria-expanded','true')
    slot.querySelector('h3').focus()
  },'cancel')
  open.setAttribute('aria-expanded','false')
  box.append(open,slot)
}

function browse(root,initial,practice,selected) {
  const filters=node('div',null,'field-grid')
  const grade=select(filters,'Classe','grade')
  for (const key of grades) grade.add(new Option(key,key))
  grade.value=initial
  const subject=select(filters,'Matière','subject')
  for (const key of ['maths','francais']) subject.add(new Option(subjects[key],key))
  const menu=node('div',null,'lesson-menu')
  const list=node('div')
  const paths=node('p',null,'path-links')
  for(const [hash,name] of [['annee','Mon année scolaire'],['explorer','J’explore librement']]) {
    const link=node('a',name,'cancel')
    link.href='#'+hash
    paths.append(link)
  }
  menu.append(paths)
  menu.append(node('p','Choisis une notion. Tu peux aussi explorer une autre classe.'),filters,list)
  const detail=node('div')
  function show(topic,link) {
    menu.hidden=true
    const back=button('Toutes mes leçons',()=>{
      detail.replaceChildren()
      menu.hidden=false
      link.focus()
    },'cancel')
    detail.replaceChildren(back,article(topic),
      button('Faire des exercices',()=>practice(topic)),button('Imprimer en A4',()=>window.print(),'cancel'))
    detail.querySelector('h3').focus({preventScroll:true})
    root.closest('main').scrollTop=0
    window.scrollTo(0,0)
  }
  function showWorkshop(task,link) {
    menu.hidden=true
    const card=workshopArticle(grade.value,task)
    const back=button('Toutes mes leçons',()=>{
      detail.replaceChildren()
      menu.hidden=false
      link.focus()
    },'cancel')
    detail.replaceChildren(back,card,button('Imprimer en A4',()=>window.print(),'cancel'))
    card.querySelector('h3').focus({preventScroll:true})
    window.scrollTo(0,0)
  }
  function render() {
    list.replaceChildren()
    const available=library(grade.value).filter(t=>t.subject===subject.value)
    if (subject.value==='francais') workshopMenu(list,grade.value,showWorkshop,[...literacyWorkshops(grade.value),...languageWorkshops(grade.value),...languageWorkshops4(grade.value),...readingWorkshops(grade.value),...readingWorkshops4(grade.value)])
    if (subject.value==='maths') workshopMenu(list,grade.value,showWorkshop,[...spaceWorkshops3(grade.value),...spaceWorkshops4(grade.value),...dataWorkshops(grade.value),...dataWorkshops4(grade.value),...numberWorkshops3(grade.value),...numberWorkshops4(grade.value)])
    for (const [key,label] of Object.entries(chapters)) {
      const topics=available.filter(t=>t.chapter===key)
      if (!topics.length) continue
      const group=node('section',null,'chapter')
      group.append(node('h3',label))
      for (const topic of topics) {
        const link=button(topic.label,()=>show(topic,link),'lesson-link')
        group.append(link)
        if (selected?.id===topic.id) {
          selected=null
          show(topic,link)
        }
      }
      list.append(group)
    }
  }
  grade.onchange=subject.onchange=render
  if (selected) subject.value=selected.subject
  root.replaceChildren(menu,detail)
  render()
}

export function initLibrary(practice) {
  const root=document.querySelector('#library')
  let token=0,active,request
  async function sync(profile,client,refresh=false) {
    if (root.parentElement.hidden) {
      token++
      active=null
      root.replaceChildren()
      return
    }
    const same=active?.client===client && active.grade===profile?.grade
    if (same && !refresh) return
    active={client,grade:profile?.grade}
    const selection=request
    request=null
    const current=++token
    if (!same) root.replaceChildren()
    try {
      const view=await client.resume()
      if (token!==current) return
      if (view?.status==='question' || view?.status==='feedback') {
        const link=node('a','Retrouver ma séance','action')
        link.href=view.mode==='assessment'?'#evaluation':view.review?'#revisions':'#entrainement'
        root.replaceChildren(node('p',view.mode==='assessment'?
          'Les leçons seront disponibles après ton évaluation.':
          'Une séance est en cours. Reprends-la pour continuer.'),link)
      } else if (selection || !root.querySelector('.lesson-menu')) browse(root,selection?.grade ?? profile?.grade ?? 'CP',practice,selection)
    } catch {
      if (token===current) root.replaceChildren(node('p','Impossible de vérifier ta séance.'),
        button('Réessayer',()=>sync(profile,client,true)))
    }
  }
  sync.open=topic=>{
    request=topic
    location.hash='lecons'
  }
  return sync
}
