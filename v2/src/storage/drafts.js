import { validWork, composed } from '../engine/work.js'

export function contextOf({hints,work}) {
  return {...(hints!==undefined && {hints}), ...(work!==undefined && {work:[...work]})}
}

export const sessionKey = 'interactive-v1'
export const draftKey = 'interactive-draft-v1'

export function validStoredDraft(record,draft) {
  const {id,mode,questions,index} = record.value
  return validDraft({id,mode,revision:record.revision,question:questions[index]},draft)
}

export function validDraft(view, draft) {
  const {fields,updated,id,revision} = draft
  const q = view.question
  if (!q || id!==view.id || revision!==view.revision || !Number.isSafeInteger(updated) || updated<1 ||
      !Array.isArray(fields)) return false
  if (view.mode==='game') {
    return typeof draft.writer==='string' && /^[a-f0-9-]{36}$/.test(draft.writer) &&
      Number.isSafeInteger(draft.base) && draft.base>=0 && validBoard(q,fields)
  }
  if (fields.length!==(q.notion==='division'?2:1)) return false
  for (const text of fields) {
    if (typeof text!=='string' || text.length>(q.notion==='division'?12:256) ||
        /[\p{Cc}\p{Cf}]/u.test(text)) return false
  }
  const {hints=0,work=[]} = draft
  if (!Number.isInteger(hints) || hints<0 || hints>3 || (hints && !['learning','practice'].includes(view.mode)) ||
      !validWork(view,work)) return false
  if (work.length && (composed(q.notion,work) ?? fields[0])!==fields[0]) return false
  return !q.choices || q.choices.includes(fields[0]) || (hints>0 && fields[0]==='')
}

export const gameKey = 'game-v1'
export const gameDraftKey = 'game-draft-v1'

// Même validation pour le formulaire, la transaction et le relais de fermeture.
function validBoard(game,fields) {
  if (fields.length!==game.initial.length || !fields.every(s=>typeof s==='string')) return false
  const option = (s,size)=>s==='' || (/^(0|[1-9]\d?)$/.test(s) && Number(s)<size)
  switch (game.kind) {
    case 'logic': return fields.every(s=>s==='' || (/^[1-6]$/.test(s) && Number(s)<=game.size))
    case 'crossword': return fields.every(s=>/^[A-Z]?$/.test(s))
    case 'mystery': return fields.every(s=>s.length<=16 && !/[\p{Cc}\p{Cf}]/u.test(s))
    case 'riddle': return fields[0]==='' || game.options.includes(fields[0])
    case 'quiz': return fields.every((s,i)=>option(s,game.items[i].options.length))
    case 'paint': return fields[0]!=='' && fields.every(s=>option(s,game.rows.length))
    case 'search': return fields.slice(0,-1).every(s=>s==='' || s==='1') && option(fields.at(-1),game.grid.length)
    case 'memory': return fields.every((s,i)=>s==='' || s==='up' ||
      (s==='pair' && game.cards.every((card,j)=>card.pair!==game.cards[i].pair || fields[j]==='pair'))) &&
      fields.filter(s=>s==='up').length<=2
    default: return false
  }
}
