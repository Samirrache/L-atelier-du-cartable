const home = document.querySelector('#home')
const pending = document.querySelector('#pending')
const heading = pending.querySelector('h2')
const tabs = document.querySelectorAll('nav a')
const links = [...tabs, ...document.querySelectorAll('.cards a')]

function render(moveFocus) {
  const link = links.find(item => item.hash === location.hash) ?? tabs[0]
  const title = (link.querySelector('strong') ?? link).textContent.trim()
  const atHome = link === tabs[0]

  document.title = title + ' — L’Atelier du Cartable V2'
  home.hidden = !atHome
  pending.hidden = atHome
  heading.textContent = title
  document.querySelector('#technical').hidden = link.hash !== '#parents'
  for (const tab of tabs) {
    if (tab === link) tab.setAttribute('aria-current', 'page')
    else tab.removeAttribute('aria-current')
  }
  if (moveFocus) {
    const target = atHome ? document.querySelector('#greeting') : heading
    target.focus({ preventScroll: true })
    window.scrollTo(0, 0)
  }
}

render(false)
window.addEventListener('hashchange', () => render(true))
