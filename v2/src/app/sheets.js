import { paperPrompt } from '../content/choices.js'
import { drawingDescription } from '../engine/figures.js'
import { listen } from './speech.js'
import { grades } from '../domain/family.js'
import { catalogue, subjects, chapters, difficulties } from '../content/catalogue.js'
import { maxQuestions, reportFor } from '../engine/sheet.js'
import { sheetStore } from '../storage/sheets.js'
import { storageMessage } from '../storage/database.js'
import { layoutPaper,loadPaperFonts } from '../print/layout.js'
import { preview } from '../print/pages.js'

const el = id => document.getElementById(id)
const grade = el('paper-grade')
const subject = el('paper-subject')
const builder = el('builder')
const amount = el('amount')
const error = el('paper-error')
const submit = builder.querySelector('button')
const pdf = el('pdf')
const selected = () => [...builder.querySelectorAll('input:checked')].map(box=>box.value)

function refreshTopics() {
  const topics = catalogue(grade.value).filter(t=>subject.value==='all' || t.subject===subject.value)
  const available = topics.filter(t=>t.status==='disponible')
  el('topics').replaceChildren(...available.map((topic,i) => {
    const label = document.createElement('label')
    label.className = 'check'
    const box = document.createElement('input')
    box.type = 'checkbox'
    box.checked = i === 0
    box.value = topic.id
    const text = document.createElement('span')
    const chapter = document.createElement('small')
    text.textContent = topic.label
    chapter.textContent = chapters[topic.chapter]+' · '+topic.position
    text.append(chapter)
    label.append(box,text)
    return label
  }))
  const other = topics.filter(t=>t.status!=='disponible').map(t=>t.label+' ('+t.status+')')
  const note = subject.value==='culture' ? 'Hors progression annuelle.' :
    ['4e','3e'].includes(grade.value) ? 'Repères de cycle, année à confirmer.' :
    'Couverture partielle. Voir les sources dans Parents.'
  el('coverage').textContent = [available.length+' notions disponibles.',note,...other].join(' · ')
}

function printOptions() {
  const input = id => el('paper-'+id).value.trim().normalize('NFC').replace(/\s+/g,' ')
  return {
    title:input('title'), name:input('name'), date:input('date'),
    mode:el('mode').value, mono:el('palette').value==='mono', scoring:el('score').checked,
  }
}

function report(questions) {
  el('issue').value = reportFor(questions[el('issue-index').selectedIndex])
  el('copied').textContent = ''
}

export function initSheets(db,resume) {
  let draw
  let current, result, pages, epoch = 0
  grades.forEach(value=>grade.add(new Option(value,value)))
  Object.entries(subjects).forEach(([key,label])=>subject.add(new Option(label,key)))
  subject.add(new Option('Plusieurs matières','all'))
  difficulties.forEach((value,i)=>el('difficulty').add(new Option(value,String(i))))
  el('difficulty').value = '1'
  amount.max = maxQuestions

  function clear() {
    epoch++
    result = null
    pages = null
    error.textContent = ''
    el('preview').hidden = true
    el('pages').replaceChildren()
    el('reading').replaceChildren()
    el('issue').value = ''
    el('stats').textContent = ''
  }
  function layout() {
    if (!result) return
    el('reading').replaceChildren(...result.questions.map(q=>{
      const li = document.createElement('li')
      const text=document.createElement('span')
      text.textContent = paperPrompt(q) + (q.data?.figure ? " "+drawingDescription(q.data.figure) : "") + (el('mode').value==='sheet' ? '' : ' — '+q.answer+'. '+q.explanation)
      li.append(text,listen('Écouter',()=>[text]))
      return li
    }))
    layoutPages()
  }
  function layoutPages() {
    if (!result) return
    pages = layoutPaper(result.questions,printOptions())
    el('pages').replaceChildren(...preview(pages))
  }
  window.addEventListener('paperchange',layoutPages)
  builder.oninput = () => clear()
  grade.onchange = subject.onchange = refreshTopics
  el('print-options').oninput = layout
  el('again').onclick = () => builder.requestSubmit()
  builder.onsubmit = async event => {
    event.preventDefault()
    if (submit.disabled || builder.hidden) return
    const options = { grade:grade.value, level:Number(el('difficulty').value), count:amount.valueAsNumber, notions:selected() }
    if (!options.notions.length || options.count < options.notions.length) {
      error.textContent = 'Sélectionne au moins une notion et prévois au moins une question par notion.'
      return
    }
    const token = epoch
    const profileId = current?.id
    const fieldset = builder.querySelector('fieldset')
    const controls = [submit,el('again'),grade,subject,amount,fieldset,el('difficulty')]
    controls.forEach(item=>item.disabled=true)
    error.textContent = ''
    try {
      await loadPaperFonts()
      if (token !== epoch) return
      const next = await draw(profileId, options)
      if (token !== epoch) return
      result = next
      layout()
      const repeated = options.count-next.fresh
      el('stats').textContent = `Sur cette fiche : ${options.count} question(s), dont ${next.fresh} inédite(s). ` +
        (repeated ? `${repeated} reprise(s) après épuisement d’une banque sélectionnée. ` : '') +
        `Cumul ${profileId ? 'du profil' : 'invité dans cet onglet'} : ${next.total} questions, ${next.unique} distinctes.`
      el('issue-index').replaceChildren(...next.questions.map((_,i)=>new Option('Question '+(i+1))))
      report(next.questions)
      if (builder.hidden) return
      el('preview').hidden = false
      el('preview').querySelector('h3').focus()
      el('preview').scrollIntoView()
    } catch (e) {
      if (token === epoch) error.textContent = storageMessage(e)
    } finally { controls.forEach(item=>item.disabled=false) }
  }
  el('print').onclick = () => window.print()
  pdf.onclick = async () => {
    const requested = pages
    error.textContent = ''
    pdf.disabled = true
    try {
      const {makePDF} = await import('../print/pdf.js')
      const bytes = await makePDF(requested)
      if (requested !== pages) return
      const link = document.createElement('a')
      link.href = URL.createObjectURL(new Blob([bytes],{type:'application/pdf'}))
      link.download = 'Lumelan-fiche.pdf'
      link.click()
      setTimeout(()=>URL.revokeObjectURL(link.href),30000)
    } catch (e) {
      if (requested === pages) error.textContent = e.name === 'NotSupportedError'
        ? 'Caractère absent de la police PDF. Utilisez Imprimer puis Enregistrer au format PDF.'
        : 'Export indisponible. Utilisez Imprimer puis Enregistrer au format PDF.'
    } finally { pdf.disabled = false }
  }
  el('issue-index').onchange = () => report(result.questions)
  el('copy').onclick = async () => {
    try {
      await navigator.clipboard.writeText(el('issue').value)
      el('copied').textContent = 'Rapport copié.'
    } catch {
      el('issue').select()
      el('copied').textContent = 'Copiez le texte sélectionné avec votre appareil.'
    }
  }
  // Le rapport de signalement et le PDF contiennent aussi la solution.
  // Ne rouvrir aucun de ces supports avant la lecture de la séance active.
  let check=0,visible=false,selection
  async function verify() {
    const token=++check
    visible=!el('paper').hidden
    builder.hidden=el('print-options').hidden=el('preview').hidden=true
    if (!visible) return
    const requested=selection
    selection=null
    const context=el('paper-context')
    context.textContent='Vérification de la séance…'
    try {
      const session=await resume()
      if (token!==check) return
      if (session?.mode==='assessment' && ['question','feedback'].includes(session.status)) {
        clear()
        context.textContent='Les fiches et leurs corrigés seront disponibles après ton évaluation.'
        return
      }
      context.textContent=current ? 'Explore toutes les classes sans modifier ton profil.' :
        'Mode invité · Les questions déjà vues restent en mémoire dans cet onglet uniquement.'
      if (requested) {
        clear()
        grade.value=requested.grade
        subject.value=requested.subject
        refreshTopics()
        for(const box of el('topics').querySelectorAll('input')) box.checked=box.value===requested.id
      }
      builder.hidden=el('print-options').hidden=false
      el('preview').hidden=!result
    } catch {
      if (token===check) context.textContent='Impossible de vérifier ta séance. Rouvre Mes fiches.'
    }
  }
  function sync(profile, reset = false) {
    if (!reset && current?.id === profile?.id && current?.revision === profile?.revision && current !== undefined) {
      if (visible===el('paper').hidden) verify()
      return
    }
    draw = sheetStore(db)
    current = profile
    clear()
    for (const id of ['paper-name','paper-title','paper-date']) el(id).value = ''
    grade.value = profile?.grade ?? 'CP'
    subject.value = 'maths'
    refreshTopics()
    verify()
  }
  sync.refresh=()=>{if (visible) verify()}
  sync.selectTopic=topic=>{
    selection=topic
    location.hash='fiches'
  }
  return sync
}
