import { requiresListening } from '../content/literacy.js'
import { node,button,select } from './elements.js'
import { grades } from '../domain/family.js'
import { subjects,difficulties } from '../content/catalogue.js'
import { maxQuestions } from '../engine/sheet.js'
import { assignment,available,prepareHomework,printable } from '../engine/homework.js'
import { projectArchive } from '../engine/progress.js'
import { sessionView } from '../engine/session.js'
import { storageMessage } from '../storage/database.js'
import { layoutPaper,loadPaperFonts } from '../print/layout.js'
import { preview } from '../print/pages.js'
import { labels,correction } from './interactive.js'
import './homework.css'

const root=document.querySelector('#homework')
const planner=document.querySelector('#planner')
const tasks=document.querySelector('#tasks')
const dateText=date=>date?date.split('-').reverse().join('/'):''
const states={restart:'À faire',todo:'À faire',active:'En cours',paused:'En cours',done:'Terminé'}
const completed=new Intl.DateTimeFormat('fr-FR',{dateStyle:'medium'})
const focus=el=>{el.tabIndex=-1;el.focus();el.scrollIntoView({block:'nearest'})}

function card(task) {
  const {status,plan,completedAt}=task
  const {grade,level,mode,count,notions,date}=plan
  const box=node('article',null,'task-card '+status)
  const topics=available(grade).filter(t=>notions.includes(t.id))
  const heading=node('div',null,'task-heading')
  heading.append(node('strong',labels[mode]),node('span',states[status]))
  const names=[...new Set(topics.map(t=>subjects[t.subject]))].join(' et ')
  box.append(heading,node('p',names+' · '+grade+' · '+difficulties[level]),
    node('b',topics.map(t=>t.label).join(' · ')),
    node('p',count+' question'+(count>1?'s':'')+(date?' · Date proposée le '+dateText(date):'')))
  if (notions.some(requiresListening) && status!=='done') box.append(node('p','Prévoir une voix française locale ou demander à un adulte la fiche et son corrigé séparé.'))
  if (status==='done') box.append(node('p','Terminé le '+completed.format(completedAt),'task-label'))
  return box
}

function editor(child,task,save,cancel) {
  const plan=task?.plan
  const form=node('form',null,'task-editor')
  const title=node('h3',task?'Modifier le devoir':'Nouveau devoir pour '+child.name)
  const fields=node('div',null,'field-grid')
  const grade=select(fields,'Classe','grade')
  for (const g of grades) grade.add(new Option(g,g))
  grade.value=plan?.grade ?? child.grade
  const mode=select(fields,'Mode','mode')
  for (const [id,name] of Object.entries(labels)) mode.add(new Option(name,id))
  mode.value=plan?.mode ?? 'practice'
  const level=select(fields,'Difficulté','level')
  difficulties.forEach((label,i)=>level.add(new Option(label,String(i))))
  level.value=String(plan?.level ?? 0)
  function field(label,name,type,value) {
    const wrapper=node('label',label)
    const input=node('input')
    Object.assign(input,{name,type,value})
    wrapper.append(input)
    fields.append(wrapper)
    return input
  }
  const count=field('Nombre de questions','count','number',plan?.count ?? 5)
  Object.assign(count,{min:1,max:maxQuestions,required:true,inputMode:'numeric'})
  const date=field('Date souhaitée (facultative)','date','date',plan?.date ?? '')
  const choices=node('fieldset')
  const legend=node('legend','Matières et notions')
  const status=node('p',null,'task-label')
  status.setAttribute('role','status')
  function check() {
    const n=choices.querySelectorAll(':checked').length
    status.textContent=n+' notion'+(n>1?'s':'')+' · Prévoir au moins une question par notion.'
  }
  function fill(selected=[]) {
    choices.replaceChildren(legend)
    for (const [id,name] of Object.entries(subjects)) {
      const topics=available(grade.value).filter(t=>t.subject===id)
      if (!topics.length) continue
      const group=node('details')
      const list=node('div',null,'task-topics')
      group.append(node('summary',name),list)
      for (const t of topics) {
        const label=node('label'),input=node('input')
        Object.assign(input,{type:'checkbox',name:'notion',value:t.id,checked:selected.includes(t.id)})
        label.append(input,node('span',t.label+(requiresListening(t.id)?' · écoute locale ou papier':'')))
        list.append(label)
      }
      group.open=Boolean(list.querySelector(':checked')) || (!selected.length && id==='maths')
      choices.append(group)
    }
    check()
  }
  fill(plan?.notions)
  grade.onchange=()=>fill()
  choices.onchange=check
  const submit=node('button','Enregistrer le devoir','action')
  const error=node('p')
  error.setAttribute('role','alert')
  form.append(title,fields,choices,status,error,submit,button('Annuler',cancel,'cancel'))
  form.onsubmit=event=>{
    event.preventDefault()
    const input={grade:grade.value,mode:mode.value,level:Number(level.value),count:count.valueAsNumber,
      notions:new FormData(form).getAll('notion'),date:date.value}
    if (!input.notions.length || input.count<input.notions.length) {
      error.textContent='Choisissez au moins une notion et une question par notion.'
      return
    }
    save(input)
  }
  return form
}

function detail(archive) {
  if (!projectArchive(archive,'session-'+archive.id)) throw new DOMException('Archive incompatible','VersionError')
  const {score,corrections}=sessionView(archive)
  const box=node('section',null,'task-result')
  const mark=score.outOf20===undefined?'':' · '+score.outOf20.toLocaleString('fr-FR')+' / 20'
  box.append(node('h3','Résultat · '+score.earned+' / '+score.maximum+mark))
  corrections.forEach((item,i)=>{
    const question=node('details')
    question.append(node('summary',(i+1)+'. '+item.prompt),correction(item))
    box.append(question)
  })
  return box
}

async function paper(questions,plan,mode) {
  await loadPaperFonts()
  const box=node('div',null,'task-pages')
  const items=questions.map(printable)
  box.layout=()=>{
    const pages=layoutPaper(items,{mode,title:'Mes devoirs · '+labels[plan.mode],
      date:dateText(plan.date),scoring:true})
    box.replaceChildren(...preview(pages))
  }
  box.layout()
  return box
}

function ordered(list) {
  return list.sort((a,b)=>Number(a.status==='done')-Number(b.status==='done') ||
    (b.completedAt ?? b.createdAt)-(a.completedAt ?? a.createdAt))
}

export function initHomework(db,start,notify) {
  window.addEventListener('paperchange',()=>planner.querySelectorAll('.task-pages').forEach(box=>box.layout()))
  let state,signature,version=0,selected,refresh=()=>{}
  function clear() {
    version++
    planner.replaceChildren()
    tasks.replaceChildren()
    refresh=()=>{}
  }

  function load() {
    clear()
    if (!state) return
    const {child,children,parent,protection}=state
    if (!child) {
      if (!parent) tasks.append(node('p','Les devoirs sont réservés aux profils. En mode invité, tu peux t’entraîner librement.','panel'))
      return
    }
    if (parent && !root.open) return
    const token=version
    const here=()=>token===version && location.hash===(parent?'#parents':'#devoirs') && (!parent || root.open)
    const page=parent?planner:tasks
    const target=parent?children.find(c=>c.id===selected) ?? child:child
    const access={activeId:child.id,revision:target.revision,parent,protection}
    const profile=db.forProfile(target.id)
    const call=cmd=>profile.homework(access,cmd)
    if (parent) {
      const picker=select(page,'Profil enfant','child')
      for (const c of children) picker.add(new Option(c.name+' · '+c.grade,c.id))
      picker.value=target.id
      picker.onchange=()=>{selected=picker.value;load()}
    } else {
      page.append(node('p','Tu choisis ton rythme. Les dates sont des repères, tu peux aussi travailler un autre jour.','task-welcome'))
    }
    const actions=node('div'),list=node('div'),status=node('p'),extra=node('div')
    status.setAttribute('role','status')
    page.append(actions,status,list)
    let busy=false,view=0
    function issue(error) {
      if (!here()) return
      status.textContent=error instanceof RangeError?'Vérifiez la date et les notions.':storageMessage(error)
      status.append(button('Actualiser',load,'cancel'))
      focus(status)
    }
    async function save(command,message) {
      if (busy || !here()) return
      busy=true
      try {
        await call(command)
        notify()
        if (!here()) return
        actions.replaceChildren(add)
        status.textContent=message
        focus(status)
        refresh()
      } catch(error) { issue(error) }
      finally { busy=false }
    }
    function edit(task) {
      const form=editor(target,task,input=>{
        try { save(prepareHomework(input,task),'Devoir enregistré pour '+target.name+'.') }
        catch(error) { issue(error) }
      },()=>{actions.replaceChildren(add);add.focus()})
      extra.remove()
      actions.replaceChildren(form)
      focus(form.querySelector('h3'))
    }
    const add=button('Préparer un devoir',()=>edit())
    if (parent) actions.append(add,node('p','La date reste indicative. La fiche papier ne crée aucun résultat.'))
    function parentActions(box,task,exam) {
      const {key,revision,plan}=task
      const available=task.status==='todo'
      if (available) box.append(button('Modifier',()=>edit(task),'cancel'))
      box.append(button('Dupliquer',()=>{
        try { save(prepareHomework({...plan,date:''}),'Copie créée sans date, avec un nouveau tirage.') }
        catch(error) { issue(error) }
      },'cancel'))
      if (available) box.append(button('Supprimer',()=>{
        view++
        const no=button('Annuler',()=>extra.remove(),'cancel')
        extra.replaceChildren(node('p','Supprimer définitivement ce devoir non commencé ?'),no,
          button('Confirmer la suppression',()=>save({action:'remove',key,revision},'Devoir supprimé.'),'danger'))
        box.append(extra)
        no.focus()
      },'danger'))
      if (exam || (!available && task.status!=='done')) return
      async function open(mode) {
        const request=++view
        extra.replaceChildren()
        box.append(extra)
        try {
          const data=await call({action:mode?'paper':'result',key,revision})
          const content=mode?await paper(data,plan,mode):detail(data)
          if (!here() || request!==view || !box.isConnected) return
          const close=button('Fermer',()=>{extra.remove();focus(box)},'cancel')
          extra.replaceChildren(close,content)
          if (mode) close.before(button(mode==='sheet'?'Imprimer la fiche':'Imprimer le corrigé',()=>window.print()))
          focus(extra)
        } catch(error) { if (request===view) issue(error) }
      }
      if (!available) box.append(button('Résultat et corrigé',()=>open()))
      box.append(button('Fiche A4',()=>open('sheet'),'cancel'),button('Corrigé A4',()=>open('answers'),'cancel'))
    }
    let generation=0
    refresh=async()=>{
      const request=++generation
      view++
      extra.remove()
      list.replaceChildren()
      try {
        const data=await call({action:'list'})
        if (!here() || generation!==request) return
        data.tasks=data.tasks.filter(task=>{
          try { assignment(task.plan); return true }
          catch { data.skipped++; return false }
        })
        if (data.skipped) list.append(node('p','Des devoirs incompatibles ont été conservés sans être affichés.'))
        if (!data.tasks.length) list.append(node('p',parent?'Aucun devoir préparé pour ce profil.':
          'Tu n’as pas de devoir pour le moment. Tu peux explorer les activités de ton choix.','task-card'))
        if (data.exam && parent) list.append(node('p','Les corrigés et impressions seront accessibles après l’évaluation.'))
        if (data.busy && !parent && !data.tasks.some(t=>t.status==='active')) list.append(button('Retrouver la séance en cours',()=>{
          location.hash=data.exam?'evaluation':'entrainement'
        },'cancel'))
        let history=false
        for (const task of ordered(data.tasks)) {
          if (!history && task.status==='done') {
            history=true
            list.append(node('h3',parent?'Historique':'Mes devoirs terminés'))
          }
          const box=card(task)
          if (parent) parentActions(box,task,data.exam)
          else if (task.status==='done') box.append(node('p','Bravo pour ton travail !'))
          else if (!data.busy || task.status==='active') {
            box.append(button(task.status==='todo'?'Commencer le devoir':task.status==='restart'?'Recommencer le devoir':'Reprendre le devoir',()=>start(child,task)))
          } else box.append(node('p','Tu pourras commencer après la séance en cours.'))
          list.append(box)
        }
      } catch(error) { issue(error) }
    }
    refresh()
  }
  root.ontoggle=load
  function sync(child,children,unlocked,protection) {
    const parent=location.hash==='#parents' && unlocked && !!child
    const visible=parent || location.hash==='#devoirs'
    const next=visible?JSON.stringify([child?.id,child?.revision,parent,protection,children.map(c=>[c.id,c.revision])]):null
    if (signature===next) return
    signature=next
    root.hidden=!parent
    if (!parent || state?.child?.id!==child?.id) {
      root.open=false
      selected=null
    }
    state=visible?{child,children,parent,protection}:null
    load()
  }
  sync.refresh=()=>refresh()
  return sync
}
