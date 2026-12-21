import { projectArchive } from '../engine/progress.js'
import { sessionView } from '../engine/session.js'

export async function readProgress(profile) {
  return profile.archives(projectArchive)
}

export async function readCorrections(profile,id) {
  const key='session-'+id
  const record=await profile.readActive(key)
  if (!projectArchive(record?.value,key)) throw new DOMException('Archive incompatible','VersionError')
  return sessionView(record.value)
}
