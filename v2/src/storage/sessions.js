import { startSession, transition, sessionView } from '../engine/session.js'
import { conflict } from '../domain/family.js'
import { sessionKey as key, draftKey, validDraft, validStoredDraft, contextOf } from './drafts.js'

function client(read, write, saveDraft, random) {
  function view(record) {
    if (!record) return null
    if (record.value?.version!==1) throw new DOMException('Version de séance inconnue','VersionError')
    const current = {...sessionView(record.value), revision:record.revision}
    if (record.draft && validDraft(current,record.draft)) {
      current.draft = {fields:[...record.draft.fields],updated:record.draft.updated,...contextOf(record.draft)}
    }
    return current
  }

  async function change(action, token, input) {
    const {id, revision} = token ?? {}
    const previous = await read()
    const current = view(previous)
    if (action!=='start' && (!current || id!==current.id || revision!==current.revision)) conflict()
    const updated = token?.draft?.updated
    if (previous?.draft?.updated!==updated) conflict()
    const session = action==='start'
      ? startSession(previous?.value,input,crypto.randomUUID(),random)
      : transition(previous.value,action,input,current.draft)
    // Le client voit la question suivante uniquement après validation du stockage.
    const saved = await write(previous?.revision ?? 0,session,updated)
    return view({value:session,revision:saved})
  }

  return {
    resume: async () => view(await read()),
    async saveDraft(token,fields,updated,{hints,work}={}) {
      const draft = {id:token.id,revision:token.revision,fields,updated,hints,work}
      if (!validDraft(token,draft)) throw new TypeError('Brouillon invalide')
      await saveDraft({id:draft.id,revision:draft.revision,fields:[...fields],updated,...contextOf(draft)})
    },
    start: options => change('start',null,structuredClone(options)),
    answer: (token,input) => change('answer',token,input),
    next: token => change('next',token),
    abandon: token => change('abandon',token),
  }
}

export function profileSessions(db, profileId, random) {
  const profile = db.forProfile(profileId)
  return client(
    () => profile.readActive(key,draftKey),
    (revision,session,updated) => {
      const clear = {key:draftKey,updated}
      if (session.status!=='completed') return profile.commitActive(key,revision,session,clear)
      const {history, ...finished} = session
      // L’ordre transactionnel reste stable si l’horloge de l’appareil change.
      const archive = {...finished,completedAt:Date.now(),sequence:revision+1}
      return profile.finishActive(key,revision,session,'session-'+session.id,archive,clear)
    },
    draft => profile.saveDraft(key,draftKey,draft),
    random,
  )
}

// Une instance par passage en mode invité, sans accès au stockage du navigateur.
export function guestSessions(random) {
  let record
  return client(
    () => record,
    (revision,value,updated) => {
      if ((record?.revision ?? 0)!==revision || record?.draft?.updated!==updated) conflict()
      record = {revision:revision+1,value}
      return record.revision
    },
    draft => {
      if (record?.revision!==draft.revision || record.value.id!==draft.id ||
          record.value.status!=='question' || record.draft?.updated>=draft.updated ||
          (record.draft?.hints ?? 0)>(draft.hints ?? 0) || (record.draft?.work && !draft.work?.length)) conflict()
      if (!validStoredDraft(record,draft)) throw new TypeError('Brouillon incompatible avec la séance')
      record.draft = structuredClone(draft)
    },
    random,
  )
}
