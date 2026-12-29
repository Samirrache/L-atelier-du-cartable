import { rewards, rewardRow } from '../engine/rewards.js'

const key='reward-settings-v1'
const defaults=()=>({version:1,notifications:true,animation:true})

export function rewardCollection(profile,child) {
  // Une nouvelle instance à chaque entrée en mode invité. Ne conserver que
  // les observations nécessaires, sans énoncé ni champ saisi par l'enfant.
  const rows=[]
  let guest=defaults()
  async function preferences() {
    if (!profile) return {value:guest}
    const record=await profile.readActive(key)
    if (!record) return {revision:0,value:defaults()}
    const {value}=record
    if (value?.version!==1 || typeof value.animation!=='boolean' || typeof value.notifications!=='boolean') {
      throw new DOMException('Réglages incompatibles','VersionError')
    }
    return record
  }
  return {
    remember(session) {
      if (profile) return
      const row=rewardRow(session,'session-'+session.id)
      if (row) rows.push(row)
    },
    async list() {
      if (!profile) return rewards({rows})
      const source=await profile.archives(rewardRow,undefined,{revision:child.revision,collection:true})
      return rewards(source,child.previousStarts)
    },
    preferences,
    async change(record,option,enabled) {
      if (!['animation','notifications'].includes(option) || typeof enabled!=='boolean') throw new TypeError()
      const value={...record.value,[option]:enabled}
      if (!profile) {
        guest=value
        return {value}
      }
      const revision=await profile.commitActive(key,record.revision,value)
      return {value,revision}
    },
  }
}
