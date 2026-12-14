import { grades } from '../domain/family.js'
import { catalogue, year, subjects } from '../content/catalogue.js'
import { sources, documents } from '../content/references.js'

document.getElementById('school-year').textContent = year
const topics = grades.flatMap(catalogue).filter(topic => topic.status==='disponible')
const count = subject => new Set(topics.filter(t=>t.subject===subject).map(t=>t.id)).size
document.getElementById('scope').textContent =
  `Du CP à la 3e, le catalogue propose ${count('maths')} notions de mathématiques, ` +
  `${count('francais')} de français et ${count('culture')} thèmes de culture générale.`

const annual = topics.filter(t=>t.subject!=='culture' && t.source!=='cycles')
const acquisitions = annual.filter(t=>t.position==='Acquisition').length
document.getElementById('review-counts').textContent =
  `Du CP à la 5e, les fiches de français et de mathématiques proposent ${acquisitions} objectifs d’apprentissage `+
  `et ${annual.length-acquisitions} révisions, en comptant chaque notion une fois par classe.`

const grade = document.getElementById('source-grade')
const topic = document.getElementById('source-topic')
const detail = document.getElementById('source-detail')
function showDetail() {
  const entry = topics.find(t=>t.grade===grade.value && t.id===topic.value)
  const citation = document.createElement('h4')
  citation.textContent = documents[entry.document]+', p. '+entry.pages.join(', ')
  const description = document.createElement('p')
  description.textContent = entry.position+' · '+entry.objective+' '+entry.progression
  detail.replaceChildren(citation, description)
}
function showGrade() {
  const rows = topics.filter(t=>t.grade===grade.value)
  const groups = Object.entries(subjects).map(([id,label])=>{
    const group = document.createElement('optgroup')
    group.label = label
    group.append(...rows.filter(t=>t.subject===id).map(t=>new Option(t.label,t.id)))
    return group
  })
  topic.replaceChildren(...groups)
  showDetail()
}
grade.replaceChildren(...grades.map(g=>new Option(g,g)))
grade.addEventListener('change',showGrade)
topic.addEventListener('change',showDetail)
showGrade()

for (const {label,url} of Object.values(sources)) {
  const item = document.createElement('li')
  const link = document.createElement('a')
  link.textContent = label
  link.href = url
  link.target = '_blank'
  link.rel = 'noopener noreferrer'
  item.append(link)
  const group = link.hostname==='eduscol.education.gouv.fr' ? 'eduscol' : 'bulletins'
  document.getElementById(group).append(item)
}
