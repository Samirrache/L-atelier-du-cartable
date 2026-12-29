import { conflict } from '../domain/family.js'
import { createGame, outcome } from '../engine/games.js'
import { gameKey, gameDraftKey, validStoredDraft } from './drafts.js'

// Une seule partie active, indépendante de la séance scolaire. La dernière
// partie terminée reste consultable jusqu’au prochain départ.
export function gameClient(profile,random=Math.random) {
  let memory
  async function read() {
    const record = profile ? await profile.readActive(gameKey,gameDraftKey) : memory
    if (record && (record.value.version!==1 || record.value.mode!=='game' ||
        (record.draft && !validStoredDraft(record,record.draft)))) {
      throw new DOMException('Version de partie inconnue','VersionError')
    }
    return record
  }
  function view(record) {
    if (!record) return null
    const {revision,value,draft} = record
    const {id,status,questions,result,submitted} = value
    return {revision,id,status,mode:'game',question:structuredClone(questions[0]),
      result:structuredClone(result),submitted:structuredClone(submitted),
      lineage:{writer:crypto.randomUUID(),base:draft?.updated ?? 0},
      ...(draft && {draft:{updated:draft.updated,fields:[...draft.fields]}})}
  }
  async function write(previous,value) {
    const revision = previous?.revision ?? 0
    const updated = previous?.draft?.updated
    if (profile) await profile.commitActive(gameKey,revision,value,{key:gameDraftKey,updated})
    else {
      if (memory!==previous) conflict()
      memory = {revision:revision+1,value}
    }
    return view({revision:revision+1,value})
  }
  async function close(token,abandon) {
    const previous = await read()
    if (previous?.value.status!=='question' || previous.value.id!==token.id ||
        previous.revision!==token.revision || previous.draft?.updated!==token.draft?.updated) conflict()
    const {id,questions} = previous.value
    const base = {version:1,mode:'game',id,index:0}
    if (abandon) return write(previous,{...base,questions:[],status:'abandoned'})
    const submitted = previous.draft?.fields ?? questions[0].initial
    return write(previous,{...base,status:'completed',questions,submitted,
      result:outcome(id,questions[0],submitted)})
  }
  return {
    resume:async()=>view(await read()),
    async start(options,token) {
      const previous = await read()
      if (previous?.value.status==='question' || previous?.revision!==token?.revision) conflict()
      const game = createGame(options,random)
      return write(previous,{version:1,mode:'game',id:'game-'+crypto.randomUUID(),status:'question',
        questions:[game],index:0})
    },
    async saveDraft(token,fields,updated) {
      const draft = {id:token.id,revision:token.revision,fields:[...fields],updated,...token.lineage}
      if (profile) return profile.saveDraft(gameKey,gameDraftKey,draft)
      if (!memory || memory.value.status!=='question' || memory.draft?.updated>=updated ||
          !validStoredDraft(memory,draft)) conflict()
      memory = {...memory,draft}
    },
    finish:token=>close(token,false),
    abandon:token=>close(token,true),
  }
}
