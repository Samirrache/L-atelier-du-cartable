export const sessionKey = 'interactive-v1'
export const draftKey = 'interactive-draft-v1'

export function validDraft(view, draft) {
  const {fields,updated,id,revision} = draft
  const q = view.question
  if (!q || id!==view.id || revision!==view.revision || !Number.isSafeInteger(updated) || updated<1 ||
      !Array.isArray(fields) || fields.length!==(q.notion==='division'?2:1)) return false
  for (const text of fields) {
    if (typeof text!=='string' || text.length>(q.notion==='division'?12:256) ||
        /[\p{Cc}\p{Cf}]/u.test(text)) return false
  }
  return !q.choices || q.choices.includes(fields[0])
}
