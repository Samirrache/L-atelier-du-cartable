const home = document.querySelector('#home')
const pending = document.querySelector('#pending')
const heading = pending.querySelector('h2')
const description = pending.querySelector('p')
const rewards = document.querySelector('#rewards')
const notebook = document.querySelector('#notebook')
const progress = document.querySelector('#progress')
const tabs = document.querySelectorAll('nav a')
const links = [...tabs, ...document.querySelectorAll('.cards a'), document.querySelector('.switch')]
const interactive = document.querySelector('#interactive')
const tasks = document.querySelector('#devoirs')
const lessons = document.querySelector('#lessons')
const games = document.querySelector('#games')
const parcours = document.querySelector('#parcours')
const paper = document.querySelector('#paper')
const parents = document.querySelector('#parents')
const profiles = document.querySelector('#profiles')

export function interactiveTitle(hash) {
  const link = links.find(item => item.hash === hash)
  document.querySelector('#games-link').hidden = hash!=='#entrainement'
  const title = link.querySelector('strong').textContent
  interactive.querySelector('h2').replaceChildren(link.querySelector('img').cloneNode(),title)
  document.title = title + ' — Lumélan V2'
}

export function navigate(onRoute) {
  function render(moveFocus) {
    const link = location.hash==='#devoirs'?document.querySelector('#tasks-link'):location.hash==='#jeux'?document.querySelector('#games-link'):links.find(item => item.hash === location.hash) ?? tabs[0]
    const path = ['#annee','#explorer'].includes(location.hash)
    if (path) parcours.querySelector('h2').textContent=location.hash==='#annee'?'Mon année scolaire':'J’explore librement'
    const section = path?parcours:link.hash==='#devoirs'?tasks:link.hash==='#jeux'?games:link.hash === '#parents' ? parents : link.hash === '#profils' ? profiles :
      ['#entrainement','#evaluation','#revisions'].includes(link.hash) ? interactive :
      link.hash==='#lecons' ? lessons : link.hash==='#erreurs' ? notebook : link.hash === '#fiches' ? paper : link === tabs[0] ? home : pending
    if (section === interactive) interactiveTitle(link.hash)
    progress.hidden = path || link.hash!=='#progression'
    rewards.hidden = link.hash!=='#reussites'
    description.textContent = progress.hidden ? 'Mes récompenses' : 'Mon cahier de progrès'
    pending.classList.toggle('progress-heading', section===pending)
    pending.querySelector('.back').hidden = true
    if (section === pending) heading.textContent = (link.querySelector('strong') ?? link).textContent.trim()
    for (const view of [home, parcours, tasks, pending, parents, notebook, profiles, paper, interactive, games, lessons]) view.hidden = view !== section
    document.querySelector('#display-options').hidden = section === home
    const target = section.querySelector('h2')
    const title = section === home ? 'Accueil' : target.textContent
    document.title = title + ' — Lumélan V2'
    for (const tab of tabs) {
      if (!path && tab === link) tab.setAttribute('aria-current', 'page')
      else tab.removeAttribute('aria-current')
    }
    onRoute()
    if (moveFocus) {
      target.focus({ preventScroll: true })
      window.scrollTo(0, 0)
    }
  }
  render(false)
  window.addEventListener('hashchange', () => render(true))
}
