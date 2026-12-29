import { grades } from '../domain/family.js'
import { catalogue, difficulties } from '../content/catalogue.js'
import { choicesFor } from '../content/choices.js'
import { bank, generate } from './sheet.js'
import { isCorrect } from './answers.js'
import { crossword, hiddenWords, logic, shuffle } from './grids.js'

export const games = {
  search:['Mots mêlés','Retrouve les mots cachés','open-book'],
  crossword:['Mots croisés','Complète les mots qui se croisent','pencil'],
  mystery:['Calculs mystères','Découvre le nombre caché','bullseye'],
  logic:['Logique','Chaque chiffre une fois par ligne et par colonne','memo'],
  memory:['Mémoire','Retrouve les paires de cartes','backpack'],
  riddle:['Énigmes','Suis les indices pour me trouver','ledger'],
  paint:['Coloriages magiques','Calcule et colorie un dessin','star'],
  quiz:['Quiz découverte','Explore le monde et les sciences','trophy'],
}
export const colors = ['Bleu','Rose','Jaune','Vert','Violet']
const range = n=>Array.from({length:n},(_,i)=>i)

function calculations(grade,index,level,random,count) {
  const notion = index===0?'addition':index<5?'produit':index===5?'priorites':'relatifs'
  const pool = bank(catalogue(grade).find(t=>t.id===notion),level)
  const items = new Map()
  for (const q of shuffle(pool,random)) {
    const expression = q.prompt.slice('Calcule : '.length,-1)
    items.set(q.answer,{expression,answer:q.answer,explanation:q.explanation,notion})
    if (items.size===count) return [...items.values()]
  }
  throw new RangeError('Trop peu de résultats différents')
}

function arithmetic(kind,grade,index,level,random) {
  const rows = calculations(grade,index,level,random,level+(kind==='mystery'?2:3))
  if (kind==='mystery') {
    const items = rows.map(({expression,answer,explanation})=>({
      prompt:expression.replace(/-?\d+/,'?')+' = '+answer,
      answer:expression.match(/-?\d+/)[0],
      explanation:expression+' = '+answer+'. '+explanation,
    }))
    return {items,initial:items.map(()=>'')}
  }
  if (kind==='memory') {
    const cards = shuffle(rows.flatMap(({expression,answer},pair)=>[
      {pair,text:expression},{pair,text:answer},
    ]),random)
    return {rows,cards,initial:cards.map(()=>'')}
  }
  // Motifs originaux de 5 × 5. La lettre reste visible avec la couleur.
  const designs = [
    ['Cœur','01010','11111','11111','21112','22122'],
    ['Voilier','00100','01100','11100','22222','02220'],
    ['Maison','00100','01110','11111','22022','22022'],
    ['Arbre','00100','01110','11111','00200','00200'],
    ['Papillon','10001','11011','11211','01010','10001'],
  ]
  const [picture,...pattern] = shuffle(designs,random)[0]
  const cells = pattern.join('').split('').map(Number)
  for (let i=0;i<level;i++) {
    // Décorer une case de fond par niveau sans changer la silhouette.
    const positions = range(25).filter(j=>cells[j]===0)
    cells[positions[0]]=3+i
  }
  const palette = shuffle(range(rows.length),random)
  const targets = cells.map(i=>String(palette[i]))
  return {picture,rows,targets,initial:['0',...targets.map(()=>'')]}
}

function riddle(index,level,random) {
  // Choisir deux propriétés dont l’intersection contient exactement un candidat.
  const count = 4+level*2
  const half = count/2
  const start = 1+Math.floor(random()*3)+level*(index<2?1:5)
  const options = range(count).map(i=>start+i)
  const target = options[Math.floor(random()*count)]
  if (index>=5) {
    const animals = start+count+level*4
    const legs = 2*animals+2*target
    if (index>=7 && level>0) {
      const low = level===1 ? 3 : 7
      const high = low+level+2
      const cost = target*high+(animals-target)*low
      return {options:options.map(String),answer:String(target),initial:[''],
        prompt:'Combien de billets adultes ont été vendus ?',
        clues:['Le musée a vendu '+animals+' billets pour '+cost+' €.',
          'Un billet enfant coûte '+low+' € et un billet adulte '+high+' €.'],
        explanation:'Au tarif enfant, le total serait de '+(low*animals)+' €. Chaque adulte ajoute '+(high-low)+
          ' €. On calcule ('+cost+' − '+(low*animals)+') ÷ '+(high-low)+' = '+target+'.'}
    }
    return {options:options.map(String),answer:String(target),initial:[''],
      prompt:'Combien y a-t-il de lapins ?',
      clues:['Dans un enclos, il y a '+animals+' animaux, uniquement des poules et des lapins.',
        'On compte '+legs+' pattes en tout.'],
      explanation:'Avec seulement des poules, il y aurait '+(2*animals)+' pattes. Chaque lapin en ajoute deux. On calcule ('+
        legs+' − '+(2*animals)+') ÷ 2 = '+target+'.'}
  }
  const mid = start+half
  const candidates = options.filter(n=>n%half===target%half)
  const remain = target%half
  const clues = [target<mid ? 'Je suis plus petit que '+mid+'.' : 'Je suis plus grand que '+(mid-1)+'.']
  if (index===0) clues.push('Je suis l’un de ces deux nombres, '+candidates.join(' ou ')+'.')
  else if (index===1) clues.push('En comptant de '+half+' en '+half+' à partir de '+remain+', on passe par moi.')
  else clues.push(!remain?'Je suis un multiple de '+half+'.':
    'Quand on me partage en groupes de '+half+', il reste '+remain+'.')
  return {options:options.map(String),clues,answer:String(target),initial:[''],
    explanation:'Le deuxième indice garde '+candidates.join(' et ')+'. Le premier permet de choisir '+target+'.'}
}

function quiz(grade,level,random) {
  const {questions} = generate({grade,level,count:level+2,notions:['reperes','sciences']},{},random)
  const items = questions.map(q=>({prompt:q.prompt,answer:q.answer,explanation:q.explanation,options:choicesFor(q,random)}))
  return {items,initial:items.map(()=>'')}
}

export function createGame({grade,level,kind},random=Math.random) {
  const index = grades.indexOf(grade)
  if (index<0 || !Object.hasOwn(games,kind) || !Number.isInteger(level) || !difficulties[level]) {
    throw new RangeError('Partie indisponible')
  }
  let puzzle
  switch (kind) {
    case 'search': puzzle=hiddenWords(index,level,random); break
    case 'crossword': puzzle=crossword(index,level,random); break
    case 'logic': puzzle=logic(index,level,random); break
    case 'riddle': puzzle=riddle(index,level,random); break
    case 'quiz': puzzle=quiz(grade,level,random); break
    default: puzzle=arithmetic(kind,grade,index,level,random)
  }
  return {kind,grade,level,version:1,...puzzle}
}

export function solution(game) {
  switch(game.kind) {
    case 'search': return game.entries.map(()=>'1').concat('')
    case 'logic': case 'crossword': return game.cells.map(i=>game.grid[i])
    case 'memory': return game.cards.map(()=>'pair')
    case 'riddle': return [game.answer]
    case 'paint': return ['0',...game.targets]
    case 'quiz': return game.items.map(q=>String(q.options.indexOf(q.answer)))
    case 'mystery': return game.items.map(q=>q.answer)
  }
}

export function checkGame(game,fields) {
  const expected = solution(game)
  const errors = []
  expected.forEach((value,i)=>{
    if ((game.kind==='paint' && i===0) || (game.kind==='search' && i===expected.length-1)) return
    const answer = fields[i]
    const correct = game.kind==='mystery'
      ? answer.trim() && !/[\p{Cc}\p{Cf}]/u.test(answer) && isCorrect({notion:'nombre',answer:value},answer)
      : value===answer
    if (!correct) errors.push(i)
  })
  return errors
}

// Contrat local pour un futur consommateur. Ni note, ni maîtrise déduite.
export function outcome(id,game,fields) {
  const {kind,grade,level,version} = game
  return {source:'game',id,kind,grade,level,version,solved:checkGame(game,fields).length===0}
}
