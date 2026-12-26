import { interactiveCatalogue } from '../content/activities.js'
import { bank } from './sheet.js'
import { observations,progress,proposal,sample } from './progress.js'

// Décrire seulement un écart observable. Une réponse seule ne révèle pas
// le raisonnement de l’enfant, même si elle ressemble à une autre opération.
export function category({notion,submitted,correct}) {
  if (correct) return null
  if (notion==='somme' && /^(?:\d+\s*\/|\/\s*\d+)$/.test(submitted)) return 'incomplete'
  if (['addition','soustraction','produit','complement','decimaux','pose','relatifs'].includes(notion)
      && /^[+-]?\d+([.,]\d+)?$/.test(submitted)) return 'calculation'
  return null
}

const recurrence=Object.freeze({sessions:2,distinct:2})
export const recurring=(sessions,signatures)=>sessions.size>=recurrence.sessions && signatures.size>=recurrence.distinct

const address=({id,index})=>JSON.stringify([id,index])
const topicKey=a=>JSON.stringify([a.grade,a.subject,a.notion])
const groupKey=a=>JSON.stringify([a.grade,a.subject,a.notion,a.level])

// Rejouer les clôtures datées dans l’ordre transactionnel. Les preuves d’un
// palier ne traversent pas un changement de difficulté. Un retrait reste
// acquis même si une autre erreur survient ensuite.
export function milestones(rows) {
  const current=new Map(), cutoffs=new Map()
  for (let i=rows.length-1;i>=0;) {
    const last=rows[i]
    if (!last.sequence) { i--; continue }
    const touched=new Map()
    while (i>=0 && rows[i].id===last.id) {
      const a=rows[i--]
      const key=topicKey(a)
      if (current.get(key)?.level!==a.level) current.set(key,{level:a.level,prior:[]})
      if (a.hints || a.guided) continue
      if (!touched.has(key)) touched.set(key,[])
      touched.get(key).push(a)
    }
    for (const [key,answers] of touched) {
      const window=current.get(key)
      const candidates=answers.reverse().concat(window.prior)
      const recent=sample(candidates)
      if (recent.state==='consolidated') {
        const group=groupKey(answers[0])
        if (!cutoffs.has(group)) cutoffs.set(group,[])
        const dates=cutoffs.get(group)
        if (!dates.length || recent.last>dates.at(-1).before) {
          dates.push({before:recent.last,at:last.sequence})
        }
      }
      // Cinq signatures distinctes au plus sont utiles à la séance suivante.
      const signatures=new Set()
      window.prior=[]
      for (const a of candidates) {
        if (signatures.has(a.signature)) continue
        signatures.add(a.signature)
        window.prior.push(a)
        if (signatures.size===proposal.sample) break
      }
    }
  }
  return cutoffs
}

// Projection à la demande, sans conserver de copie des réponses ou textes.
export function notebook(source,report=progress(source)) {
  const rows=[...observations(report)].sort((a,b)=>
    (b.sequence ?? 0)-(a.sequence ?? 0) || b.index-a.index)
  const cutoffs=milestones(rows)
  const groups=new Map(), errors=new Map()
  for (const a of rows) {
    const key=groupKey(a)
    if (!groups.has(key)) groups.set(key,{grade:a.grade,level:a.level,subject:a.subject,
      skill:a.skill,notion:a.notion,failed:0,total:0,autonomous:0,assisted:0,
      sessions:new Set(),signatures:new Set(),last:a.sequence?a:null,attempts:[]})
    const group=groups.get(key)
    group.total++
    if (a.correct) {
      if (a.hints || a.guided) group.assisted++
      else group.autonomous++
      continue
    }
    group.failed++
    // Parcours décroissant des erreurs. Conserver la première clôture qui a
    // effectivement retiré cette erreur, sans la confondre avec sa fenêtre.
    const dates=cutoffs.get(key)
    while (dates?.length>1 && dates.at(-2).before>a.sequence) dates.pop()
    const resolved=Boolean(a.sequence && dates?.at(-1).before>a.sequence)
    const resolvedAt=resolved?dates.at(-1).at:undefined
    if (!resolved && a.sequence) {
      group.sessions.add(a.id)
      group.signatures.add(a.signature)
    }
    errors.set(address(a),{...a,resolved,resolvedAt,group,attempts:[]})
  }
  for (const group of groups.values()) {
    group.recurring=recurring(group.sessions,group.signatures)
  }
  // Une clôture a une séquence unique, partagée avec les séances scolaires.
  // Une trace du carnet ne peut ni remplacer ni invalider un résultat scolaire.
  let skipped=report.skipped
  const reserved=new Set(source.rows.map(row=>row?.sequence))
  const previous=new Set(report.history.filter(s=>s.previous).map(s=>s.id))
  const conflicts=new Set(), trials=[]
  for (const attempt of source.attempts ?? []) {
    if (!validAttempt(attempt)) { skipped++; continue }
    if (attempt.sequence<=(source.after ?? 0) || previous.has(attempt.origin)) continue
    if (reserved.has(attempt.sequence)) conflicts.add(attempt.sequence)
    reserved.add(attempt.sequence)
    trials.push(attempt)
  }
  for (const attempt of trials.sort((a,b)=>b.sequence-a.sequence)) {
    const item=errors.get(address({id:attempt.origin,index:attempt.index}))
    if (conflicts.has(attempt.sequence) || !item || attempt.sequence<=(item.sequence ?? 0)) {
      skipped++
      continue
    }
    item.attempts.push(attempt)
    item.group.attempts.push(attempt)
  }
  return {items:[...errors.values()],groups:[...groups.values()],skipped,after:report.after}
}

export function topicFor(item) {
  return interactiveCatalogue(item.grade).find(t=>t.status==='disponible' &&
    t.subject===item.subject && t.id===item.notion)
}

export function hasVariant(item) {
  const topic=topicFor(item)
  return Boolean(topic && bank(topic,item.level).some(q=>q.signature!==item.signature))
}

export function attemptOf(session,sequence,completedAt) {
  const [r]=session.responses
  return {version:1,...session.retry,sequence,completedAt,correct:r.correct,
    helped:Boolean(r.hints || r.steps?.some(t=>t.trim()))}
}

export function validAttempt(a) {
  return a?.version===1 && typeof a.origin==='string' && a.origin.length>0 &&
    Number.isSafeInteger(a.index) && a.index>=0 && a.index<100 &&
    ['same','similar'].includes(a.kind) && typeof a.correct==='boolean' &&
    typeof a.helped==='boolean' && Number.isSafeInteger(a.sequence) && a.sequence>0 &&
    Number.isSafeInteger(a.completedAt) && a.completedAt>=0 && a.completedAt<=8640000000000000
}
