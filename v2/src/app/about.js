import { grades } from '../domain/family.js'
import { catalogue, year } from '../content/catalogue.js'
import { sources } from '../content/references.js'

document.getElementById('school-year').textContent = year
const topics = grades.flatMap(catalogue).filter(topic => topic.status==='disponible')
const count = subject => new Set(topics.filter(t=>t.subject===subject).map(t=>t.id)).size
document.getElementById('scope').textContent =
  `Du CP à la 3e, le catalogue propose ${count('maths')} notions de mathématiques, ` +
  `${count('francais')} de français et ${count('culture')} thèmes de culture générale.`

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
