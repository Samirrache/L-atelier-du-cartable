import { grades } from '../domain/family.js'
import { catalogue,chapters,subjects } from '../content/catalogue.js'
import { interactiveCatalogue } from '../content/activities.js'
import { library } from '../content/lessons.js'
import { requiresListening } from '../content/literacy.js'
import { button,node,select } from './elements.js'
import './parcours.css'

export function parcours(learn,exercise,sheet) {
  const page=document.getElementById('parcours')
  const body=page.querySelector('.path-content')
  let context
  return child=>{
    if (page.hidden) {
      context=null
      return
    }
    const exploring=location.hash==='#explorer'
    const currentGrade=child?.grade ?? 'CP'
    const key=location.hash+'/'+currentGrade
    if (key===context) return
    context=key
    const filters=node('div',null,'field-grid')
    const level=exploring?select(filters,'Classe','path-grade'):null
    if (level) {
      for(const grade of grades) level.add(new Option(grade,grade))
      level.value=currentGrade
    } else filters.append(node('p','Classe · '+currentGrade))
    const subject=select(filters,'Matière','path-subject')
    for(const id of ['maths','francais']) subject.add(new Option(subjects[id],id))
    const list=node('div',null,'path-chapters')
    body.replaceChildren(filters,list)
    function render() {
      const grade=level?.value ?? currentGrade
      const topics=interactiveCatalogue(grade).filter(t=>t.status==='disponible' && t.subject===subject.value)
      const lessons=new Set(library(grade).map(t=>t.id))
      const paper=new Set(catalogue(grade).filter(t=>t.status==='disponible').map(t=>t.id))
      list.replaceChildren()
      for(const [chapter,name] of Object.entries(chapters)) {
        const group=topics.filter(t=>t.chapter===chapter)
        if(!group.length) continue
        const panel=node('details',null,'panel')
        const unit=group.length===1?'activité':'activités'
        panel.append(node('summary',name+' · '+group.length+' '+unit))
        for(const topic of group) {
          const row=node('section',null,'path-topic')
          const actions=node('div',null,'path-actions')
          row.append(node('h3',topic.label))
          if (requiresListening(topic.id)) row.append(node('p','Voix française locale ou fiche avec un adulte.'))
          if (lessons.has(topic.id)) actions.append(button('Leçon',()=>learn(topic),'cancel'))
          actions.append(button('M’entraîner',()=>exercise(topic,'practice'),'cancel'),
            button('M’évaluer',()=>exercise(topic,'assessment'),'cancel'))
          if (paper.has(topic.id)) actions.append(button('Fiche A4',()=>sheet(topic),'cancel'))
          row.append(actions)
          panel.append(row)
        }
        list.append(panel)
      }
    }
    subject.onchange=render
    if(level) level.onchange=render
    render()
  }
}
