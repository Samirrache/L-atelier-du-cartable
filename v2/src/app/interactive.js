import { requiresListening,literacyOrdering } from '../content/literacy.js'
import { spaceFigure } from './diagrams.js'
import { initRewards,congratulate } from './rewards.js'
import { listen,listenStory } from './speech.js'
import { initLibrary,reading } from './lessons.js'
import { initSuggestions } from './suggestions.js'
import { bindDraft } from './drafts.js'
import { interactiveTitle } from './navigation.js'
import { grades } from '../domain/family.js'
import { node, button } from './elements.js'
import { exercise, assistance, reviewSteps } from './workshop.js'
import { interactiveCatalogue } from '../content/activities.js'
import { difficulties, subjects } from '../content/catalogue.js'
import { maxQuestions } from '../engine/sheet.js'
import { responseText } from '../engine/answers.js'
import { storageMessage } from '../storage/database.js'
import { guestSessions, profileSessions } from '../storage/sessions.js'

const el = id => document.getElementById(id)
const section = el('interactive')
const stage = el('session-stage')
const setup = el('session-setup')
const grade = el('session-grade')
const subject = el('session-subject')
const level = el('session-level')
const count = el('session-count')
const alert = el('session-alert')
const stop = el('stop-session')
export const labels = {learning:'Apprentissage',practice:'Entraînement',assessment:'Évaluation'}
const formats = {
  decomposition:'Sépare les termes par un signe +.',
  alphabet:'Sépare les mots par des virgules.',
  calculpart:'Écris une fraction avec / ou une valeur exacte.',
  somme:'Utilise / pour la barre de fraction.',
  puissances:'Utilise ^ pour écrire une puissance.',
  scientifique:'Utilise * pour multiplier et ^ pour la puissance.',
}

function option(type, value, label) {
  const wrapper = node('label')
  const input = node('input')
  Object.assign(input,{type,value,name:type==='radio'?'answer':'notion'})
  if (type==='radio') input.required = true
  wrapper.append(input,node('span',label))
  return wrapper
}

function refreshTopics() {
  const topics = interactiveCatalogue(grade.value).filter(t=>t.status==='disponible' &&
    (subject.value==='all' || t.subject===subject.value))
  const items = topics.map(t=>option('checkbox',t.id,t.label+(requiresListening(t.id)?' · voix française locale nécessaire':'')))
  items[0].querySelector('input').checked = true
  el('session-topics').replaceChildren(...items)
}

function progress(view) {
  const block = node('div',null,'session-progress')
  const bar = node('progress')
  bar.max = view.count
  bar.value = view.answered
  bar.setAttribute('aria-label','Réponses validées')
  block.append(node('span',labels[view.mode]+' · '+view.grade),
    node('span',view.answered+' / '+view.count+' validées'),bar)
  return block
}

function readingSupport({title,lines}) {
  const block=node('section',null,'session-reading')
  block.setAttribute('aria-label','Texte à lire')
  block.append(node('h4',title),...lines.map(line=>line?node('p',line):node('br')))
  return block
}

function responseForm(view, story, submit, fallback) {
  const {question} = view
  const form = node('form')
  form.autocomplete = 'off'
  const prompt = node('h3',question.prompt,'session-prompt')
  prompt.id = 'session-prompt'
  // Même liste explicite dans les trois modes. Aucun accès au corrigé,
  // aux champs de saisie, aux indices ou aux sélecteurs de l’exercice.
  form.append(listen('Écouter l’énoncé',()=>[prompt,
    ...form.querySelectorAll('.workshop > p:not([role]), .work-instruction, #answer-format, fieldset legend, fieldset label > span')
  ]),prompt)
  if (question.reading) form.append(readingSupport(question.reading))
  const validate=node('button','Valider ma réponse','action')
  const custom = exercise(form,view)
  let answers
  if (question.choices) {
    answers = node('fieldset')
    answers.append(node('legend','Choisis ta réponse'))
    for (const choice of question.choices) answers.append(option('radio',choice,choice))
    form.append(answers)
  } else {
    buildAnswerFields()
  }
  if (story) {
    validate.disabled=answers.hidden=true
    const confirm=button('J’ai entendu le message',()=>{
      story.finish()
      validate.disabled=answers.hidden=false
      confirm.hidden=true
      const selected=answers.querySelector('input:checked') ?? answers.querySelector('input')
      selected.focus()
    },'cancel')
    confirm.hidden=true
    answers.before(node('p','Écoute tout le message. Si tu n’entends rien, vérifie le son et réessaie.'),
      listenStory(story.passage,()=>{ if (answers.hidden) confirm.hidden=false },fallback),confirm)
  }
  function buildAnswerFields() {
    if (question.notion==='division') {
      const fields = node('div',null,'field-grid')
      for (const title of ['Quotient','Reste']) {
        const label = node('label',title)
        const input = node('input')
        Object.assign(input,{name:'answer',required:true,maxLength:12,inputMode:'numeric',pattern:'[0-9]+'})
        label.append(input)
        fields.append(label)
      }
      form.append(fields)
    } else if (!custom) {
      const target=story?node('fieldset'):form
      if (story) {
        answers=target
        answers.append(node('legend','Écris ce que tu as entendu'))
        form.append(answers)
      }
      const input = node('input')
      Object.assign(input,{name:'answer',required:true,maxLength:256,spellcheck:false,autocapitalize:'off'})
      input.setAttribute('autocorrect','off')
      const label = node('label','Ta réponse')
      label.append(input)
      target.append(label)
      const signs=question.prompt.includes('avec <, > ou =')?['<','=','>']:
        question.prompt.startsWith('Choisis + ou −')?['+','−']:null
      if (signs) {
        const panel=node('div',null,'tiles')
        for (const sign of signs) {
          const choice=button(sign,()=>{
            input.value=sign
            input.dispatchEvent(new Event('input',{bubbles:true}))
            input.focus()
          },'tile')
          choice.setAttribute('aria-label',({'<':'Inférieur à','>':'Supérieur à','=':'Égal à','+':'Plus','−':'Moins'})[sign])
          panel.append(choice)
        }
        target.append(panel)
      }
      if (formats[question.notion]) {
        const format = node('p',formats[question.notion])
        format.id = 'answer-format'
        input.setAttribute('aria-describedby',format.id)
        target.append(format)
      }
    }
  }
  form.append(validate)
  assistance(form,view)
  form.onsubmit = event => {
    event.preventDefault()
    if (validate.disabled) return
    submit(new FormData(form).getAll('answer').join(' ; '))
  }
  return form
}

export function correction(item) {
  const box = node('div',null,'session-correction')
  if (item.reading) box.append(readingSupport(item.reading))
  if (item.visual?.figure) box.append(spaceFigure(item.visual.figure))
  box.append(node('strong',item.correct?'Bonne réponse !':'À revoir',item.correct?'right':'wrong'),
    node('p','Ta réponse · '+item.submitted),node('b','Réponse attendue · '+item.expected),
    node('p',item.explanation,'explanation'))
  const expected=box.querySelector('b')
  const explanation=box.querySelector('.explanation')
  box.append(listen('Écouter le corrigé',()=>[expected,explanation]))
  reviewSteps(box,item)
  return box
}

function results(view, restart) {
  const panel = node('div',null,'panel')
  if (view.retry) {
    panel.classList.add('retry-result')
    const item=view.corrections[0]
    panel.append(node('h3',item.correct?'Bravo, tu as réussi cet essai !':'Merci d’avoir essayé !'),
      node('p','Cet essai du carnet ne change pas tes notes.'),node('h4',item.prompt),correction(item),
      button('Retour à mes erreurs',()=>location.hash='erreurs'))
    return panel
  }
  const {earned,maximum,outOf20} = view.score
  const score = outOf20===undefined ? earned+' / '+maximum : outOf20.toLocaleString('fr-FR')+' / 20'
  const banner = node('div',null,'session-score')
  const star = node('img')
  star.src = '/icons/star.svg'
  star.alt = ''
  banner.append(star,node('h3','Séance terminée'),node('strong',score),
    node('span',labels[view.mode]+' · '+view.grade+' · Points obtenus : '+earned+' / '+maximum))
  const heading = node('h3','Ton corrigé')
  panel.append(banner,node('p','Questions inédites : '+view.fresh+' · Reprises : '+view.repeated),heading)
  view.corrections.forEach((item,index)=>{
    const detail = node('details')
    const summary = node('summary',(index+1)+'. '+item.prompt)
    summary.append(node('span',item.correct?'Réussi':'À revoir',item.correct?'right':'wrong'))
    detail.append(summary,correction(item))
    if (view.mode!=='assessment') reading(detail,view.grade,item.notion)
    // La dernière explication reste immédiatement visible même après 100 questions.
    const lastFeedback = view.mode==='learning' && index===view.count-1
    detail.open = view.mode==='learning' ? lastFeedback : index===0
    if (lastFeedback) heading.after(detail)
    else panel.append(detail)
  })
  if (view.homework) panel.append(button('Retour à mes devoirs',()=>location.hash='devoirs','cancel'))
  panel.append(button('Nouvelle séance',restart))
  return panel
}

export function initInteractive(db, onComplete, onStart, onDelay, onSettings) {
  const syncRewards=initRewards(db,onSettings)
  let collection
  const ideas=initSuggestions(db,setup,refreshTopics,onDelay)
  let client, profile, route, version = 0, busy = false, pending, draft
  function releaseDraft() {
    draft?.detach()
    draft = null
  }
  grades.forEach(value=>grade.add(new Option(value,value)))
  for (const [key,label] of Object.entries(subjects)) subject.add(new Option(label,key))
  subject.add(new Option('Plusieurs matières','all'))
  difficulties.forEach((label,i)=>level.add(new Option(label,String(i))))
  count.max = maxQuestions
  grade.onchange = subject.onchange = refreshTopics
  const exam = () => route==='#evaluation'

  function message(text) {
    alert.textContent = text
    alert.focus()
  }

  function show(panel, focus=true) {
    setup.hidden = true
    ideas.reset(null)
    releaseDraft()
    stage.replaceChildren(panel)
    alert.textContent = ''
    stop.close()
    if (focus) {
      const title = panel.querySelector('h3')
      title.tabIndex = -1
      title.focus({preventScroll:true})
      window.scrollTo(0,0)
    }
  }

  const reviewing=()=>route==='#revisions'
  let preparedRoute, request
  const syncLibrary=initLibrary(topic=>chooseTopic(topic,'learning'))
  function defaults(child) {
    setup.reset()
    grade.value=child?.grade ?? 'CP'
    subject.value='maths'
    level.value='0'
    refreshTopics()
  }

  function prepare(view) {
    // Le formulaire partagé ne transporte aucun choix d'entraînement vers
    // une évaluation, même en passant par une autre rubrique entre les deux.
    if (preparedRoute!==route) defaults(profile)
    preparedRoute=route
    if (reviewing()) {
      subject.value='all'
      refreshTopics()
    }
    const modes=el('session-modes')
    if (reviewing()) el('chosen-idea').after(modes)
    else el('review-intro').after(modes)
    interactiveTitle(route)
    releaseDraft()
    stage.replaceChildren()
    alert.textContent = ''
    if (view?.status==='completed' && (view.mode==='assessment')===exam() && (!reviewing() || view.review)) {
      stage.append(button('Revoir mon dernier résultat',()=>run(c=>c.resume(),display),'cancel'))
    }
    setup.hidden = false
    ideas.reset(exam()?null:profile,reviewing())
    el('session-modes').hidden = exam()
    el('exam-note').hidden = !exam()
    el('session-context').textContent = profile
      ? 'Ta saisie sera enregistrée sur cet appareil, même avant validation.'
      : 'Mode invité · Ta séance disparaîtra si tu fermes ou recharges cet onglet.'
    setup.querySelector('button').textContent = exam()?'Commencer l’évaluation':
      reviewing()?'Commencer ma révision':'Commencer la séance'
  }

  function abandon(view,switchActivity=false) {
    const child=profile
    stop.querySelector('p').textContent='Les réponses de cette séance seront effacées. Tu ne recevras aucune note.'+
      (view.homework?' Ton devoir restera disponible avec un nouveau tirage.':'')
    stop.querySelector('.danger').onclick = () => {
      stop.close()
      const registered=Boolean(profile)
      run(async c=>{
        const result=view.homework?await c.releaseHomework(child,view):await c.abandon(view)
        if (registered) onComplete?.()
        return result
      },result=>{
        if (switchActivity && view.homework) {
          location.hash='devoirs'
          return
        }
        display(result)
        if (switchActivity) chooseWithoutListening()
      })
    }
    stop.showModal()
  }

  function chooseWithoutListening() {
    const items=[...el('session-topics').querySelectorAll('input')]
    for(const input of items) if(requiresListening(input.value)) input.checked=false
    const first=items.find(input=>input.checked) ?? items.find(input=>!requiresListening(input.value))
    if (first) {
      first.checked=true
      first.focus()
    }
  }

  function pauseHomework(view) {
    const child=profile
    afterSaving(async c=>{
      await c.pauseHomework(child,view)
      onComplete?.()
    },()=>{location.hash='devoirs'})
  }

  function welcome(view, focus=false) {
    if (!view || ['completed','abandoned'].includes(view.status)) {
      prepare(view)
      if (focus) section.querySelector('h2').focus()
      return
    }
    const panel = node('div',null,'panel')
    panel.classList.add('resume-panel')
    panel.append(node('h3',view.homework?'Un devoir en cours':'Une séance en cours'),progress(view),
      node('p',view.status==='feedback'?'Retrouve l’explication de ta dernière réponse.':
        'Reprends à la question '+view.presented+' sur '+view.count+'.'),
      button('Reprendre la séance',()=>run(c=>c.resume(),display)),
      view.homework && view.mode!=='assessment'?button('Mettre le devoir en pause',()=>pauseHomework(view),'cancel'):
        button('Abandonner',()=>abandon(view),'danger'))
    if (view.homework && view.mode==='assessment') {
      panel.append(node('p','La pause garde tes réponses. Tu peux aussi abandonner sans note et recommencer ce devoir plus tard.'))
    }
    show(panel,focus)
  }

  function restart() {
    prepare()
    section.querySelector('h2').focus()
    window.scrollTo(0,0)
  }

  function display(view,justAnswered=false) {
    if (!view || view.status==='abandoned') return restart()
    const destination = view.mode==='assessment'?'#evaluation':view.review?'#revisions':'#entrainement'
    if (route!==destination) {
      // La séance reprise peut avoir été ouverte depuis l’autre carte.
      history.replaceState(history.state,'',destination)
      route = destination
      interactiveTitle(route)
      el('tasks-link').hidden = !profile || destination!=='#entrainement'
    }
    if (!exam()) setup.elements.mode.value = view.mode
    if (view.status==='completed') {
      const panel=results(view,restart)
      show(panel)
      if (justAnswered) congratulate(panel,view.revision,profile?.grade ?? view.grade,collection)
      return
    }
    const panel = node('div',null,'panel')
    if (view.homework) panel.append(node('p','Mes devoirs · '+labels[view.mode]+' · '+view.grade,'task-label'))
    if (view.retry) panel.append(node('h3',view.retry==='same'?'Je réessaie':'Un exercice similaire'),
      node('p','Carnet d’erreurs · Sans note · '+view.grade))
    else panel.append(progress(view))
    if (view.status==='feedback') {
      panel.append(node('h3',view.feedback.prompt,'session-prompt'),correction(view.feedback),
        button('Question suivante',()=>run(c=>c.next(view),display)))
      reading(panel,view.grade,view.feedback.notion)
    } else {
      const question = view.question
      panel.append(node('p',subjects[question.subject]+' · '+question.difficulty+' · Question '+view.presented))
      const story=requiresListening(question.notion)?client.listening(view):null
      const fallback=story && {
        label:view.homework?'Revenir à mes devoirs sans note':'Choisir une activité sans audio',
        run:()=>{
          if (view.homework && view.mode!=='assessment') pauseHomework(view)
          else abandon(view,true)
        },
      }
      panel.append(responseForm(view,story,answer=>{
        if (!answer && (question.notion==='ordre' || literacyOrdering(question.notion))) return message('Échange deux étiquettes pour commencer ton classement.')
        if (!answer && question.notion==='droite') return message('Choisis une graduation de A à E.')
        try { responseText(answer) }
        catch { return message('Saisis une réponse sans caractère de contrôle.') }
        const registered=Boolean(profile)
        afterSaving(async c=>{
          const result=await c.answer(view,answer)
          if (registered && result.status==='completed') onComplete?.()
          return result
        },result=>display(result,true))
      },fallback))
    }
    panel.append(button('Faire une pause',()=>view.homework && view.mode!=='assessment'?pauseHomework(view):afterSaving(()=>view,current=>welcome(current,true)),'cancel'))
    show(panel)
    if (view.question) draft = bindDraft(panel.querySelector('form'),view,client,profile?.id,
      ()=>run(c=>c.resume(),current=>welcome(current,true)))
  }

  // Verrouiller les champs avant d’attendre l’écriture, y compris à la pause.
  function afterSaving(operation,render) {
    const active = draft
    run(async c=>{
      const failure = await active?.flush()
      if (failure) throw failure
      return operation(c)
    },render)
  }

  // Une navigation ou un changement d’enfant invalide les retours asynchrones.
  // Une relecture attend toujours l’écriture précédente, même après un aller-retour.
  async function run(operation, render) {
    if (busy) return
    busy = true
    const token = version
    const current = client
    alert.textContent = ''
    const controls = [...section.querySelectorAll('button:enabled, #session-stage input:enabled, #session-stage select:enabled')]
    controls.forEach(item=>item.disabled=true)
    try {
      await pending?.catch(()=>{})
      if (version!==token) return
      pending = operation(current)
      const view = await pending
      if (version===token && location.hash===route) render(view)
    } catch (error) {
      if (version!==token) return
      if (error.name==='ConflictError' || (!stage.childElementCount && setup.hidden)) {
        setup.hidden = true
        ideas.reset(null)
        releaseDraft()
        const retry = button('Relire la séance',()=>run(c=>c.resume(),view=>welcome(view,true)))
        stage.replaceChildren(retry)
        alert.textContent = storageMessage(error)
        retry.focus()
      } else message(storageMessage(error))
    } finally {
      if (version===token) {
        pending = null
        busy = false
      }
      controls.forEach(item=>item.disabled=false)
    }
  }

  setup.onsubmit = event => {
    event.preventDefault()
    const data = new FormData(setup)
    const notions = data.getAll('notion')
    if (!notions.length || count.valueAsNumber<notions.length) {
      return message('Choisis au moins une notion et prévois une question par notion au minimum.')
    }
    const options = {mode:exam()?'assessment':data.get('mode'), grade:grade.value, notions,
      level:Number(level.value), count:count.valueAsNumber,review:reviewing()}
    const registered=Boolean(profile)
    ideas.invalidate()
    run(async c=>{
      const view=await c.start(options)
      if (registered) onStart?.()
      return view
    },display)
  }

  function sync(child,reset=false) {
    const nextRoute = section.hidden ? null : location.hash
    el('tasks-link').hidden = !child || nextRoute!=='#entrainement'
    const changed = reset || !client || profile?.id!==child?.id
    collection=syncRewards(child,changed)
    if (changed) {
      client = child ? profileSessions(db,child.id) : guestSessions(undefined,collection.remember)
    }
    if (changed || profile?.grade!==child?.grade) defaults(child)
    syncLibrary(child,client)
    const updated=profile?.revision!==child?.revision
    profile = child
    if (!changed && route===nextRoute) {
      if (updated && !setup.hidden) {
        defaults(child)
        prepare()
      }
      return
    }
    draft?.flush()
    releaseDraft()
    version++
    route = nextRoute
    busy = false
    stop.close()
    stop.querySelector('.danger').onclick = null
    stage.replaceChildren()
    setup.hidden = true
    ideas.reset(null)
    alert.textContent = ''
    const selection=request
    request=null
    if (route && selection?.task && profile && profile.id===selection.id && profile.revision===selection.revision) {
      const child=profile
      run(async c=>{
        const view=await c.beginHomework(child,selection.task)
        onStart?.()
        return view
      },display)
      return
    }
    if (route==='#entrainement' && selection?.retry && profile?.id===selection.id && profile.revision===selection.revision) {
      run(async c=>{
        const view=await c.retry(selection.retry,selection.kind,selection.revision)
        onStart?.()
        return view
      },display)
      return
    }
    if (route) run(c=>c.resume(),view=>{
      welcome(view)
      if (!selection || selection.retry || setup.hidden || profile?.id!==selection.id ||
          profile?.revision!==selection.revision) return
      if (selection.topic) {
        defaults(profile)
        const topic=selection.topic
        grade.value=topic.grade
        subject.value=topic.subject
        refreshTopics()
        for (const input of el('session-topics').querySelectorAll('input')) input.checked=input.value===topic.id
        if (!exam()) setup.elements.mode.value=selection.mode
        return
      }
      if (exam() || !profile || profile.suggestions===false) return
      grade.value=selection.grade
      subject.value=selection.subject
      refreshTopics()
      el('suggestions').open=true
      el('suggestions').querySelector('summary').focus()
    })
  }
  sync.homework=(child,task)=>{
    request={id:child.id,revision:child.revision,task}
    location.hash=task.plan.mode==='assessment'?'evaluation':'entrainement'
  }
  sync.requestIdeas=selection=>{
    request=selection
    location.hash='entrainement'
  }
  function chooseTopic(topic,mode) {
    request={topic,mode,id:profile?.id,revision:profile?.revision}
    location.hash=mode==='assessment'?'evaluation':'entrainement'
  }
  sync.requestTopic=chooseTopic
  sync.requestLesson=topic=>syncLibrary.open(topic)
  sync.resume=()=>client.resume()
  sync.rewards=syncRewards.refresh
  sync.reports=ideas.reports
  const learningForm=()=>stage.querySelector('form .lesson-inline')
  const visibleResult=()=>stage.querySelector('.session-correction, .session-score')
  sync.invalidate=()=>{
    if (learningForm()) return sync.checkActive()
    syncLibrary(profile,client,true)
    if (profile && (visibleResult() || reviewing() && (!setup.hidden || stage.querySelector('.resume-panel')))) {
      sync(profile,true)
    } else ideas.invalidate()
  }
  // En l’absence de diffusion inter-onglets, vérifier au premier plan sans
  // remplacer le formulaire d’une réponse en cours de saisie.
  sync.checkActive=async()=>{
    syncLibrary(profile,client,true)
    if (!profile || !route || busy || (setup.hidden && !visibleResult() && !learningForm())) return
    const token=version
    try {
      const current=await client.resume()
      if (token!==version || busy || (setup.hidden && !visibleResult() && !learningForm())) return
      if (learningForm() && current?.mode==='learning' && current.status==='question') return
      if (learningForm() || current?.status==='question' || current?.status==='feedback') sync(profile,true)
      else if (!setup.hidden) ideas.reports()
    } catch {
      if (token===version && !busy && (visibleResult() || learningForm() || !setup.hidden)) sync(profile,true)
    }
  }
  return sync
}
