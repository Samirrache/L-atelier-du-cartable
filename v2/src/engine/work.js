// Les étapes rédigées sont un brouillon de raisonnement. La réponse finale
// est soumise au correcteur ordinaire dans les trois modes.
export const steps = {
  etapes:['Quelle quantité faut-il trouver en premier ?', 'Quel calcul permet ensuite de répondre ?'],
  mixte:['Combien y a-t-il de chaises dans les premières rangées ?', 'Comment tenir compte des autres chaises ?'],
  trajet:['Combien restent après la descente ?', 'Que change la montée ?'],
  monnaie:['Combien coûtent tous les cahiers ?', 'Quelle monnaie doit-on rendre ?'],
  proportion:['Quel lot peut servir de repère ?', 'Comment obtenir la quantité demandée ?'],
  remise:['Quel est le montant de la réduction ?', 'Quel prix reste à payer ?'],
  operationscycle3:['Quels chiffres ou calculs faut-il aligner ou traiter en premier ?', 'Comment vérifier le résultat ?'],
  problemescycle3:['Quelle quantité cherches-tu et dans quelle unité ?', 'Quelle opération ou quel schéma te permet de la trouver ?'],
  proportionnalitecycle3:['Quelles sont les deux grandeurs ?', 'Quel raisonnement relie les valeurs connues à la valeur cherchée ?'],
}

export function guided(view) {
  return view.mode!=='assessment' && Object.hasOwn(steps,view.question.notion)
}

export function validWork(view,work) {
  if (!Array.isArray(work)) return false
  if (!work.length) return true
  const {notion,visual} = view.question
  if (guided(view)) return work.length===5 && work.every(s=>typeof s==='string' &&
    s.length<=120 && !/[\p{Cc}\p{Cf}]/u.test(s))
  if (!visual) return false
  switch (notion) {
    case 'colonne': case 'multipose': case 'retrait':
      return work.length===(notion==='multipose'?2:1) && work.every(v=>typeof v==='string' && /^\d{0,5}$/.test(v))
    case 'pose': return work.length===2*String(visual.terms[0]).length-1 &&
      work.every(v=>typeof v==='string' && /^\d?$/.test(v))
    case 'reseauxmots': case 'associer': return work.length===3 && work.every(v=>v==='' || visual.options.includes(v))
    case 'horloge': return work.length===2 && typeof work[0]==='string' && /^(?:[1-9]|1[012])?$/.test(work[0]) &&
      typeof work[1]==='string' && /^(?:[1-5]?\d)?$/.test(work[1]) && Number(work[1])%visual.tick===0
    case 'objets': return work.length===1 && typeof work[0]==='string' &&
      work[0].length===visual.n && /^[01]+$/.test(work[0])
    default: return false
  }
}

// Les réponses composites ne sont jamais notées avant validation explicite.
export function composed(notion,work) {
  switch (notion) {
    case 'horloge': return work.includes('') ? '' : work[0]+' h '+work[1].padStart(2,'0')
    case 'reseauxmots': case 'associer': return work.includes('') ? '' : work.join(' ; ')
    case 'pose': {
      const digits = work.slice(Math.floor(work.length/2))
      return digits.includes('') ? '' : digits.join('')
    }
  }
}
