import { languageModels4,languageTopic4 } from '../content/language4.js'
import { conjugate,persons,times,verbs } from '../content/verb-paradigms.js'
import { syntax4 } from '../content/language4-syntax.js'
import { orthography4,participles4 } from '../content/language4-orthography.js'
import { verbExamples4 } from '../content/language4-verbs.js'
import { vocabulary4 } from '../content/language4-words.js'

const examples={...syntax4,...orthography4,...verbExamples4,...vocabulary4}
const classesAtLevel=[[0,2],[1,3],[4,5]]
const newTimes={
  pastAnterior:'passé antérieur',futureAnterior:'futur antérieur',conditionalPast:'conditionnel passé',
  subjunctive:'subjonctif présent',subjunctivePast:'subjonctif passé',
  subjunctiveImperfect:'imparfait du subjonctif',subjunctivePluperfect:'plus-que-parfait du subjonctif',
}
const selection={
  '5e':[['present','perfect','imperative'],['imperfect','future','pluperfect'],['simple','conditional','pastAnterior','futureAnterior']],
  '4e':[['imperfect','imperative','pluperfect'],['simple','futureAnterior','subjunctive'],['conditional','conditionalPast']],
  '3e':[['simple','subjunctive','subjunctivePast'],['conditionalPast','subjunctiveImperfect'],['subjunctiveImperfect','subjunctivePluperfect']],
}
const regular=['parler','finir','jouer','choisir']
const irregular=['être','avoir','faire','aller','dire','venir','pouvoir','voir','vouloir','prendre','savoir']
const subjunctive={
  être:['sois','sois','soit','soyons','soyez','soient'],
  avoir:['aie','aies','ait','ayons','ayez','aient'],
  faire:['fasse','fasses','fasse','fassions','fassiez','fassent'],
  aller:['aille','ailles','aille','allions','alliez','aillent'],
  pouvoir:['puisse','puisses','puisse','puissions','puissiez','puissent'],
  vouloir:['veuille','veuilles','veuille','voulions','vouliez','veuillent'],
  savoir:['sache','saches','sache','sachions','sachiez','sachent'],
  valoir:['vaille','vailles','vaille','valions','valiez','vaillent'],
  falloir:[null,null,'faille'],
}
const extraVerbs={
  savoir:{participle:'su',past:'sus',conditional:'saur'},
  valoir:{participle:'valu',past:'valus',conditional:'vaudr'},
  falloir:{participle:'fallu',past:'fallus',conditional:'faudr'},
}
const thirdPersonPast={a:'â',i:'î',u:'û'}
const compoundTense={
  perfect:'present',pluperfect:'imperfect',pastAnterior:'simple',futureAnterior:'future',
  conditionalPast:'conditional',subjunctivePast:'subjunctive',subjunctivePluperfect:'subjunctiveImperfect',
}
const agreementEndings={ms:'',fs:'e',mp:'s',fp:'es'}
function agree(participle, mark) {
  const end=agreementEndings[mark]
  return participle+(participle.endsWith('s')&&end==='s'?'':end)
}
function form(verb,time,person,mark){
  const features=verbs[verb]??extraVerbs[verb]
  if(compoundTense[time]){
    const auxiliary=features.auxiliary??'avoir'
    return form(auxiliary,compoundTense[time],person)+' '+agree(features.participle,auxiliary==='être'?mark:'ms')
  }
  if(time==='subjunctive'){
    if(subjunctive[verb]) return subjunctive[verb][person]
    const stem=person===3||person===4?features.present[3].slice(0,-3):features.present[5].slice(0,-3)
    return stem+['e','es','e','ions','iez','ent'][person]
  }
  if(time==='subjunctiveImperfect'){
    const base=(extraVerbs[verb]?.past??conjugate(verb,'simple',1)).slice(0,-1)
    if(person!==2) return base+['sse','sses',null,'ssions','ssiez','ssent'][person]
    if(base.endsWith('in')) return base.slice(0,-2)+'înt'
    return base.slice(0,-1)+thirdPersonPast[base.at(-1)]+'t'
  }
  if(verb==='savoir' && time==='simple') return ['sus','sus','sut','sûmes','sûtes','surent'][person]
  if(extraVerbs[verb]) return features.conditional+['ais','ais','ait','ions','iez','aient'][person]
  return conjugate(verb,time,person)
}
function make(model,prompt,answer,explanation,options,variants=[],strictCase=false,input){
  return {prompt,answer,explanation,type:options?'choice':prompt.startsWith('Complète')?'gap':strictCase?'correction':'free',
    data:{model,...(options&&{options:[answer,...options]}),...(variants.length&&{variants}),
      ...(strictCase&&{strictCase}),...(input&&{input})},
  }
}
function formTasks(grade,level){
  return selection[grade][level].flatMap((time,index)=>{
    const atLevel=classesAtLevel[level]
    const people=time==='imperative'?[[4,1,3][level]]:time==='subjunctiveImperfect'&&grade==='3e'&&level===2?[0,2]:atLevel
    const base=[...regular,...irregular].filter(verb=>time==='imperative'?verbs[verb]?.imperative:
      verb!=='savoir'||['simple','futureAnterior','conditional','conditionalPast','subjunctive','subjunctivePast','subjunctiveImperfect','subjunctivePluperfect'].includes(time))
    const extra=level===2&&time==='subjunctiveImperfect'?['valoir']:['valoir','falloir']
    const pool=grade==='3e'&&time.startsWith('subjunctive')?[...base,...extra]:base
    return pool.flatMap((verb,i)=>{
      const selected=time==='imperative'?people:verb==='falloir'?[2]:[people[(i+index)%2]]
      return selected.map(person=>{
        const isCompound=Object.hasOwn(compoundTense,time)
        const withBeing=isCompound&&verbs[verb]?.auxiliary==='être'
        const marks=['ms','ms','fs','fp','mp','fp']
        const mark=withBeing?marks[person]:'ms'
        const personLabel=verb==='falloir'?'il (sujet impersonnel)':persons[person]
        const clarification=withBeing&&[0,1,3,4].includes(person)?' ('+({ms:'garçon',fs:'fille',mp:'plusieurs garçons',fp:'plusieurs filles'})[mark]+')':''
        const label=newTimes[time]??times[time]
        const target=time==='imperfect'||time==='imperative'||time==='subjunctiveImperfect'?'à l’'+label:'au '+label
        const partOfPrompt=time==='imperative'?' pour la personne correspondant à « '+personLabel+' », sans sujet écrit.':
          ' pour « '+personLabel+' »'+clarification+', sans recopier le sujet'+(time.startsWith('subjunctive')?' ni « que »':'')+'.'
        const modelVerb=verb==='parler'?'jouer':'parler'
        const imitation=grade==='5e'&&(time==='pastAnterior'||time==='futureAnterior')?
          ' Suis le modèle « '+form(modelVerb,time,person,'ms')+' » du verbe « '+modelVerb+' » à cette personne.':''
        const polite=time==='imperative'&&verb==='vouloir'?' Utilise la forme de politesse commençant par « veuill- ».':''
        const answer=form(verb,time,person,mark)
        const reason=isCompound?
          'On conjugue '+(withBeing?'« être »':'« avoir »')+' '+(newTimes[compoundTense[time]]?'au '+newTimes[compoundTense[time]]:
            compoundTense[time]==='imperfect'?'à l’imparfait':'au '+times[compoundTense[time]])+
          ' et on ajoute le participe passé.'+(withBeing?' Le participe s’accorde avec le sujet.':''):
          'La forme attendue est « '+answer+' ». Vérifie la personne et la terminaison '+target+'.'
        const variants=verb==='pouvoir'&&time==='present'&&person===0?['puis']:[]
        return make('forms','Écris la forme du verbe « '+verb+' » '+target+partOfPrompt+imitation+polite,answer,reason,undefined,variants,false,
          [verb,time,person,mark])
      })
    })
  })
}
function participleTasks(grade,level){
  return participles4.filter(([classes,tier])=>classes.includes(grade[0])&&tier===level).map(
    ([, ,sentence,verb,base,aux,position,mark,controller])=>{
      const effective=position==='après'?'ms':mark
      const why=position==='après'?'Le COD est placé après le participe. Il n’entraîne aucun accord.':
        aux==='être'?'Avec « être », le participe s’accorde avec le sujet.':'Le COD placé avant commande l’accord du participe.'
      return make('participle','Complète avec le participe passé de « '+verb+' ». '+sentence,
        agree(base,effective),why+' Repère : '+controller+(controller.endsWith('.')?'':'.'),
        undefined,[],false,[verb,aux,position,mark,controller])
    })
}

export function languageBank4(id,grade,level){
  return languageModels4(languageTopic4(id),grade).flatMap(([model])=>{
    if(model==='forms') return formTasks(grade,level)
    if(model==='participle') return participleTasks(grade,level)
    return examples[model].flatMap(([classes,tier,prompt,answer,explanation,options,variants,strict],index)=>
      classes.includes(grade[0])&&tier===level?[make(model,prompt,answer,explanation,options,variants,strict,[index])]:[])
  })
}
