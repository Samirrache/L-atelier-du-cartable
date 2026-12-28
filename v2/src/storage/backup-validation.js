import { requiresListening } from '../content/literacy.js'
import { hasChoices } from '../content/choices.js'
import { grades,identity } from '../domain/family.js'
import { assignment,resumeHomework } from '../engine/homework.js'
import { projectArchive } from '../engine/progress.js'
import { validAttempt,attemptOf } from '../engine/notebook.js'
import { games,solution,outcome } from '../engine/games.js'
import { modes } from '../engine/session.js'
import { validTime } from '../engine/reviews.js'
import { guided,validWork } from '../engine/work.js'
import { difficulties } from '../content/catalogue.js'
import { isCorrect } from '../engine/answers.js'
import { replayable } from '../engine/replay.js'
import { choices } from './accessibility.js'
import { validKey } from './schema.js'
import { validStoredDraft,sessionKey,draftKey,gameKey,gameDraftKey } from './drafts.js'

function requireData(test) {
  if (!test) throw new DOMException('Données incomplètes ou incompatibles.','DataError')
}
const integer=n=>Number.isSafeInteger(n) && n>=0 && n<Number.MAX_SAFE_INTEGER
const positive=n=>integer(n) && n>0
const object=v=>v && typeof v==='object' && !Array.isArray(v)
const list=(a,max,min=1)=>Array.isArray(a) && a.length>=min && a.length<=max
const text=s=>typeof s==='string' && s.length>0 && s.length<=2048
const equal=(a,b)=>JSON.stringify(a)===JSON.stringify(b)
const active=s=>['feedback','question'].includes(s?.status)

function safeTree(value) {
  if (typeof value==='number') requireData(Number.isFinite(value))
  if (typeof value==='string') requireData(value.length<=8192)
  if (!value || typeof value!=='object') return
  for (const key of Object.keys(value)) {
    requireData(!['__proto__','prototype','constructor'].includes(key) && key.length<=2048)
    safeTree(value[key])
  }
}

function history(value) {
  requireData(object(value))
  let total=0
  for (const [key,n] of Object.entries(value)) {
    requireData(key.startsWith('["') && positive(n))
    total+=n
  }
  requireData(integer(total+100))
}

function validateGame(row) {
  const s=row.value
  requireData(s.mode==='game' && validKey(s.id) && s.id.startsWith('game-') && s.index===0)
  if (s.status==='abandoned') return requireData(equal(s.questions,[]))
  requireData(list(s.questions,1) && ['completed','question'].includes(s.status))
  const [g]=s.questions
  requireData(g.version===1 && Object.hasOwn(games,g.kind) && grades.includes(g.grade) &&
    [0,1,2].includes(g.level) && list(g.initial,200))
  if (['crossword','search','logic'].includes(g.kind)) {
    requireData(positive(g.size) && g.size<=10 && list(g.grid,200) && g.grid.length%g.size===0 &&
      g.grid.every(c=>typeof c==='string' && c.length<=1))
    const cells=a=>list(a,200) && a.every(i=>integer(i) && i<g.grid.length && g.grid[i])
    if (g.kind!=='search') requireData(cells(g.cells))
    if (g.kind!=='logic') requireData(list(g.entries,20) && g.entries.every(e=>
      text(e.word) && text(e.clue) && text(e.letters) && cells(e.cells) && e.cells.map(i=>g.grid[i]).join('')===e.letters))
  } else if (g.kind==='riddle') {
    requireData(list(g.options,12) && g.options.every(text) && g.options.includes(g.answer) && list(g.clues,8) && g.clues.every(text))
  } else if (['quiz','mystery'].includes(g.kind)) {
    requireData(list(g.items,10) && g.items.every(i=>text(i.prompt) && text(i.answer) && text(i.explanation) &&
      (g.kind==='mystery' || list(i.options,10) && i.options.every(text) && i.options.includes(i.answer))))
  } else {
    requireData(list(g.rows,5) && g.rows.every(r=>text(r.expression) && text(r.answer)))
    if (g.kind==='memory') {
      requireData(list(g.cards,10) && g.cards.length===g.rows.length*2)
      g.rows.forEach(({expression,answer},pair)=>{
        const cards=g.cards.filter(c=>c.pair===pair).map(c=>c.text)
        requireData(cards.length===2 && cards.includes(expression) && cards.includes(answer))
      })
    }
    else requireData(list(g.targets,25,25) && g.targets.every(t=>typeof t==='string' && /^[0-4]$/.test(t) && g.rows[t]))
  }
  const fieldsOK=fields=>validStoredDraft(row,{fields,id:s.id,revision:row.revision,writer:'0'.repeat(36),base:0,updated:1})
  requireData(fieldsOK(g.initial) && fieldsOK(solution(g)))
  if (s.status==='completed') requireData(fieldsOK(s.submitted) && equal(s.result,outcome(s.id,g,s.submitted)))
}

function session(s,archiveKey,cache) {
  requireData(s.version===1 && validKey(s.id) && validKey('session-'+s.id) && modes.includes(s.mode) && grades.includes(s.grade) &&
    [0,1,2].includes(s.level) && list(s.questions,100) && list(s.responses,100,0) &&
    list(s.notions,100) && s.notions.every(validKey) && new Set(s.notions).size===s.notions.length && integer(s.index) && s.index<s.questions.length &&
    integer(s.fresh) && s.fresh<=s.index+1 && (!s.review || s.mode!=='assessment'))
  requireData(s.review===undefined || (s.review===true && !s.retry && !s.homework))
  requireData(s.homework===undefined || (validKey(s.homework) && s.homework.startsWith('task-')))
  const complete=s.status==='completed'
  requireData((complete && s.index===s.questions.length-1 || active(s) && !archiveKey && !s.score) &&
    (s.status!=='feedback' || s.mode==='learning' && s.index<s.questions.length-1) &&
    s.responses.length===s.index+Number(s.status!=='question'))
  for (const [i,q] of s.questions.entries()) {
    const multiple=hasChoices(q)
    requireData(q.generator===q.subject+'.'+q.notion && q.difficulty===difficulties[s.level] && q.points===1 && q.grade===s.grade && s.notions.includes(q.notion) &&
      text(q.answer) && text(q.prompt) && text(q.explanation) && text(q.signature) && positive(q.version) &&
      (multiple ? list(q.choices,3,2) && q.choices.every(text) && new Set(q.choices).size===q.choices.length &&
        q.choices.includes(q.answer) : q.choices===undefined) &&
      (!q.visual || object(q.visual) && (q.visual.parts===undefined || positive(q.visual.parts) && q.visual.parts<=100) &&
        (q.visual.n===undefined || positive(q.visual.n) && q.visual.n<=100)))
    if (!complete) {
      requireData(replayable(q,s.level,cache))
      const r=s.responses[i]
      const view={mode:s.mode,question:q}
      if (i<s.responses.length) requireData(typeof r.correct==='boolean' && isCorrect(q,r.answer)===r.correct &&
        (!requiresListening(q.notion) || r.heard===true) && (!multiple || q.choices.includes(r.answer)) &&
        (r.hints===undefined || integer(r.hints) && r.hints<=3) &&
        (r.steps===undefined || guided(view) && validWork(view,r.steps)) &&
        r.earned===Number(r.correct) && !(s.mode==='assessment' && (r.hints || r.steps)))
    }
  }
  if (complete) requireData(projectArchive(archiveKey?s:{...s,retry:undefined},archiveKey ?? 'session-'+s.id))
}

function validateProfile(child,rows,cache,owners) {
  const live=rows.get(sessionKey)
  const sequences=new Set()
  const ids=new Set()
  function own(id) {
    requireData(!owners.has(id) || owners.get(id)===child.id)
    owners.set(id,child.id)
  }
  function reserve(id) {
    own(id)
    requireData(validKey(id) && !ids.has(id))
    ids.add(id)
  }
  const get=key=>rows.get(key)?.value
  function original(a) {
    if (!validKey(a.origin) || !integer(a.index) || !['same','similar'].includes(a.kind)) return false
    const source=get('session-'+a.origin)
    return source?.responses[a.index]?.correct===false && (source.sequence ?? 0)<(a.sequence ?? live?.revision)
  }
  for (const row of rows.values()) {
    const {key,value:v}=row
    if (key==='paper-v1') { history(v); continue }
    requireData(v.version===1 || key===draftKey || key===gameDraftKey)
    if (key.startsWith('session-') || key.startsWith('retry-')) {
      reserve(key.slice(key.indexOf('-')+1))
      requireData(row.revision===1)
      if (key.startsWith('retry-')) requireData(validAttempt(v) && original(v))
      else {
        session(v,key,cache)
        if (v.homework) requireData(get(v.homework)?.status==='done' && get(v.homework).sessionId===v.id)
      }
      if (v.sequence!==undefined) {
        requireData(!sequences.has(v.sequence) && positive(v.sequence) && v.sequence<=live?.revision)
        sequences.add(v.sequence)
      }
    } else if (key===sessionKey) {
      own(v.id)
      history(v.history)
      requireData(validKey(v.id))
      if (v.status==='abandoned') continue
      if (active(v)) reserve(v.id)
      session(v,null,cache)
      if (v.retry!==undefined) {
        requireData(v.mode==='learning' && original(v.retry) && !v.homework && v.questions.length===1)
        const source=get('session-'+v.retry.origin)
        const q=source.questions[v.retry.index]
        requireData(v.grade===source.grade && v.level===source.level && v.questions[0].notion===q.notion &&
          (v.retry.kind==='same')===(v.questions[0].signature===q.signature))
      }
      if (v.status==='completed') {
        if (v.retry) {
          const saved=get('retry-'+v.id)
          requireData(saved && equal(saved,attemptOf(v,row.revision,saved.completedAt)))
        } else {
          const {history:unused,...done}=v
          const {completedAt,sequence,...archived}=get('session-'+v.id)
          requireData(equal(done,archived) && (sequence===undefined || sequence===row.revision))
        }
      } else if (v.homework) requireData(get(v.homework)?.status==='active')
    } else if (key===gameKey) {
      own(v.id)
      validateGame(row)
    }
    else if (key===draftKey || key===gameDraftKey) {
      const current=key===draftKey?live:rows.get(gameKey)
      requireData(current?.value.status==='question' && validStoredDraft(current,v))
    } else if (key.startsWith('task-')) {
      own(key)
      const plan=assignment(v.plan)
      requireData(typeof v.plan.date==='string')
      requireData(validTime(v.createdAt))
      if (['todo','restart','paused'].includes(v.status)) {
        requireData((v.status!=='restart' || v.session.mode==='assessment') && v.session.homework===key && (v.status!=='paused' || v.session.mode!=='assessment'))
        reserve(v.session.id)
        resumeHomework(v.session,{},v.status!=='paused',plan,cache)
        session(v.session,null,cache)
        if (v.draft) requireData(v.status==='paused' && v.session.status==='question' &&
          positive(v.draft.revision) && validStoredDraft({value:v.session,revision:v.draft.revision},v.draft))
      } else {
        const done=v.status==='done'
        const s=done?get('session-'+v.sessionId):live?.value
        requireData((done?validTime(v.completedAt) && v.completedAt===s?.completedAt:v.status==='active' && active(s)) &&
          s?.homework===key && positive(s.homeworkRevision) && s.id===v.sessionId && row.revision===s.homeworkRevision+Number(done) &&
          s.grade===plan.grade && s.mode===plan.mode && s.level===plan.level &&
          equal(s.notions,plan.notions) && s.questions.length===plan.count)
      }
    } else if (key==='accessibility-v1') {
      for (const [name,values] of Object.entries(choices)) requireData(values.includes(v[name]))
    } else if (key==='reward-settings-v1') requireData(typeof v.animation==='boolean' && typeof v.notifications==='boolean')
    else if (key==='speech-v1') requireData([0.6,0.8,1,1.2,1.4].includes(v.rate) && typeof v.voice==='string')
    else if (key==='review-delays-v1') requireData((v.after===undefined || integer(v.after)) &&
      list(v.entries,1000,0) && v.entries.every(e=>grades.includes(e.grade) && validKey(e.notion) && validTime(e.at)))
    else requireData(false)
  }
  requireData((child.progressAfter ?? 0)<=(live?.revision ?? 0))
}

export function validateFamilyData(data) {
  safeTree(data)
  const {family,rows}=data
  requireData(Object.keys(data).length===2 && Object.keys(family).length===2 &&
    Array.isArray(family.children) && Array.isArray(rows))
  const profiles=new Map()
  for (const child of family.children) {
    requireData(validKey(child.id) && !profiles.has(child.id) && positive(child.revision) &&
      typeof child.avatar==='string' && identity(child).name===child.name && (child.previousGrade===undefined || grades.includes(child.previousGrade)) &&
      (child.zone===undefined || ['A','B','C'].includes(child.zone)) &&
      (child.period===undefined || [1,2,3,4,5].includes(child.period)) &&
      (child.suggestions===undefined || typeof child.suggestions==='boolean') &&
      (child.progressAfter===undefined || integer(child.progressAfter)) &&
      (child.previousStarts===undefined || Array.isArray(child.previousStarts) && child.previousStarts.every(integer)))
    profiles.set(child.id,new Map())
  }
  requireData(family.active===null || profiles.has(family.active))
  for (const row of rows) {
    const map=profiles.get(row.profileId)
    requireData(map && validKey(row.key) && positive(row.revision) && object(row.value) && !map.has(row.key))
    map.set(row.key,row)
  }
  const cache=new Map(),owners=new Map()
  for (const child of family.children) validateProfile(child,profiles.get(child.id),cache,owners)
}
