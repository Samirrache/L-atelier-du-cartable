import { generate } from '../engine/sheet.js'

// La clé conserve la mémoire des questions papier et aucune statistique de réussite.
export const historyKey = 'paper-v1'
export function sheetStore(db) {
  let guestHistory = {}
  return async (profileId, options, random) => {
    if (!profileId) {
      const result = generate(options, guestHistory, random)
      guestHistory = result.history
      return result
    }
    const profile = db.forProfile(profileId)
    for (let attempt=0; attempt<3; attempt++) {
      const previous = await profile.read(historyKey)
      const result = generate(options, previous?.value, random)
      try {
        await profile.commitActive(historyKey, previous?.revision ?? 0, result.history)
        return result
      } catch (error) {
        if (error.name !== 'ConflictError' || attempt === 2) throw error
      }
    }
  }
}
