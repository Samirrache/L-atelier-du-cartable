import { vocabulary } from '../content/game-words.js'

export function shuffle(values,random) {
  const result = [...values]
  for (let i=result.length-1;i>0;i--) {
    const j = Math.floor(random()*(i+1))
    const value = result[i]
    result[i] = result[j]
    result[j] = value
  }
  return result
}

const range = n=>Array.from({length:n},(_,i)=>i)
const line = (start,step,length)=>range(length).map(i=>start+step*i)

// Compter les occurrences, y compris dans les directions non prévues.
export function paths(grid,size,letters) {
  const hits = []
  grid.forEach((letter,start)=>{
    if (letter!==letters[0]) return
    for (const dy of [-1,0,1]) for (const dx of [-1,0,1]) {
      if (!dx && !dy) continue
      const end = start%size+dx*(letters.length-1)
      if (end<0 || end>=size) continue
      const path = line(start,dy*size+dx,letters.length)
      if (path.every((cell,i)=>grid[cell]===letters[i])) hits.push(path)
    }
  })
  return hits
}

export function hiddenWords(index,level,random) {
  const words = []
  for (const word of shuffle(vocabulary(index),random)) {
    const reverse = [...word.letters].reverse().join('')
    if (words.some(w=>[word.letters,reverse].some(s=>w.letters.includes(s) || s.includes(w.letters)))) continue
    words.push(word)
    if (words.length===level+2+(index>2?1:0)) break
  }
  const size = Math.max(index===0?5:7,...words.map(w=>w.letters.length))+level
  const directions = level===0 ? [[1,0]] : level===1 ? [[1,0],[0,1]] :
    [[1,0],[0,1],[1,1],[-1,0]]
  // Repli borné sur des lignes disjointes. Le séparateur Q ne figure dans aucun mot.
  for (let attempt=0;attempt<=12;attempt++) {
    const fallback = attempt===12
    const grid = Array(size*size).fill('')
    const rows = shuffle(range(words.length),random).map(i=>2*i)
    const entries = []
    for (const [i,word] of words.entries()) {
      const [dx,dy] = fallback ? [1,0] : directions[i%directions.length]
      const length = word.letters.length
      const candidates = fallback ? [rows[i]*size] : shuffle(range(grid.length),random)
      const start = candidates.find(pos=>{
        const end = pos%size+dx*(length-1)
        return end>=0 && end<size && line(pos,dy*size+dx,length).every(j=>grid[j]==='')
      })
      if (start===undefined) break
      const cells = line(start,dy*size+dx,length)
      cells.forEach((j,k)=>grid[j]=word.letters[k])
      entries.push({...word,cells})
    }
    if (entries.length!==words.length) continue
    const letters = grid.map(ch=>ch || (fallback?'Q':'ABCDEFGHIJKLMNOPQRSTUVWXYZ'[Math.floor(random()*26)]))
    if (entries.every(w=>paths(letters,size,w.letters).length===1)) {
      return {size,grid:letters,entries,initial:entries.map(()=>'').concat('')}
    }
  }
  throw new RangeError('Grille ambiguë')
}

// Un mot horizontal et des mots verticaux espacés. La case commune est
// unique dans le DOM, dans le brouillon et dans la réponse attendue.
export function crossword(index,level,random) {
  const pool = shuffle(vocabulary(index),random)
  const target = (index===0?2:3)+(level===2?1:0)
  for (const main of pool) {
    const crossing = []
    for (let x=0;x<main.letters.length && crossing.length<target-1;x++) {
      const entry = pool.find(w=>w!==main && !crossing.some(c=>c.entry===w) && w.letters.includes(main.letters[x]))
      if (!entry) continue
      crossing.push({entry,x,offset:entry.letters.indexOf(main.letters[x])})
      x++
    }
    if (crossing.length!==target-1) continue
    const y = Math.max(...crossing.map(c=>c.offset))
    const size = main.letters.length
    const height = y+Math.max(...crossing.map(c=>c.entry.letters.length-c.offset))
    const grid = Array(size*height).fill('')
    const entries = [{...main,cells:line(y*size,1,size)},...crossing.map(({entry,x,offset})=>({
      ...entry,cells:line((y-offset)*size+x,size,entry.letters.length),
    }))]
    entries.forEach(w=>w.cells.forEach((j,k)=>grid[j]=w.letters[k]))
    const given = new Set()
    for (const w of entries) {
      if (level===0) given.add(w.cells[0])
      if (level===0 && index<=2) given.add(w.cells.at(-1))
    }
    if (level===1) given.add(entries[0].cells[0])
    // Une lettre donnée à un croisement peut compléter un mot court.
    for (const w of entries) {
      if (w.cells.every(i=>given.has(i))) given.delete(w.cells[1])
    }
    const cells = range(grid.length).filter(j=>grid[j] && !given.has(j))
    return {size,grid,entries,cells,initial:cells.map(()=>'')}
  }
  throw new RangeError('Croisement impossible')
}

// Carré latin. Chaque retrait conserve une solution unique, car la valeur
// enlevée est forcée par sa ligne ou sa colonne dans l’ordre inverse.
export function logic(index,level,random) {
  const size = (index<=2?3:4)+level
  const rows=shuffle(range(size),random), cols=shuffle(range(size),random)
  const symbols=shuffle(range(size).map(i=>String(i+1)),random)
  const grid = rows.flatMap(r=>cols.map(c=>symbols[(r+c)%size]))
  const cells = []
  for (const i of shuffle(range(grid.length),random)) {
    if (cells.length>=size+level*2) break
    if (cells.every(j=>j%size!==i%size) || cells.every(j=>Math.floor(j/size)!==Math.floor(i/size))) cells.push(i)
  }
  cells.sort((a,b)=>a-b)
  return {size,grid,cells,initial:cells.map(()=>'')}
}
