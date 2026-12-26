import assert from 'node:assert/strict'
import { test,expect,vi } from 'vitest'
import { IDBFactory,IDBKeyRange } from 'fake-indexeddb'
import { grades } from '../../src/domain/family.js'
import { seeded } from '../../src/engine/sheet.js'
import { createGame,checkGame,solution,games,outcome } from '../../src/engine/games.js'
import { openStorage } from '../../src/storage/database.js'
import { gameClient } from '../../src/storage/games.js'
import { profileSessions } from '../../src/storage/sessions.js'

// Chercher depuis chaque case dans les huit directions sans appeler paths().
function occurrences({size,grid},word) {
  const starts=[]
  for (let i=0;i<grid.length;i++) {
    if (grid[i]!==word[0]) continue
    for (const x of [-1,0,1]) for (const y of [-1,0,1]) {
      if (!x && !y) continue
      let col=i%size,row=Math.floor(i/size),text=''
      while (col>=0 && col<size && row>=0 && row<size && text.length<word.length) {
        text+=grid[row*size+col]
        row+=y
        col+=x
      }
      if (text===word) starts.push(i)
    }
  }
  return starts
}

// Repartir des seules cases visibles. Énumérer les complétions, arrêt à deux.
function completions({size,grid,cells}) {
  const rows=Array.from({length:size},()=>new Set())
  const cols=rows.map(()=>new Set())
  grid.forEach((digit,i)=>{
    if (cells.includes(i)) return
    rows[Math.floor(i/size)].add(Number(digit))
    cols[i%size].add(Number(digit))
  })
  function visit(j) {
    if (j===cells.length) return 1
    const row=rows[Math.floor(cells[j]/size)], col=cols[cells[j]%size]
    let count=0
    for (let value=1;value<=size && count<2;value++) {
      if (row.has(value) || col.has(value)) continue
      row.add(value)
      col.add(value)
      count+=visit(j+1)
      row.delete(value)
      col.delete(value)
    }
    return count
  }
  return visit(0)
}

const numbers = s=>s.match(/-?\d+/g).map(Number)
function evaluate(s) {
  const [a,b,c,d]=numbers(s)
  if (d!==undefined) return a*(b+c)-d
  if (c!==undefined) return s.startsWith('(')?(a+b)*c:a+b*c
  if (s.includes('×')) return a*b
  return s.includes('−')?a-b:a+b
}

function candidates(g) {
  const [first,last]=g.clues
  const [a,b]=numbers(first), [x,y,z]=numbers(last)
  return g.options.filter(option=>{
    const n=Number(option)
    if (first.includes('billets')) return (a-n)*x+n*y===b
    if (first.includes('animaux')) return 4*n+2*(a-n)===x
    if (first.includes('petit') ? n>=a : n<=a) return false
    if (last.includes('deux nombres')) return n===x || n===y
    return n%x===(z ?? y ?? 0)
  })
}

function verify(g) {
  const {level,kind,grid,size,entries}=g
  switch (kind) {
    case 'logic':
      assert.equal(completions(g),1)
      for (let j=0;j<size;j++) {
        assert.equal(new Set(grid.slice(j*size,(j+1)*size)).size,size)
        assert.equal(new Set(grid.filter((_,i)=>i%size===j)).size,size)
      }
      break
    case 'search':
    case 'crossword':
      assert(size>=3 && size<=10)
      for (const [j,w] of entries.entries()) {
        assert.equal(w.cells.map(i=>grid[i]).join(''),w.letters)
        if (kind==='search') assert.deepEqual(occurrences(g,w.letters),[w.cells[0]])
        else {
          assert(w.clue.length>5)
          assert(w.cells.some(i=>g.cells.includes(i)))
          assert.equal(w.cells[1]-w.cells[0],j===0?1:size)
          if (j) assert.equal(w.cells.filter(i=>entries[0].cells.includes(i)).length,1)
        }
      }
      break
    case 'mystery':
      assert.equal(g.items.length,level+2)
      for (const q of g.items) {
        const [expr,total]=q.prompt.split(' = ')
        assert.equal(evaluate(expr.replace('?',q.answer)),Number(total))
        assert.notEqual(evaluate(expr.replace('?',String(Number(q.answer)+1))),Number(total))
        assert(q.explanation.startsWith(q.prompt.replace('?',q.answer)+'.'))
      }
      break
    case 'memory':
    case 'paint':
      assert.equal(new Set(g.rows.map(q=>q.answer)).size,level+3)
      for (const [i,q] of g.rows.entries()) {
        assert.equal(evaluate(q.expression),Number(q.answer))
        if (kind==='memory') {
          assert.deepEqual(g.cards.filter(card=>card.pair===i).map(card=>card.text).sort(),[q.expression,q.answer].sort())
        } else {
          assert.equal(g.targets.length,25)
          assert(g.targets.includes(String(i)))
        }
      }
      break
    case 'riddle':
      assert.equal(g.options.length,4+level*2)
      assert.deepEqual(candidates(g),[g.answer])
      assert(g.explanation.includes(g.answer))
      break
    case 'quiz':
      assert.equal(new Set(g.items.map(q=>q.prompt)).size,level+2)
      for (const q of g.items) {
        assert(q.options.length>=2 && q.options.includes(q.answer) && q.explanation.length>0)
        assert.equal(new Set(q.options).size,q.options.length)
      }
  }
}

for (const kind of Object.keys(games)) {
  test(kind+' · 9 classes × 3 difficultés × 32 tirages, y compris hasard constant',()=>{
    for (const grade of grades) for (let level=0;level<3;level++) {
      for (let seed=0;seed<32;seed++) {
        const random=seed<2?()=>seed*(1-Number.EPSILON):seeded(seed)
        const g=createGame({kind,grade,level},random)
        verify(g)
        const correct=solution(g)
        assert.equal(correct.length,g.initial.length)
        assert.deepEqual(checkGame(g,correct),[])
        assert(checkGame(g,g.initial).length>0)
        const i=kind==='paint'?1:0
        correct[i]=''
        assert.deepEqual(checkGame(g,correct),[i])
        assert.deepEqual(outcome('partie',g,correct),{source:'game',id:'partie',kind,grade,level,version:1,solved:false})
      }
    }
  },20000)
}

const options={kind:'logic',grade:'CP',level:0}
async function family() {
  vi.stubGlobal('indexedDB',new IDBFactory())
  vi.stubGlobal('IDBKeyRange',IDBKeyRange)
  const db=await openStorage()
  const {active:id,children:[child]}=await db.change({type:'create',name:'Pluie',grade:'CP',avatar:'fox'})
  const profile=db.forProfile(id)
  return {db,id,child,profile,client:gameClient(profile,seeded(5))}
}

test('saisie invalide, version et paramètres inconnus, solution partielle',async()=>{
  for (const patch of [{kind:'toString'},{level:3},{grade:'PS'}]) {
    expect(()=>createGame({...options,...patch})).toThrow(RangeError)
  }
  const {client,profile}=await family()
  const v=await client.start({...options,kind:'memory'})
  const fields=[...v.question.initial]
  fields[0]='pair'
  await expect(client.saveDraft(v,fields,1)).rejects.toThrow(TypeError)
  expect((await client.resume()).draft).toBeUndefined()
  expect((await client.finish(v)).result.solved).toBe(false)
  await profile.commitActive('game-v1',2,{version:2,mode:'game'})
  await expect(client.resume()).rejects.toMatchObject({name:'VersionError'})
  expect((await profile.read('game-v1')).value.version).toBe(2)
})

test('les jeux ne modifient ni les étapes, ni la note, ni l’archive de la séance',async()=>{
  const {db,id,profile,client}=await family()
  const school=profileSessions(db,id,()=>0)
  const session=await school.start({grade:'CP',level:0,mode:'practice',notions:['trajet'],count:1})
  const work=['nombre final','5 enfants','− puis +','5 − 1 = 3','4 + 2 = 6']
  await school.saveDraft(session,['6'],21,{hints:2,work})
  const previous=await school.resume()
  const v=await client.start(options)
  await client.saveDraft(v,solution(v.question),25)
  const end=await client.finish(await client.resume())
  expect(end.result.solved).toBe(true)
  expect(await school.resume()).toEqual(previous)
  const final=await school.answer(previous,'6')
  expect(final.corrections[0]).toMatchObject({steps:work,hints:2,earned:1})
  const archive=await profile.read('session-'+session.id)
  await client.abandon(await client.start(options,end))
  expect(await profile.read('session-'+session.id)).toEqual(archive)
  expect(await school.resume()).toEqual(final)
})

test('écritures périmées, relais tardif, validation concurrente et effacement du profil',async()=>{
  const {db,id,child,client}=await family()
  const other=gameClient((await openStorage()).forProfile(id))
  const v=await client.start(options)
  const stale=await other.resume()
  const answers=solution(v.question)
  const conflict={name:'ConflictError'}
  await client.saveDraft(v,answers,11)
  await client.saveDraft(v,answers,11)
  await expect(other.saveDraft(stale,v.question.initial,12)).rejects.toMatchObject(conflict)
  await expect(other.abandon(stale)).rejects.toMatchObject(conflict)
  const current=await other.resume()
  const ends=await Promise.allSettled([client.finish(current),other.finish(current)])
  expect(ends.filter(e=>e.status==='fulfilled')).toHaveLength(1)
  await expect(client.saveDraft(v,answers,13)).rejects.toMatchObject(conflict)
  const fresh=await client.start(options,await client.resume())
  await db.change({...child,type:'delete'})
  await expect(client.saveDraft(fresh,solution(fresh.question),15)).rejects.toMatchObject(conflict)
  await expect(other.resume()).rejects.toMatchObject(conflict)
})

test('un échec de sauvegarde garde le dernier état confirmé et permet de réessayer',async()=>{
  const {client,profile}=await family()
  const v=await client.start(options)
  const answers=solution(v.question)
  await client.saveDraft(v,v.question.initial,11)
  vi.spyOn(profile,'saveDraft').mockRejectedValueOnce(new DOMException('Plein','QuotaExceededError'))
  await expect(client.saveDraft(v,answers,12)).rejects.toMatchObject({name:'QuotaExceededError'})
  expect((await client.resume()).draft.fields).toEqual(v.question.initial)
  await client.saveDraft(v,answers,12)
  expect((await client.resume()).draft.fields).toEqual(answers)
})
