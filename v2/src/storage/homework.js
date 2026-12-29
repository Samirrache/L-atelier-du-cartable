import { conflict } from '../domain/family.js'
import { validKey,storeName } from './schema.js'
import { sessionKey,draftKey,validStoredDraft } from './drafts.js'

const taskKey=key=>validKey(key) && key.startsWith('task-')
const current=s=>['question','feedback'].includes(s?.status)
const editable=({status})=>status==='todo'
const assessment=s=>current(s) && s.mode==='assessment'
const childActions=['begin','pause','release']
const validStamp=value=>Number.isSafeInteger(value) && value>=0 && value<=8640000000000000
function supported({key,revision,value}) {
  const plan=value?.plan
  return taskKey(key) && Number.isSafeInteger(revision) && revision>0 &&
    value?.version===1 && ['todo','active','paused','restart','done'].includes(value.status) &&
    validStamp(value.createdAt) && (value.status!=='done' || validStamp(value.completedAt)) &&
    typeof plan?.date==='string' && Array.isArray(plan.notions)
}

// Appelée dans la transaction qui crée l'unique archive scolaire. Une tâche
// terminée conserve seulement le lien vers son résultat et ses paramètres.
export function finishHomework(store,profileId,session,fail) {
  const key=session.homework
  if (!taskKey(key)) conflict()
  const request=store.get([profileId,key])
  request.onsuccess=()=>{
    try {
      const record=request.result
      const task=record?.value
      if (task?.version!==1 || task.status!=='active' || task.sessionId!==session.id ||
          record.revision!==session.homeworkRevision) conflict()
      const value={...task,status:'done',completedAt:session.completedAt}
      store.put({...record,revision:record.revision+1,value})
    } catch(error) { fail(error) }
  }
}

function summary({key,revision,value}) {
  const {plan,status,createdAt,completedAt}=value
  return {key,revision,plan,status,createdAt,completedAt}
}

// La famille, le devoir et la séance sont vérifiés sous le même verrou.
// Ni le sélecteur parental ni une URL ne changent le profil actif.
export function homework(db,profileId,access,command) {
  const {activeId,revision,parent,protection}=access
  const {action,key}=command
  const reading=['list','result','paper'].includes(action)
  return new Promise((resolve,reject)=>{
    const tx=db.transaction(['family',storeName],reading?'readonly':'readwrite')
    const store=tx.objectStore(storeName)
    let result,failure
    tx.oncomplete=()=>resolve(result)
    tx.onabort=()=>reject(failure ?? tx.error ?? new DOMException('Données remplacées','ConflictError'))
    function guard(operation) {
      return ()=>{
        try { operation() }
        catch (error) { failure=error; tx.abort() }
      }
    }
    const family=tx.objectStore('family').get('local')
    family.onsuccess=guard(()=>{
      const state=family.result
      const child=state?.children.find(item=>item.id===profileId)
      if (!child || child.revision!==revision || !activeId || state.active!==activeId) conflict()
      if (parent===true) {
        if (state.lock?.id!==protection || childActions.includes(action)) conflict()
      } else if (activeId!==profileId || action!=='list' && !childActions.includes(action)) conflict()
      const active=store.get([profileId,sessionKey])
      // Le sélecteur d'enfant ne permet pas de contourner l'évaluation
      // en cours sur le profil actif en ouvrant le corrigé d'un autre.
      const owner=reading && parent && activeId!==profileId?store.get([activeId,sessionKey]):null
      const exam=()=>assessment(active.result?.value) || assessment(owner?.result?.value)
      const draft=childActions.includes(action)?store.get([profileId,draftKey]):null
      if (action==='list') {
        const records=store.getAll(IDBKeyRange.bound([profileId,'task-'],[profileId,'task.'],false,true))
        records.onsuccess=guard(()=>{
          const tasks=records.result.filter(supported)
          const session=active.result?.value
          result={tasks:tasks.map(summary),skipped:records.result.length-tasks.length,
            busy:current(session),exam:exam()}
        })
        return
      }
      if (!taskKey(key)) conflict()
      const request=store.get([profileId,key])
      request.onsuccess=guard(()=>{
        const record=request.result
        const task=record?.value
        const previous=active.result
        const live=previous?.value
        const saved=draft?.result?.value
        const update=value=>store.put({profileId,key,revision:(record?.revision ?? 0)+1,value})
        if (action==='create') {
          if (record) conflict()
        } else if (task?.version!==1 || record.revision!==command.revision) conflict()
        if (action==='create' || action==='edit') {
          if (task && !editable(task)) conflict()
          const {plan,session}=command.prepare(live?.history ?? {},task)
          update({version:1,plan,createdAt:task?.createdAt ?? Date.now(),status:'todo',session})
          return
        }
        if (action==='remove') {
          if (!editable(task)) conflict()
          store.delete([profileId,key])
          return
        }
        if (action==='paper' || action==='result') {
          if (exam()) conflict()
          if (action==='paper' && editable(task)) {
            result=task.session.questions
            return
          }
          if (task.status!=='done' || !validKey('session-'+task.sessionId)) conflict()
          const archive=store.get([profileId,'session-'+task.sessionId])
          archive.onsuccess=guard(()=>{
            const completed=archive.result?.value
            if (completed?.homework!==key || completed.id!==task.sessionId || completed.status!=='completed') conflict()
            result=action==='paper'?completed.questions:completed
          })
          return
        }
        if (previous && live?.version!==1) conflict()
        const revision=(previous?.revision ?? 0)+1
        if (!Number.isSafeInteger(revision)) conflict()
        function replace(value,writing) {
          const next={profileId,key:sessionKey,revision,value}
          store.put(next)
          if (writing) {
            const restored={...writing,revision}
            if (!validStoredDraft(next,restored)) conflict()
            store.put({profileId,key:draftKey,revision:1,value:restored})
            next.draft=restored
          } else store.delete([profileId,draftKey])
          result=next
        }
        if (action==='pause' || action==='release') {
          if (task.status!=='active' || !current(live) || live.homework!==key || task.sessionId!==live.id ||
              previous.revision!==command.sessionRevision || saved?.updated!==command.updated ||
              (saved && !validStoredDraft(previous,saved))) conflict()
          const {history,...session}=live
          // Une évaluation en pause garde le verrou scolaire. Seul un abandon
          // confirmé libère le créneau et prépare un autre tirage sans note.
          if (action==='release') {
            if (live.mode!=='assessment') conflict()
            const replacement=command.redraw(task.plan,history)
            update({...task,status:'restart',session:replacement})
          } else {
            if (live.mode==='assessment') conflict()
            update({...task,status:'paused',session,draft:saved})
          }
          // Libérer le créneau interactif sans archiver de résultat ni perdre la saisie.
          replace({id:live.id,version:1,status:'abandoned',history})
          return
        }
        if (action!=='begin') conflict()
        if (task.status==='active') {
          if (!current(live) || live.homework!==key || task.sessionId!==live.id) conflict()
          result={...previous,draft:saved}
          return
        }
        if (!['paused','todo','restart'].includes(task.status) || current(live) || saved) conflict()
        const {session,draft:writing,...metadata}=task
        if (!current(session) || session.homework!==key || session.version!==1 ||
            !validKey('session-'+session.id) || (task.status==='paused' && session.mode==='assessment')) conflict()
        const next=command.restore(session,live?.history ?? {},task.status!=='paused',task.plan)
        next.homeworkRevision=record.revision+1
        update({...metadata,status:'active',sessionId:next.id})
        replace(next,writing)
      })
    })
  })
}
