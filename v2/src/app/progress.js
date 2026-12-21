import { node,button } from './elements.js'
import { grades } from '../domain/family.js'
import { subjects,difficulties } from '../content/catalogue.js'
import { interactiveCatalogue } from '../content/activities.js'
import { skillOf,skillLabel } from '../content/skills.js'
import { progress,proposal } from '../engine/progress.js'
import { readProgress,readCorrections } from '../storage/progress.js'
import { storageMessage } from '../storage/database.js'
import { labels,correction } from './interactive.js'
import './progress.css'

const page=document.querySelector('#progress')
const states={insufficient:'Encore peu de repères',learning:'En cours d’acquisition',
  consolidated:'Acquis probable',support:'À travailler ensemble'}
const topics=new Map()
function available(grade) {
  if (!topics.has(grade)) topics.set(grade,interactiveCatalogue(grade).filter(t=>t.status==='disponible'))
  return topics.get(grade)
}
function title(g) {
  return available(g.grade).find(t=>t.id===g.notion)?.label ?? g.notion
}
const ratio=s=>s.count?s.correct+' / '+s.count:'aucun essai'
const plural=(n,name)=>n+' '+name+(n>1?'s':'')
const panel=(name,style='')=>{
  const box=node('section',null,'panel '+style)
  box.append(node('h3',name))
  return box
}
function summary(data) {
  const {stats,byMode,groups}=data
  const box=panel('Mes petites victoires','victories')
  const count=data.history.filter(s=>!s.previous).length
  const total=node('div',null,'totals')
  for (const [number,text] of [[count,count===1?'séance':'séances'],[stats.count,stats.count===1?'exercice':'exercices'],
    [stats.correct,stats.correct>1?'réussites':'réussite']]) {
    const tile=node('div')
    tile.append(node('strong',String(number)),node('span',text))
    total.append(tile)
  }
  box.append(total)
  for (const [mode,s] of Object.entries(byMode)) {
    if (!s.count) continue
    const line=node('div',null,'mode-line')
    const bar=node('meter')
    bar.max=s.count
    bar.value=s.correct
    bar.setAttribute('aria-label',labels[mode]+' · réussites')
    line.append(node('span',labels[mode]),bar,node('b',ratio(s)))
    box.append(line)
  }
  const solo={correct:stats.correct-stats.assistedCorrect,count:stats.count-stats.assisted}
  const helped={correct:stats.assistedCorrect,count:stats.assisted}
  box.append(node('p','Sans indice ni étape renseignée · '+ratio(solo)+' · Avec aide · '+ratio(helped),'aid-count'))
  const win=groups.find(g=>g.correct)
  box.append(node('p',win?'Tu as réussi '+plural(win.correct,'exercice')+' sur « '+title(win)+' ». Continue à ton rythme !':
    'Tu as pris le temps d’essayer. Une explication peut t’aider à faire le prochain pas.','victory'))
  return box
}

function timeline(group) {
  const bySession=new Map()
  for (const a of group.answers) {
    if (!a.sequence) continue
    if (!bySession.has(a.id)) {
      if (bySession.size===5) break
      bySession.set(a.id,{date:a.completedAt,mode:a.mode,count:0,correct:0,helped:0})
    }
    const s=bySession.get(a.id)
    s.count++
    if (a.correct) s.correct++
    if (a.hints || a.guided) s.helped++
  }
  if (!bySession.size) return node('p','Pas encore de séance datée pour cette notion.')
  const box=node('details',null,'timeline')
  const list=node('ol')
  for (const s of bySession.values()) {
    const item=node('li')
    item.append(node('span',when.format(s.date)+' · '+labels[s.mode]),
      node('b',ratio(s)+' réussis · '+s.helped+' avec aide'))
    list.append(item)
  }
  box.append(node('summary','Mes dernières séances'),list)
  return box
}

function observation(group,preview) {
  const {recent,earlier,delta}=group
  const block=node('article',null,'observation')
  block.append(node('h5',title(group)+' · '+difficulties[group.level]),node('p',
    'Réussites · '+ratio(group)+' dont '+group.assistedCorrect+' avec aide.'))
  if (group.historical) {
    block.append(node('p','Ancien niveau · Tu peux retrouver ces essais dans ton historique.'))
  } else if (preview) {
    block.append(node('span',states[recent.state],'estimate '+recent.state))
    if (group.since) block.append(node('p','Repères depuis ton dernier changement de difficulté.'))
    block.append(node('p',recent.count?'Sans aide enregistrée · '+ratio(recent)+' sur '+plural(recent.sessions,'séance')+
      ' avec des exercices distincts.':'Aucun exercice récent sans aide enregistrée dans cette sélection.'))
    if (!recent.sufficient) block.append(node('p',recent.count<proposal.sample?
      'Il y a encore moins de cinq exercices différents retenus. Prends ton temps.':
      'Il faut plusieurs séances pour comparer tes essais.'))
    else if (recent.correct<recent.count) block.append(node('p','Sur ces essais, '+plural(recent.count-recent.correct,'réponse')+
      (recent.count-recent.correct===1?' est à revoir.':' sont à revoir.')+' Les corrigés peuvent t’aider à retrouver la méthode.'))
    if (delta!==null) {
      const text=delta>0?'Tu avances !':delta===0?'Tes résultats sont stables.':'Tes résultats varient. Prends le temps de revoir un exemple.'
      block.append(node('p',text+' Avant · '+ratio(earlier)+'  →  Maintenant · '+ratio(recent),'change'))
    } else if (recent.sufficient) block.append(node('p','Pas encore assez de séances comparables pour décrire une évolution.'))
  }
  block.append(timeline(group))
  return block
}

function notebook(data,preview) {
  const box=panel('Mes compétences')
  for (const skill of data.skills) {
    const sub=node('section',null,'skill')
    sub.append(node('span',skill.grade+' · '+subjects[skill.subject],'context'),
      node('h4',skillLabel(skill.skill)),node('p','Ensemble des exercices · '+ratio(skill)+' réussis'))
    for (const group of data.groups) {
      if (group.grade===skill.grade && group.skill===skill.skill && group.subject===skill.subject) {
        sub.append(observation(group,preview))
      }
    }
    box.append(sub)
  }
  const target=data.groups.find(g=>!g.historical && g.recent.sufficient && g.recent.correct<g.recent.count) ?? data.groups[0]
  box.append(node('h4','Mon prochain petit pas'),node('p','« '+title(target)+' » · '+
    (target.recent.sufficient && target.recent.correct<target.recent.count?'Relis un corrigé puis explique une étape avec tes mots.':
    'Essaie d’expliquer comment tu as trouvé ta réponse.')))
  return box
}

const when=new Intl.DateTimeFormat('fr-FR',{dateStyle:'long',timeStyle:'short'})
function journal(history,profile) {
  const box=panel('Mon historique','journal')
  if (!history.length) box.append(node('p','Aucune séance pour cette sélection.'))
  const list=node('div')
  const more=button('Voir les séances suivantes',()=>load(true),'cancel')
  let offset=0
  function load(moveFocus) {
    const chunk=history.slice(offset,offset+6)
    let first
    for (const item of chunk) {
      const entry=node('details')
      const heading=node('summary')
      first ??= heading
      const stamp=item.completedAt===undefined?'Date inconnue':when.format(item.completedAt)
      heading.append(node('span',labels[item.mode]+' · '+item.grade+' · '+difficulties[item.level]),
        node('span',stamp+(item.previous?' · Avant le nouveau départ':''),'stamp'))
      const score=item.score
      const note=item.mode==='assessment'?' · Note · '+score.outOf20.toLocaleString('fr-FR')+' / 20':''
      const result=node('p','Séance entière · '+score.earned+' / '+score.maximum+' points'+note)
      const content=node('div')
      entry.append(heading,result)
      if (item.matched!==item.count) entry.append(node('p',plural(item.matched,'exercice')+' dans la sélection. Le corrigé reprend toute la séance.'))
      entry.append(content)
      entry.ontoggle=async()=>{
        if (!entry.open || content.childElementCount) return
        content.append(node('p','Ouverture du corrigé…'))
        try {
          const view=await readCorrections(profile,item.id)
          if (!entry.isConnected) return
          content.replaceChildren()
          view.corrections.forEach((q,i)=>{
            const question=node('details')
            question.append(node('summary',(i+1)+'. '+q.prompt),correction(q))
            content.append(question)
          })
        } catch(error) {
          content.textContent=storageMessage(error)
        }
      }
      list.append(entry)
    }
    offset+=chunk.length
    more.hidden=offset===history.length
    if (moveFocus) first?.focus()
  }
  box.append(list,more)
  load(false)
  return box
}

function select(box,label,key) {
  const field=node('label',label)
  const choice=node('select')
  choice.name=key
  field.append(choice)
  box.append(field)
  return choice
}

function options(select,items,all='Toutes') {
  const previous=select.value
  select.replaceChildren(new Option(all,''))
  for (const [id,label] of items) select.add(new Option(label,id))
  if ([...select.options].some(o=>o.value===previous)) select.value=previous
}

function dashboard(child,profile,source,requestIdeas) {
  const filters=node('div',null,'filters')
  const grade=select(filters,'Classe','grade')
  const subject=select(filters,'Matière','subject')
  options(grade,grades.map(g=>[g,g]))
  grade.value=child.grade
  options(subject,Object.entries(subjects))
  const refine=node('details',null,'refine')
  refine.append(node('summary','Préciser ma sélection'))
  const more=node('div',null,'filters')
  const skill=select(more,'Compétence','skill')
  const notion=select(more,'Notion','notion')
  const mode=select(more,'Mode','mode')
  const level=select(more,'Difficulté','level')
  options(mode,Object.entries(labels),'Tous')
  options(level,difficulties.entries())
  refine.append(more)
  const content=node('div')
  const status=node('p',null,'selection')
  status.setAttribute('role','status')
  const preview=node('input')
  preview.type='checkbox'
  const toggle=node('label',null,'toggle')
  toggle.append(preview,node('span','Voir les estimations provisoires'))
  const rules=node('details',null,'rules')
  rules.append(node('summary','Comment lire mes progrès ?'),node('p',
    'Chaque réponse d’une séance terminée compte une fois, même si un exercice revient. Une aide ne réduit pas ta note. Les jeux, les fiches et les séances abandonnées ne comptent pas.'),
    node('p','Repères à confirmer · Les '+proposal.sample+' derniers exercices distincts sans indice ni étape renseignée, sur au moins deux séances datées (quatre exercices au maximum par séance), à classe, notion et difficulté identiques. '+
    'Quatre ou cinq réussites sur plusieurs séances indiquent un acquis probable. Deux ou moins, avec des erreurs sur plusieurs séances, invitent à travailler ensemble. '+
    'Les autres résultats suffisants indiquent une acquisition en cours. Après un changement de difficulté, les repères repartent des nouveaux essais. On compare deux groupes de séances séparés. Ces repères ne sont pas un diagnostic.'))
  function render() {
    const pool=(grade.value?[grade.value]:grades).flatMap(available).filter(t=>!subject.value || t.subject===subject.value)
    const skills=[...new Set(pool.map(t=>skillOf(t.id)))]
    options(skill,skills.map(id=>[id,skillLabel(id)]))
    options(notion,new Map(pool.filter(t=>!skill.value || skillOf(t.id)===skill.value).map(t=>[t.id,t.label])))
    const filter={grade:grade.value,subject:subject.value,skill:skill.value,notion:notion.value,mode:mode.value,
      level:level.value===''?undefined:Number(level.value)}
    const result=progress(source,filter)
    const selection=[grade,subject,skill,notion,mode,level].filter(el=>el.value).map(el=>el.selectedOptions[0].textContent)
    status.textContent=selection.join(' · ') || 'Toutes les activités scolaires'
    content.replaceChildren()
    if (result.after!==undefined) content.append(node('p','Le suivi a redémarré. Les séances antérieures restent dans l’historique.'))
    if (result.skipped) content.append(node('p','Archives incompatibles laissées intactes et non comptées · '+result.skipped))
    if (result.stats.count) {
      content.append(summary(result))
      if (preview.checked) content.append(node('p','Estimations provisoires · Ces repères ne sont pas un diagnostic.','caution'))
      content.append(notebook(result,preview.checked),button('Imprimer mon bilan',()=>window.print(),'action print-progress'))
    } else {
      const empty=panel('À ton rythme','empty-progress')
      empty.append(node('p',source.rows.length?'Aucune séance terminée pour ce suivi. Tu peux aussi choisir une autre classe ou matière.':
        'Termine une première séance dans M’entraîner ou M’évaluer pour retrouver ici tes progrès et tes corrigés.'))
      content.append(empty)
    }
    if (child.suggestions!==false) {
      const selectedGrade=grade.value || child.grade
      const selectedSubject=subject.value || 'all'
      const label=selectedGrade+' · '+(subjects[selectedSubject] ?? 'Toutes les matières')
      content.append(button('Demander des idées · '+label,()=>requestIdeas({
        id:child.id,revision:child.revision,grade:selectedGrade,subject:selectedSubject,
      }),'cancel from-progress'))
    }
    content.append(journal(result.history,profile))
  }
  for (const control of [filters,refine,preview]) control.onchange=render
  const header=node('div',null,'panel progress-tools')
  header.append(node('h3','Le parcours de '+child.name),filters,refine,toggle,rules)
  render()
  page.append(header,status,content)
}

export function initProgress(db,requestIdeas) {
  let current,version=0,visible=false
  function sync(child,force=false) {
    const active=!page.hidden
    if (!force && active===visible && child?.id===current?.id && child?.revision===current?.revision) return
    current=child
    visible=active
    const token=++version
    page.replaceChildren()
    if (!visible) return
    const back=node('a','Retour à l’accueil','cancel back-home')
    back.href='#accueil'
    if (!child) {
      const guest=panel('Mode invité')
      guest.append(node('p','Tu peux t’exercer librement. Aucun historique personnel n’est conservé en mode invité.'))
      page.append(guest,back)
      return
    }
    const profile=db.forProfile(child.id)
    const loading=node('p','Ouverture de ton cahier…')
    loading.setAttribute('role','status')
    page.append(loading)
    readProgress(profile).then(source=>{
      if (token!==version) return
      page.replaceChildren()
      dashboard(child,profile,source,requestIdeas)
      page.append(back)
    }).catch(error=>{
      if (token!==version) return
      page.replaceChildren(node('p',storageMessage(error)),button('Réessayer',()=>sync(child,true)),back)
    })
  }
  sync.refresh=()=>{if (visible && current) sync(current,true)}
  return sync
}
