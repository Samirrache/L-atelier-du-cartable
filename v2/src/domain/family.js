import { setCalendar } from './periods.js'

export const grades = ['CP', 'CE1', 'CE2', 'CM1', 'CM2', '6e', '5e', '4e', '3e']
export const avatars = {
  lion: 'Lion', fox: 'Renard', panda: 'Panda', koala: 'Koala',
  'rabbit-face': 'Lapin', frog: 'Grenouille', owl: 'Hibou', unicorn: 'Licorne',
}

export function identity({ name, grade, avatar }) {
  const clean = name.trim().normalize('NFC')
  if (!clean || clean.length > 32 || /[\p{Cc}\p{Cf}]/u.test(clean) ||
      !grades.includes(grade) || !Object.hasOwn(avatars, avatar)) {
    throw new TypeError('Profil invalide')
  }
  return { name: clean, grade, avatar }
}

export function conflict() {
  throw new DOMException('État modifié', 'ConflictError')
}

// Les vérifications sont faites sur la dernière version lue DANS la transaction.
export function applyChange(state, command) {
  const { type, id, revision, protection } = command
  const child = state.children.find(item => item.id === id)
  if (type !== 'select' && protection !== state.lock?.id) conflict()
  switch (type) {
    case 'create': {
      const next = { ...identity(command), id: 'child-' + crypto.randomUUID(), revision: 1 }
      state.children.push(next)
      state.active = next.id
      break
    }
    case 'select':
      if (!child) conflict()
      state.active = id
      break
    case 'calendar':
      if (!child || state.active!==id || revision!==child.revision) conflict()
      setCalendar(child,command)
      child.revision++
      break
    case 'personalization':
      if (!child || state.active!==id || revision!==child.revision) conflict()
      if (typeof command.enabled!=='boolean') throw new TypeError('Préférence invalide')
      if (command.enabled) delete child.suggestions
      else child.suggestions=false
      child.revision++
      break
    case 'restartProgress':
      if (!child || state.active!==id || revision!==child.revision) conflict()
      child.revision++
      break
    case 'edit':
    case 'delete':
      if (!child || revision !== child.revision) conflict()
      if (type === 'edit') {
        const updated=identity(command)
        if (updated.grade!==child.grade) {
          child.previousGrade=child.grade
          delete child.period
        }
        Object.assign(child,updated,{revision:revision+1})
      }
      else {
        state.children = state.children.filter(item => item !== child)
        if (state.active === id) state.active = null
      }
      break
    case 'lock':
      state.lock = command.lock
      break
    case 'attempt':
      if (!state.lock || state.lock.failures !== command.failures || Date.now() < state.lock.until) conflict()
      if (command.success) {
        if (command.recovery) state.lock = null
        else Object.assign(state.lock, { failures: 0, until: 0 })
      } else {
        const failures = ++state.lock.failures
        state.lock.until = Date.now() + Math.min(300, 2 ** (failures - 1)) * 1000
      }
      break
    default: throw new TypeError('Action inconnue')
  }
  return state
}
