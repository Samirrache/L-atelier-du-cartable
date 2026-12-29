import { replayable,outsideRange } from '../engine/replay.js'
import { notebook } from '../engine/notebook.js'
import { projectArchive } from '../engine/progress.js'
import { sessionView } from '../engine/session.js'
import { conflict } from '../domain/family.js'

export async function readNotebook(profile,revision) {
  const source=await profile.archives(projectArchive,undefined,{revision})
  if (source.blocked) return {blocked:source.blocked}
  return notebook(source)
}

// Recontrôler la séance active et la révision du profil à chaque ouverture.
// Le contenu original ne transite pas par la liste ni par l’URL.
export async function original(profile,{id,index},revision) {
  if (!Number.isSafeInteger(revision)) conflict()
  const key='session-'+id
  const record=await profile.original(key,revision)
  const row=projectArchive(record?.value,key)
  if (!row || !Number.isSafeInteger(index) || row.answers[index]?.correct!==false) conflict()
  return record.value
}

export async function readMistake(profile,ref,revision) {
  const archive=await original(profile,ref,revision)
  return {...sessionView(archive).corrections[ref.index],
    outsideRange:outsideRange(archive.questions[ref.index]),
    replayable:replayable(archive.questions[ref.index],archive.level)}
}
