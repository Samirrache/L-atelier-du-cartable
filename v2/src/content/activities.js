import { catalogue } from './catalogue.js'
import { grades } from '../domain/family.js'

// Déclinaisons réservées aux séances. Les notices et banques papier restent stables.
export function interactiveCatalogue(grade) {
  const topics = catalogue(grade)
  const index = grades.indexOf(grade)
  const additions = []
  function add(id,label,anchor,pages,chapter='numbers') {
    const source = topics.find(t=>t.id===anchor)
    const {subject,year,reference,url,effectiveFrom,document,review} = source
    additions.push({id,label,subject,chapter,grade,year,reference,url,effectiveFrom,document,review,
      pages:pages ?? source.pages, anchor, activity:true, version:grade==='CP' && id==='horloge'?2:1, status:'disponible'})
  }
  add('associer','Associer calculs et résultats',
    index===0?'addition':index<5?'produit':index===5?'priorites':'relatifs')
  const numbers = ['addition','addition','addition','decimaux','decimaux','decimaux','relatifs','relatifs','relatifs'][index]
  const placement = [[4],[11],[20],[5,6],[9,10],[14],[8],[130],[130]][index]
  add('ordre','Classer des nombres',numbers,placement)
  add('droite','Droite graduée',numbers,placement)
  if (index<=5) add('horloge','Régler une horloge',numbers,[[26],[28],[31],[18],[18],[20]][index],'measures')
  if (index<5) add('pose',index===0?'Addition posée · fin de CP':'Addition posée','addition',[[5],[13],[21],[7],[11]][index])
  if (index<3) add('objets','Manipuler des billes','soustraction')
  if (index===0) add('trajet','Problème du bus','billes',[9],'problems')
  const labels = {
    fraction:'Fraction d’une quantité · dessin',
    rectangle:'Aire et périmètre · dessin', pythagore:'Théorème de Pythagore · dessin',
    alphabet:'Ordre alphabétique · étiquettes',
  }
  return [...topics.map(t=>({...t,label:labels[t.id] ?? t.label})), ...additions]
}
