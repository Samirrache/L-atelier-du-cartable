import { languageTopic4 } from '../content/language4.js'
import { languageBank4 } from './language4.js'
import { languageClasses,languageModels,languageTopic } from '../content/language-cycle.js'
import { conjugate,persons,times,verbs } from '../content/verb-paradigms.js'
import { syntax } from '../content/language-syntax.js'
import { agreement } from '../content/language-agreement.js'
import { vocabulary } from '../content/language-words.js'
import { tenseExamples } from '../content/language-tenses.js'

const examples={...syntax,...agreement,...vocabulary,...tenseExamples}

function task(model,prompt,answer,explanation,options,variants=[],strictCase=false){
  return {
    prompt,answer,explanation,type:options?'choice':prompt.startsWith('Complète')?'gap':strictCase?'correction':'free',
    data:{model,...(options && {options:[answer,...options]}),...(variants.length && {variants}),
      ...(strictCase && {strictCase})},
  }
}

const classTimes=[
  ['present','imperfect','future','perfect'],
  ['simple','pluperfect'],
  ['imperative','conditional'],
]
const personsAtLevel=[[0,2],[1,3],[4,5]]
const imperativeAtLevel=[4,1,3]
const agreementLabels=['Mila parle','on s’adresse à Tom','singulier féminin','Lina et Inès parlent','on s’adresse à plusieurs garçons','pluriel féminin']
const endings=['e','','e','es','s','es']

function paradigms(grade,level){
  return classTimes[languageClasses.indexOf(grade)].flatMap(time=>Object.keys(verbs).flatMap(verb=>{
    if(time==='imperative' && !verbs[verb].imperative) return []
    const people=time==='imperative'?[imperativeAtLevel[level]]:personsAtLevel[level]
    return people.map(person=>{
      const usesBeing=verbs[verb].auxiliary==='être' && ['perfect','pluperfect'].includes(time)
      const subject=persons[person]+(usesBeing && [0,1,3,4].includes(person)?' ('+agreementLabels[person]+')':'')
      const instruction=time==='imperative'?'pour la personne « '+subject+' », sans écrire de sujet':'avec « '+subject+' », sans recopier le sujet'
      const limit=time==='imperative' && verb==='vouloir'?' Utilise la forme de politesse commençant par « veuill- ».':''
      const tensePhrase=({imperfect:'à l’imparfait',imperative:'à l’impératif présent'})[time]??('au '+times[time])
      const answer=conjugate(verb,time,person,usesBeing?endings[person]:'')
      const reason=usesBeing
        ? 'L’auxiliaire est « être ». Le participe passé s’accorde avec '+subject+'.'
        : time==='perfect' || time==='pluperfect'
          ? 'L’auxiliaire « avoir » est '+(time==='perfect'?'au présent':'à l’imparfait')+'. On lui ajoute le participe passé.'
          : time==='imperative'
            ? 'La forme de l’impératif pour « '+subject+' » est « '+answer+' ». Le sujet ne s’écrit pas.'
            : 'Pour cette personne, le verbe « '+verb+' » se conjugue « '+answer+' » '+tensePhrase+'.'
      const variants=verb==='pouvoir' && time==='present' && person===0?['puis']:[]
      const edit=level===2 && !usesBeing && !['present','imperative'].includes(time)
      const source=conjugate(verb,'present',person)
      const prompt=edit?'Avec « '+subject+' », remplace « '+source+' » par la forme du verbe « '+verb+' » '+tensePhrase+'. Écris seulement le verbe conjugué.'
        :'Écris la forme du verbe « '+verb+' » '+tensePhrase+' '+instruction+'.'+limit
      const question=task('paradigm',prompt,answer,reason,undefined,variants)
      question.data={...question.data,verb,time,person,agreement:usesBeing?endings[person]:''}
      return question
    })
  }))
}

const participles=[
  ['Lina est … devant la porte.','arriver','arrivée','Lina est le sujet féminin singulier.'],
  ['Les visiteurs sont … avant midi.','partir','partis','Le sujet « les visiteurs » est au masculin pluriel.'],
  ['Les nageuses sont … de l’eau.','sortir','sorties','Le sujet « les nageuses » est au féminin pluriel.'],
  ['Mina est … au début de la séance.','venir','venue','Mina est le sujet féminin singulier.'],
  ['Les enfants sont … dans le hall.','entrer','entrés','Dans cet exemple, « les enfants » désigne un groupe de garçons.'],
  ['Les deux monitrices sont … au refuge.','rester','restées','Le participe s’accorde au féminin pluriel avec « les deux monitrices ».'],
]
const objectParticiples=[
  ['Éva a … les feuilles.','ramasser','ramassé','« Les feuilles » est après le participe.'],
  ['Sami a … les volets.','ouvrir','ouvert','« Les volets » est après le participe.'],
  ['Nora a … la photographie.','prendre','pris','« La photographie » est après le participe.'],
  ['Ces feuilles, Éva les a … .','ramasser','ramassées','Le pronom « les », avant l’auxiliaire, reprend « ces feuilles », féminin pluriel.'],
  ['Cette photographie, Nora l’a … .','prendre','prise','Le pronom « l’ », avant l’auxiliaire, reprend « cette photographie », féminin singulier.'],
  ['Les volets, Sami les a … .','ouvrir','ouverts','Le pronom « les », avant l’auxiliaire, reprend « les volets », masculin pluriel.'],
  ['Les empreintes que la guide a … sont petites.','voir','vues','Le COD « que », placé avant, reprend « les empreintes », féminin pluriel.'],
  ['La maquette que Mina a … est terminée.','faire','faite','Le COD « que », placé avant, reprend « la maquette », féminin singulier.'],
]

function participleTasks(grade,level){
  const [first,second]=personsAtLevel[level]
  const be=participles.map(([sentence,verb,answer,reason],index)=>[
    index===4?sentence+' Il s’agit d’un groupe de garçons.':sentence,
    verb,answer,'Avec « être », le participe passé s’accorde avec le sujet. '+reason,
  ])
  const have=objectParticiples.map(([sentence,verb,answer,reason],index)=>[
    sentence,verb,answer,index<3?reason+' Avec « avoir », pas d’accord avec un COD placé après.':reason+' Le participe s’accorde avec ce COD.',
  ])
  const compound=grade==='CM1'?[]:have.filter((_,index)=>index<6?index%3===level:grade==='CM2' && index-5===level)
  return [be[first],be[second],...compound].map(([sentence,verb,answer,reason])=>
    task('participle','Complète avec le participe passé de « '+verb+' ». « '+sentence.replace('… .','…')+' »',answer,reason))
}

export function languageBank(id,grade,level){
  if(languageTopic4(id)) return languageBank4(id,grade,level)
  const gradeKey='mns'[languageClasses.indexOf(grade)]
  return languageModels(languageTopic(id),grade).flatMap(([model])=>{
    if(model==='paradigm') return paradigms(grade,level)
    if(model==='participle') return participleTasks(grade,level)
    return examples[model].filter(([tag])=>tag.includes(gradeKey) && tag.endsWith(String(level)))
      .map(([,prompt,answer,explanation,options,variants,strictCase])=>task(model,prompt,answer,explanation,options,variants,strictCase))
  })
}
