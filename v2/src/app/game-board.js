import { button, node } from './elements.js'
import { colors, solution } from '../engine/games.js'

const coordinate = (i,n)=>'ligne '+(1+Math.floor(i/n))+' colonne '+(1+i%n)
const marker = i=>'ABCDE'[i]
const label = (element,name)=>element.setAttribute('aria-label',name)
const pressed = (element,on)=>element.setAttribute('aria-pressed',String(on))
function makeGrid(n) {
  const grid = node('div',null,'game-grid columns-'+n)
  grid.onkeydown = event=>{
    const offset = {ArrowUp:-n,ArrowDown:n,ArrowLeft:-1,ArrowRight:1}[event.key]
    if (!offset) return
    event.preventDefault()
    const square = event.target.closest('input')?.parentElement ?? event.target
    const i = Array.from(grid.children).indexOf(square)
    for (let next=i+offset;next>=0 && next<grid.children.length;next+=offset) {
      if (Math.abs(offset)===1 && Math.floor(next/n)!==Math.floor(i/n)) break
      const target = grid.children[next]
      if (target.matches('button')) return target.focus()
      const field = target.querySelector('input')
      if (field) return field.select()
    }
  }
  return grid
}
function announce(board,text) {
  board.live.textContent = text
}

function search(board) {
  const {g,values,box,play,save} = board
  const directions = ['vers la droite','vers la droite ou le bas','à droite, à gauche, vers le bas ou en diagonale vers le bas à droite']
  box.append(node('p','Cherche les mots sans les accents, '+directions[g.level]+'. '+
    (play?'Choisis la première puis la dernière lettre de chaque mot.':'Entoure chaque mot.')))
  const list = node('div',null,'word-list')
  const grid = makeGrid(g.size)
  const cells = []
  const words = g.entries.map(w=>node('span',w.word))
  list.append(...words)
  box.append(list,grid)
  function draw() {
    g.entries.forEach((w,i)=>words[i].textContent=(values[i]?'✓ ':'')+w.word)
    cells.forEach((cell,i)=>{
      const found = g.entries.some((w,j)=>values[j] && w.cells.includes(i))
      cell.classList.toggle('found',found)
      if (play) {
        pressed(cell,values.at(-1)===String(i))
        label(cell,g.grid[i]+', '+coordinate(i,g.size)+(found?', mot trouvé':''))
      }
    })
  }
  function choose(i) {
    const start = values.at(-1)
    if (!start) {
      values[values.length-1] = String(i)
      announce(board,'Choisis la dernière lettre du mot.')
    } else {
      const j = g.entries.findIndex(w=>String(w.cells[0])===start && w.cells.at(-1)===i)
      values[values.length-1]=''
      if (j<0) announce(board,'Essaie un autre chemin, du début à la fin du mot.')
      else {
        values[j]='1'
        announce(board,'Bien vu, tu as trouvé « '+g.entries[j].word+' » !')
      }
    }
    draw()
    save()
  }
  g.grid.forEach((letter,i)=>{
    const cell = play?button(letter,()=>choose(i),'letter'):node('span',letter)
    cells.push(cell)
    grid.append(cell)
  })
  draw()
}

function fillGrid(board) {
  const {g,values,box,play,save} = board
  const logic = g.kind==='logic'
  const grid = makeGrid(g.size)
  const clues = node('div',null,'clue-list')
  const starts = new Map()
  box.append(node('p',logic?'Place les chiffres de 1 à '+g.size+' une seule fois dans chaque ligne et chaque colonne.':
    'Écris une lettre par case, sans accent. Les mots se croisent sur une lettre commune.'))
  if (!logic) {
    g.entries.forEach((w,i)=>{
      const mark = String(i+1)+(i?'↓':'→')
      const start = w.cells[0]
      starts.set(start,(starts.get(start) ?? '')+mark)
      clues.append(node('p',mark+' '+w.clue+' ('+w.letters.length+' lettres)'))
    })
    if (!g.level) box.append(node('p','Mots à placer · '+g.entries.map(w=>w.word).sort().join(', '),'word-bank'))
  }
  g.grid.forEach((letter,i)=>{
    const cell = node('div',null,letter?'square':'space')
    grid.append(cell)
    if (!letter) return
    const j = g.cells.indexOf(i)
    if (starts.has(i)) cell.append(node('small',starts.get(i)))
    if (j<0 || !play) {
      cell.append(node('span',j<0?letter:values[j]))
      if (j<0) cell.classList.add('given')
      if (play) { cell.setAttribute('role','img'); label(cell,letter+', '+coordinate(i,g.size)) }
      return
    }
    const field = node('input')
    Object.assign(field,{value:values[j],maxLength:1,inputMode:logic?'numeric':'text',spellcheck:false})
    field.setAttribute('autocorrect','off')
    field.onfocus = ()=>field.select()
    const numbers = logic?'':g.entries.flatMap((w,k)=>w.cells.includes(i)?[k+1]:[])
    label(field,coordinate(i,g.size)+(logic?'':', définition '+numbers.join(' et ')))
    field.oninput = ()=>{
      const ch = field.value.normalize('NFD').replace(/\p{M}/gu,'').toUpperCase()
      const valid = logic?/^[1-6]$/.test(ch) && Number(ch)<=g.size:/^[A-Z]$/.test(ch)
      field.value=values[j]=valid?ch:''
      save()
    }
    cell.append(field)
  })
  box.append(grid,clues)
}

function memory(board) {
  const {g,values,box,play,save} = board
  box.append(node('p',play?'Retourne deux cartes pour associer un calcul à son résultat. Les paires trouvées restent visibles.':
    'Découpe les cartes, mélange-les et retourne-les face cachée. Associe chaque calcul à son résultat.'))
  const grid = node('div',null,'memory-grid')
  box.append(grid)
  function draw() {
    Array.from(grid.children).forEach((tile,i)=>{
      const shown = values[i]!==''
      tile.textContent = shown?g.cards[i].text:String(i+1)
      tile.classList.toggle('found',values[i]==='pair')
      pressed(tile,shown)
      label(tile,'Carte '+(i+1)+(shown?' · '+g.cards[i].text:' · cachée')+(values[i]==='pair'?' · paire trouvée':''))
    })
  }
  function reveal(i) {
    if (values[i]==='pair') return
    if (values.filter(v=>v==='up').length===2) values.forEach((v,j)=>{if (v==='up') values[j]=''})
    if (values[i]==='up') return
    const j = values.indexOf('up')
    values[i]='up'
    if (j<0) announce(board,'Choisis une autre carte.')
    else if (g.cards[i].pair===g.cards[j].pair) {
      values[i]=values[j]='pair'
      announce(board,'Paire trouvée ! '+g.rows[g.cards[i].pair].expression+' = '+g.rows[g.cards[i].pair].answer)
    } else announce(board,'Observe les deux cartes. Choisis-en une pour réessayer.')
    draw()
    save()
  }
  g.cards.forEach((card,i)=>grid.append(play?button('',()=>reveal(i),'memory-card'):node('span',card.text)))
  if (play) draw()
}

function paint(board) {
  const {g,box,values,play,save,solved} = board
  box.append(node('p','Calcule chaque résultat. Choisis sa couleur puis colorie toutes les cases qui portent ce nombre.'))
  const palette = node('div',null,'color-key')
  const grid = makeGrid(5)
  box.append(palette,grid)
  function draw() {
    Array.from(palette.children).forEach((item,i)=>{if (play) pressed(item,values[0]===String(i))})
    Array.from(grid.children).forEach((item,i)=>{
      const chosen = values[i+1]
      const text = g.rows[g.targets[i]].answer
      item.className = 'pixel'+(chosen?' swatch-'+chosen:'')
      item.replaceChildren(node('span',text),node('small',chosen?marker(chosen):''))
      if (play) item.append(node('span',' · '+(chosen?colors[chosen]:'à colorier')+' · '+coordinate(i,5),'sr-only'))
    })
  }
  g.rows.forEach((row,i)=>{
    const text = marker(i)+' · '+colors[i]+' · '+row.expression+(solved?' = '+row.answer:'')
    const choose = ()=>{ values[0]=String(i); draw(); save() }
    palette.append(play?button(text,choose,'swatch-'+i):node('span',text,'swatch-'+i))
  })
  g.targets.forEach((_,i)=>{
    const color = ()=>{
      values[i+1]=values[i+1]===values[0]?'':values[0]
      draw()
      save()
    }
    grid.append(play?button('',color):node('span'))
  })
  draw()
  if (solved) box.append(node('strong',g.picture))
}

function questions(board) {
  const {g,values,box,play,save,solved} = board
  if (g.kind==='mystery') {
    box.append(node('p','Trouve le nombre qui remplace le point d’interrogation dans chaque calcul.'))
    g.items.forEach((q,i)=>{
      const row = node('label',null,'missing')
      row.append(node('span',q.prompt))
      if (play) {
        const field = node('input')
        Object.assign(field,{maxLength:16,spellcheck:false,value:values[i],inputMode:['CP','CE1','CE2','CM1','CM2','6e'].includes(g.grade)?'numeric':'text'})
        field.oninput = ()=>{ values[i]=field.value; save() }
        row.append(field)
      } else row.append(node('strong',solved?q.answer:'________'))
      box.append(row)
      if (solved) box.append(node('p',q.explanation))
    })
    return
  }
  const riddle = g.kind==='riddle'
  const items = riddle?[{prompt:g.prompt ?? 'Quel nombre suis-je ?',options:g.options,answer:g.answer,explanation:g.explanation}]:g.items
  if (riddle) g.clues.forEach((clue,i)=>box.append(node('p','Indice '+(i+1)+' · '+clue,'game-clue')))
  items.forEach((q,i)=>{
    const set = node('fieldset')
    set.append(node('legend',q.prompt))
    if (solved) set.append(node('strong',q.answer),node('p',q.explanation))
    else q.options.forEach((text,k)=>{
      const choice = node('label')
      const v = riddle?text:String(k)
      if (play) {
        const radio = node('input')
        Object.assign(radio,{type:'radio',name:'pick-'+i,value:v,checked:values[i]===v})
        radio.oninput = ()=>{values[i]=v; save()}
        choice.append(radio)
      } else choice.append(node('span','□'))
      choice.append(node('span',text))
      set.append(choice)
    })
    box.append(set)
  })
}

export function boardFor(g,mode,initial) {
  const play = mode==='play', solved = mode==='solution'
  const values = solved?solution(g):[...(initial ?? g.initial)]
  const box = node('div',null,'game-board '+g.kind)
  const live = node('p',null,'game-live')
  live.setAttribute('role','status')
  const inputs = play?values.map(value=>{
    const input = node('input')
    Object.assign(input,{type:'hidden',name:'answer',value})
    return input
  }):[]
  function save() {
    inputs.forEach((field,i)=>field.value=values[i])
    box.dispatchEvent(new Event('input',{bubbles:true}))
  }
  const board = {box,g,play,solved,values,live,save}
  if (solved && g.kind==='memory') {
    g.rows.forEach(q=>box.append(node('p',q.expression+' = '+q.answer)))
  } else {
    switch (g.kind) {
      case 'search': search(board); break
      case 'crossword': case 'logic': fillGrid(board); break
      case 'memory': memory(board); break
      case 'paint': paint(board); break
      default: questions(board)
    }
  }
  if (play) box.append(live,...inputs)
  if (solved && g.entries) g.entries.forEach(w=>{
    const first = coordinate(w.cells[0],g.size), last = coordinate(w.cells.at(-1),g.size)
    box.append(node('p',w.word+' · de '+first+' à '+last))
  })
  return board
}
