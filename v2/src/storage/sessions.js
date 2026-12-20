import { startSession, transition, sessionView } from '../engine/session.js'
import { conflict } from '../domain/family.js'

const key = 'interactive-v1'

function client(read, write, random) {
  function view(record) {
    if (!record) return null
    if (record.value?.version!==1) throw new DOMException('Version de séance inconnue','VersionError')
    return {...sessionView(record.value), revision:record.revision}
  }

  async function change(action, token, input) {
    const {id, revision} = token ?? {}
    const previous = await read()
    const current = view(previous)
    if (action!=='start' && (!current || id!==current.id || revision!==current.revision)) conflict()
    const session = action==='start'
      ? startSession(previous?.value,input,crypto.randomUUID(),random)
      : transition(previous.value,action,input)
    // Le client voit la question suivante uniquement après validation du stockage.
    const saved = await write(previous?.revision ?? 0,session)
    return view({value:session,revision:saved})
  }

  return {
    resume: async () => view(await read()),
    start: options => change('start',null,structuredClone(options)),
    answer: (token,input) => change('answer',token,input),
    next: token => change('next',token),
    abandon: token => change('abandon',token),
  }
}

export function profileSessions(db, profileId, random) {
  const profile = db.forProfile(profileId)
  return client(
    () => profile.readActive(key),
    (revision,session) => {
      if (session.status!=='completed') return profile.commitActive(key,revision,session)
      const {history, ...finished} = session
      return profile.finishActive(key,revision,session,'session-'+session.id,finished)
    },
    random,
  )
}

// Une instance par passage en mode invité, sans accès au stockage du navigateur.
export function guestSessions(random) {
  let record
  return client(
    () => record,
    (revision,value) => {
      if ((record?.revision ?? 0)!==revision) conflict()
      record = {revision:revision+1,value}
      return record.revision
    },
    random,
  )
}
