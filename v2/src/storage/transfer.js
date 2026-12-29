import { conflict } from '../domain/family.js'
import { storeName } from './schema.js'

// Une connexion ouverte avant le remplacement ne peut plus lire ou écrire,
// même si les identifiants et les révisions restaurés sont identiques.
export function scopedConnection(connection,generation) {
  return {
    close:()=>connection.close(),
    transaction(...args) {
      const tx=connection.transaction(...args)
      const guard=tx.objectStore('family').get('generation')
      guard.onsuccess=()=>{
        if (guard.result!==generation) tx.abort()
      }
      return tx
    },
  }
}

export function transfer(db,protection,action,options={}) {
  return new Promise((resolve,reject)=>{
    const write=action==='replace' || action==='stamp'
    const tx=db.transaction(['family',storeName],write?'readwrite':'readonly',{durability:'strict'})
    const registry=tx.objectStore('family')
    const records=tx.objectStore(storeName)
    let result,failure
    tx.oncomplete=()=>resolve(result)
    tx.onabort=()=>reject(failure ?? tx.error ?? new DOMException('État modifié','ConflictError'))
    function check(operation) {
      return ()=>{
        try { operation() }
        catch(error) { failure=error; tx.abort() }
      }
    }
    const current=registry.get('local')
    current.onsuccess=check(()=>{
      const state=current.result ?? {children:[],active:null,lock:null}
      if (state.lock?.id!==protection) conflict()
      if (action==='date') {
        const date=registry.get('backup-date')
        date.onsuccess=()=>{result=date.result}
        return
      }
      if (action==='stamp') {
        registry.put(options.date,'backup-date')
        return
      }
      const request=records.getAll()
      request.onsuccess=check(()=>{
        const {lock,...family}=state
        const snapshot={family,rows:request.result}
        if (action==='read') { result=snapshot; return }
        // Comparer sous le même verrou que l'écriture. Même une frappe
        // enregistrée depuis l'aperçu invalide la confirmation.
        if (action!=='replace' || !options.authorized() ||
            JSON.stringify(snapshot)!==options.before) conflict()
        const {children,active}=options.data.family
        records.clear()
        for (const row of options.data.rows) records.add(row)
        // Les suppressions passées ne doivent pas bloquer un retour volontaire
        // à une ancienne copie. Le verrou et son délai restent sur cet appareil.
        for (const child of children) registry.delete(['deleted',child.id])
        registry.put({children,active,lock},'local')
        registry.put(crypto.randomUUID(),'generation')
        registry.delete('backup-date')
      })
    })
  })
}
