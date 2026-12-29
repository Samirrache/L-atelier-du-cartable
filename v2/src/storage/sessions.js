import { requiresListening } from '../content/literacy.js'
import { attemptOf, topicFor } from '../engine/notebook.js'
import { original } from './notebook.js'
import { prepareHomework,resumeHomework } from '../engine/homework.js'
import { startRetry,startSession, transition, sessionView } from '../engine/session.js'
import { conflict } from '../domain/family.js'
import { sessionKey as key, draftKey, validDraft, validStoredDraft, contextOf } from './drafts.js'

function client(read, write, saveDraft, random, profile) {
  // L’autorisation ne survit ni à une nouvelle vue ni à un changement de profil.
  const messages=new WeakMap()
  const heard=new WeakSet()
  function view(record) {
    if (!record) return null
    if (record.value?.version!==1) throw new DOMException('Version de séance inconnue','VersionError')
    const current = {...sessionView(record.value), revision:record.revision}
    if (requiresListening(current.question?.notion)) messages.set(current,record.value.questions[record.value.index].data.passage)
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
      : transition(previous.value,action,input,current.draft,heard.has(token))
    // Le client voit la question suivante uniquement après validation du stockage.
    const saved = await write(previous?.revision ?? 0,session,updated)
    return view({value:session,revision:saved})
  }

  return {
    listening(token) {
      const passage=messages.get(token)
      if (!passage) conflict()
      return {passage,finish:()=>heard.add(token)}
    },
    resume: async () => view(await read()),
    async saveDraft(token,fields,updated,{hints,work}={}) {
      const draft = {id:token.id,revision:token.revision,fields,updated,hints,work}
      if (!validDraft(token,draft)) throw new TypeError('Brouillon invalide')
      await saveDraft({id:draft.id,revision:draft.revision,fields:[...fields],updated,...contextOf(draft)})
    },
    async beginHomework(child,task) {
      if (!profile) conflict()
      const access={activeId:child.id,revision:child.revision}
      const record=await profile.homework(access,{action:'begin',key:task.key,revision:task.revision,restore:resumeHomework})
      return view(record)
    },
    async pauseHomework(child,token) {
      if (!profile || !token.homework) conflict()
      const access={activeId:child.id,revision:child.revision}
      await profile.homework(access,{action:'pause',key:token.homework,revision:token.homeworkRevision,
        sessionRevision:token.revision,updated:token.draft?.updated})
    },
    async releaseHomework(child,token) {
      if (!profile || !token.homework || token.mode!=='assessment') conflict()
      const access={activeId:child.id,revision:child.revision}
      await profile.homework(access,{action:'release',key:token.homework,revision:token.homeworkRevision,
        sessionRevision:token.revision,updated:token.draft?.updated,
        redraw:(plan,history)=>prepareHomework(plan,{key:token.homework},random).prepare(history).session})
    },
    async retry(ref,kind,profileRevision) {
      if (!profile) conflict()
      const previous=await read()
      const archive=await original(profile,ref,profileRevision)
      const q=archive.questions[ref.index]
      if (!topicFor(q)) conflict()
      const session=startRetry(previous?.value,archive,ref.index,kind,crypto.randomUUID(),random)
      const revision=await write(previous?.revision ?? 0,session,undefined,profileRevision)
      return view({value:session,revision})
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
    (revision,session,updated,profileRevision) => {
      const clear = {key:draftKey,updated,profileRevision}
      if (session.status!=='completed') return profile.commitActive(key,revision,session,clear)
      if (session.retry) {
        const attempt=attemptOf(session,revision+1,Date.now())
        return profile.finishActive(key,revision,session,'retry-'+session.id,attempt,clear)
      }
      const {history, ...finished} = session
      // L’ordre transactionnel reste stable si l’horloge de l’appareil change.
      const archive = {...finished,completedAt:Date.now(),sequence:revision+1}
      return profile.finishActive(key,revision,session,'session-'+session.id,archive,clear)
    },
    draft => profile.saveDraft(key,draftKey,draft),
    random,profile,
  )
}

// Une instance par passage en mode invité, sans accès au stockage du navigateur.
export function guestSessions(random,onArchive) {
  let record
  return client(
    () => record,
    (revision,value,updated) => {
      if ((record?.revision ?? 0)!==revision || record?.draft?.updated!==updated) conflict()
      if (value.status==='completed') onArchive?.({...value,completedAt:Date.now(),sequence:revision+1})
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
