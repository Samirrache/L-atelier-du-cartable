// BO 41 du 31/10/2024, annexes 3 et 4. Les identifiants sont ceux de la
// cartographie 13A. Le pilote ne couvre qu'une composante de chaque entrée.
const references = {
  trajet:[
    ['M2-09.43','Résoudre un problème additif en deux étapes dans le champ de 30.','Départs de 5 à 9, de 11 à 15 puis de 20 à 24.'],
    ['M2-18.00','Résoudre un problème additif en deux étapes.','Départs de 25 à 29, de 35 à 39 puis de 45 à 49.'],
    ['M2-24.36','Résoudre un problème additif en deux étapes.','Départs de 30 à 34, de 40 à 44 puis de 50 à 54.'],
  ],
  analyse:[
    ['F2-20.25','Classer des noms, verbes, déterminants, adjectifs et pronoms personnels en contexte.','Nom concret, puis verbe ou déterminant, puis adjectif ou pronom personnel. Constituer les cinq collections avec un adulte.'],
    ['F2-21.04','Distinguer le groupe sujet, le verbe et le complément.','Du verbe au groupe sujet puis au complément dans une phrase simple.'],
    ['F2-22.04','Reconnaître les constituants de la phrase simple.','Complément, sujet enrichi puis verbe dans des phrases avec plusieurs groupes.'],
  ],
  audio:[
    ['F2-13.49','Mémoriser une information importante entendue.','Détail explicite, deuxième événement puis choix final.'],
    ['F2-14.35','Repérer et ordonner des informations entendues.','Repérage, ordre de trois actions puis changement de programme.'],
    ['F2-15.04','Relier les informations d’un message entendu.','Croiser deux indices, suivre des étapes puis déduire une conséquence.'],
  ],
}

export function pilotNote(id,grade) {
  const index=['CP','CE1','CE2'].indexOf(grade)
  if (index<0 || !Object.hasOwn(references,id)) return
  const [objectiveId,objective,steps]=references[id][index]
  const progression=steps+(id==='audio'?' Messages courts. Faire reformuler à un adulte pour aller plus loin.':'')
  return {objectiveId,objective,progression,position:'Acquisition',pages:[Number(objectiveId.slice(3,5))]}
}

// Un seul trajet par tirage. Les anciens tirages sont conservés à l’identique
// uniquement pour le contrôle des séances et devoirs déjà enregistrés.
export function journeys(grade,level,legacy=false) {
  const index=['CP','CE1','CE2'].indexOf(grade)
  const base=[[5,11,20],[25,35,45],[30,40,50]][index][level]
  return Array.from({length:48},(_,i)=>{
    const start=(legacy && level===2?31:base)+i%5
    const out=1+Math.floor(i/5)%(start-1)+index*(level+2)
    const enter=2+Math.floor(i/10)+level+index*(level+3)
    const left=start-out
    const total=left+enter
    const data={start,out,enter}
    return {type:'problem',data,key:data,
      prompt:'Un bus transporte '+start+' enfants. À l’arrêt, '+
        (out===1?'un enfant descend':out+' enfants descendent')+', puis '+enter+
        ' enfants montent. Combien d’enfants sont maintenant dans le bus ?',
      answer:total+' enfants',
      explanation:'Après la descente : '+start+' − '+out+' = '+left+'. Après la montée : '+left+' + '+enter+
        ' = '+total+'. Le bus transporte maintenant '+total+' enfants.'}
  })
}

// Les groupes sont annotés manuellement. Aucune analyse automatique de texte libre.
const frames=[
  ['Le','lapin','saute','dans le pré','blanc','près de la haie'],
  ['La','tortue','avance','sur le sable','verte','vers la rivière'],
  ['Un','chien','aboie','dans la cour','noir','derrière le portail'],
  ['Une','grenouille','plonge','dans la mare','agile','sous les feuilles'],
  ['Ce','poussin','picore','des graines','jaune','devant la ferme'],
  ['Cette','fourmi','grimpe','sur une tige','rouge','au jardin'],
  ['Le','hibou','hulule','dans la forêt','gris','près du village'],
  ['La','souris','grignote','une noisette','grise','sous la table'],
  ['Mon','chat','dort','sur le canapé','roux','près du feu'],
  ['Ma','chèvre','broute','de l’herbe','brune','au pied du rocher'],
  ['Le','dauphin','nage','dans la mer','curieux','près du bateau'],
  ['La','poule','pond','un œuf','rousse','dans la paille'],
]
const cues={
  adjectif:'Ce mot décrit l’animal. Il donne une précision sur lui.',
  'pronom personnel':'Il reprend le nom de l’animal. On évite ainsi de répéter son nom.',
  nom:'Ce mot désigne un animal. On peut mettre « un » ou « une » devant lui.',
  déterminant:'Ce petit mot accompagne le nom de l’animal dans la phrase.',
  verbe:'Ce mot change si tu racontes la scène au futur.',
  'groupe sujet':'C’est tout le groupe qui désigne celui qui fait l’action.',
  complément:'Ce groupe complète la phrase. Il précise ce qui est concerné par l’action ou le lieu.',
}
export function analysis(grade,level) {
  const cp=grade==='CP'
  const targets={CP:['nom','verbe'],CE1:['verbe','groupe sujet','complément'],CE2:['complément','groupe sujet','verbe']}
  return frames.map(([det,noun,verb,place,adj,extra],i)=>{
    if (cp && level===2) {
      const pronoun=['La','Une','Cette','Ma'].includes(det)?'Elle':'Il'
      const describe=i%4<2
      const target=describe?'adjectif':'pronom personnel'
      const answer=describe?adj:pronoun
      const prompt='« '+det+' '+noun+' '+verb+'. '+pronoun+' est '+adj+'. » Dans la deuxième phrase, retrouve '+
        (describe?'l’adjectif.':'le pronom personnel.')
      return {type:'choice',prompt,data:{options:[pronoun,'est',adj],target},answer,
        explanation:'« '+answer+' » est '+(describe?'l’adjectif':'le pronom personnel')+'. '+cues[target]}
    }
    const target=cp && level===1 && i%4>=2?'déterminant':targets[grade][level]
    const expanded=grade==='CE2' && level>0
    const subject=[det,noun,...(expanded?[adj]:[])].join(' ')
    const rest=grade==='CE2' && level===0?extra:place
    const parts=cp?[det,noun,verb]:[subject,verb,rest]
    const sentence=parts.join(' ')+(grade==='CE2' && level===2?' '+extra:'')+'.'
    const answer=({nom:noun,verbe:verb,déterminant:det,'groupe sujet':subject,complément:rest})[target]
    const prompt='« '+sentence+' » Retrouve le '+target+'.'
    return {type:'choice',prompt,data:{options:parts,target},answer,
      explanation:'« '+answer+' » est le '+target+'. '+cues[target]}
  })
}
