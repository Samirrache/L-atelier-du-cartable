// Seul l'affichage appartient à cette clé. Ni séances, ni voix, ni récompenses.
const key = 'accessibility-v1'
export const choices = {
  theme: ['light','soft','dark'], size: ['100','125','150','175','200'],
  letters: ['normal','wide','extra'], lines: ['normal','wide','extra'],
  dyslexic: [false,true], contrast: [false,true], quiet: [false,true], still: [false,true],
  paper: [false,true],
}

export function normalizeDisplay(input) {
  return Object.fromEntries(Object.entries(choices).map(([name,values]) =>
    [name,values.includes(input?.[name]) ? input[name] : values[0]]))
}

// File par activation. En cas de conflit, relire puis appliquer uniquement le
// champ choisi. Une réinitialisation explicite remplace tous les champs.
export function displayStore(store) {
  let pending = Promise.resolve()
  function queue(operation) {
    const next = pending.then(operation)
    pending = next.catch(()=>{})
    return next
  }
  async function read() {
    const item = await store.readActive(key)
    if (item && item.value?.version !== 1) throw new DOMException('Version inconnue','VersionError')
    return {revision:item?.revision ?? 0, settings:normalizeDisplay(item?.value)}
  }
  return {
    load: () => queue(async () => (await read()).settings),
    save: patch => queue(async () => {
      for (let attempt=0; ; attempt++) {
        const {settings,revision} = await read()
        const next = normalizeDisplay({...settings,...patch})
        try {
          await store.commitActive(key,revision,{version:1,...next})
          return next
        } catch (error) {
          if (error.name !== 'ConflictError' || attempt >= 2) throw error
        }
      }
    }),
  }
}
