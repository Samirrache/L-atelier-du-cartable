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
      !Array.isArray(fields) || fields.length!==(q.notion==='division'?2:1)) return false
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
