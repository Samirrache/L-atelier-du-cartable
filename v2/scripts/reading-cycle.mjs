// Exécuter depuis v2. --check compare les sorties archivées.
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { readFileSync,writeFileSync } from 'node:fs'
import { readingClasses,readingModels,readingTopic } from '../src/content/reading-cycle.js'
import { readingCorpus } from '../src/content/reading-bank.js'
import { readingWorkshops } from '../src/content/reading-workshops.js'
import { catalogue } from '../src/content/catalogue.js'
import { interactiveCatalogue } from '../src/content/activities.js'
import { lessonFor,library } from '../src/content/lessons.js'
import { hintsFor } from '../src/content/hints.js'
import { choicesFor,paperPrompt } from '../src/content/choices.js'
import { requiresListening } from '../src/content/literacy.js'
import { skillOf } from '../src/content/skills.js'
import { grades } from '../src/domain/family.js'
import { isCorrect } from '../src/engine/answers.js'
import { available } from '../src/engine/homework.js'
import { replayable } from '../src/engine/replay.js'
import { bank } from '../src/engine/sheet.js'
import { paginate } from '../src/print/pages.js'

const dir='../docs/lot-13c5/'
const check=process.argv.includes('--check'),oracle=process.argv.includes('--oracle')
const data=readFileSync('../docs/lot-13c0/Objectifs-cycle3.csv','utf8').trim().split(/\r?\n/).map(line=>
  line.slice(1,-1).split('";"').map(cell=>cell.replaceAll('""','"')))
const [fields,...rows]=data
const matrix=rows.map(cells=>Object.fromEntries(fields.map((field,i)=>[field,cells[i]])))
const scope=matrix.filter(row=>row['Lot proposé']==='13C.5')
assert.equal(matrix.length,666)
assert.equal(scope.length,159)
const byId=new Map(scope.map(row=>[row['ID ligne'],row]))
assert.equal(byId.size,159)

const hash=createHash('sha256')
let legacyEntries=0,legacyBanks=0
for(const grade of grades)for(const topic of interactiveCatalogue(grade).filter(t=>t.status==='disponible'&&!t.readingIds && !t.numberIds4 && !t.measureIds4 && !t.dataIds4 && !t.languageIds4 && !t.readingIds4)){
  hash.update(JSON.stringify([topic,lessonFor(topic)]))
  for(const level of [0,1,2]){
    const questions=bank(topic,level)
    hash.update(JSON.stringify(questions))
    legacyEntries+=questions.length
    legacyBanks++
  }
}
const digest=hash.digest('hex')
assert.equal(digest,'b06ee837a02981daa085d46f01c970ca11586f48a919b712e976a62bc3ec3598')
assert.equal(legacyEntries,64686)
assert.equal(legacyBanks,1290)

const linked=new Map(),workshops=new Map(),models=new Set(),signatures=new Map(),pool=new Map()
const workshopDoc=['# Ateliers · 13C.5',
  'Dans Lumélan, les ateliers s’ouvrent sous Leçons, puis Français. Pour les deux activités à support réservé, la feuille élève est suivie d’une page réservée à l’adulte à l’impression. Les ateliers donnent lieu à un retour humain.']
const inventory=[['Classe','Clé','Notion','Facile','Intermédiaire','Difficile','Signatures distinctes','Modèles','Pages']]
const sourceDoc=[['ID texte','Classe','Titre','Genre','Origine','Nombre de mots','Questions']]
const passages=new Set()
let entries=0,workshopCount=0,choicesChecked=0,variantsChecked=0,auditedReadings=0,interpretations=0
for(const grade of readingClasses){
  const lessons=new Set(library(grade).map(t=>t.id)),homework=new Set(available(grade).map(t=>t.id))
  const live=new Set(interactiveCatalogue(grade).map(t=>t.id))
  const corpus=new Map()
  for(const passage of readingCorpus(grade)){
    assert(!passages.has(passage.id),passage.id)
    passages.add(passage.id)
    corpus.set(passage.id,passage)
    const words=passage.lines.join(' ').match(/\p{L}+(?:[’'-]\p{L}+)*/gu)
    const count=passage.quizzes.flat().length
    assert(words.length>=25 && words.length<=130 && count===6,passage.id)
    sourceDoc.push([passage.id,grade,passage.title,passage.genre,'Original Lumélan. Sources et mentions internes fictives.',words.length,count])
  }
  for(const task of readingWorkshops(grade)){
    assert(task.physical && task.review.length>=3 && !Object.hasOwn(task,'answer'))
    if(task.splitSupport){
      assert(task.privateModel && task.studentGuide.length && task.lines>0)
      for(const line of task.model) assert(!task.studentGuide.join(' ').includes(line))
    }
    workshopCount++
    workshopDoc.push('## '+grade+' · '+task.title,task.cue)
    if(task.studentGuide) workshopDoc.push(...task.studentGuide,'**Support à réserver à l’adulte**')
    workshopDoc.push(task.model.join('\n\n'),'Repères pour le retour\n\n'+task.review.map(s=>'- '+s).join('\n'))
    for(const ref of task.refs){
      const id=grade+'-F3-'+ref
      assert(byId.has(id),id)
      workshops.set(id,[...(workshops.get(id)??[]),task])
    }
  }
  for(const t of catalogue(grade).filter(x=>x.readingIds)){
    assert(lessons.has(t.id) && homework.has(t.id) && live.has(t.id) && skillOf(t.id)!=='other',t.id)
    assert.equal(t.document,'f3')
    assert.equal(t.effectiveFrom,grade==='CM2'?2026:2025)
    assert(!requiresListening(t.id))
    const local=new Set(),present=new Set(),counts=[]
    for(const level of [0,1,2]){
      const questions=bank(t,level)
      counts.push(questions.length)
      assert(questions.length>=12)
      pool.set([grade,t.id,level].join('/'),new Map(questions.map(q=>[q.signature,q])))
      for(const q of questions){
        entries++
        const {model,variants,textId,evidence,reading}=q.data
        present.add(model);models.add(model)
        assert(!local.has(q.signature),q.signature)
        local.add(q.signature)
        if(signatures.has(q.signature)) assert.equal(signatures.get(q.signature),q.answer,q.prompt)
        signatures.set(q.signature,q.answer)
        assert(isCorrect(q,q.answer) && !isCorrect(q,q.answer+' !'),q.prompt)
        for(const variant of variants??[]){
          assert(isCorrect(q,variant),q.prompt)
          variantsChecked++
        }
        assert.equal(new Set(hintsFor({question:q,mode:'practice'})).size,3)
        assert.deepEqual(hintsFor({question:q,mode:'assessment'}),[])
        if(t.id==='lecturescycle'){
          auditedReadings++
          const passage=corpus.get(textId)
          assert.deepEqual(reading,{title:passage.title,lines:passage.lines})
          assert(passage.lines.some(line=>line.includes(evidence)),q.prompt+' · '+evidence)
          if(model==='interpretation') {
            assert.equal(q.type,'choice',q.prompt)
            interpretations++
          }
        }else assert(!textId && !reading)
        const choices=choicesFor(q,()=>.5)
        if(choices){
          assert(choices.length>=2 && choices.length<=3 && new Set(choices).size===choices.length)
          assert.deepEqual(choices.filter(value=>isCorrect(q,value)),[q.answer])
          assert(choices.every(choice=>paperPrompt(q).includes(choice)))
          choicesChecked+=choices.length-1
        }
        assert(replayable({...q,...(choices && {choices})},level,pool),q.prompt)
        const pages=paginate([q],{mode:'both',title:t.label,roomy:true,dyslexic:true,scoring:true},s=>s.length*8.5)
        assert(pages.some(page=>page.label==='Fiche') && pages.some(page=>page.label==='Corrigé'))
        assert(pages.every(page=>page.items.every(item=>item.y>=0 && item.y<=803)),q.prompt)
        if(oracle) console.log(JSON.stringify({grade,model,textId,prompt:q.prompt,answer:q.answer,
          ...(reading && {lines:reading.lines,evidence})}))
      }
    }
    const declared=new Set()
    for(const [model,refs] of readingModels(readingTopic(t.id),grade)){
      assert(present.has(model),grade+' '+model)
      for(const tagged of refs){
        const ref=tagged.replace('*',''),id=grade+'-F3-'+ref,row=byId.get(id)
        assert(row && row['Rentrée applicable']===String(t.effectiveFrom) && row.Source.endsWith('#page='+Number(ref.slice(0,2))),id)
        const partial=tagged.includes('*')
        if(partial) assert(workshops.has(id),id)
        const link=linked.get(id)??{notion:t.id,partial,models:[]}
        assert.equal(link.partial,partial,id)
        assert.equal(link.notion,t.id,id)
        link.models.push(model)
        linked.set(id,link)
        declared.add('F3-'+ref)
      }
    }
    assert.deepEqual(new Set(t.readingIds),declared)
    inventory.push([grade,t.id,t.label,...counts,local.size,[...present].join(', '),t.pages.join(', ')])
  }
}

const limits={
  carnets:'Le suivi des œuvres complètes, le choix des lectures et leur réemploi sont consignés dans un carnet et discutés avec l’adulte.',
  voice:'L’adulte observe les groupes de sens, les liaisons, le rythme et la prise en compte du public. La fluence se constate sur un texte adapté, avec un protocole guidé.',
  culture:'Les passages courts entraînent à repérer des indices. La comparaison d’œuvres et la justification ouverte sont reprises en atelier.',
  copy:'L’adulte observe la lisibilité, la régularité, la cadence et la copie par groupes. La fiche fournit le modèle et des lignes.',
  write:'Les tâches bornées entraînent une étape. La rédaction, la cohérence du texte entier et la révision du brouillon exigent une relecture humaine.',
  listen:'L’adulte lit le support hors de vue, recueille les reformulations et observe l’écoute active ou la réaction personnelle.',
  speak:'L’adulte ou le groupe observe l’organisation de la prestation et l’ajustement au contexte ou au public.',
  debate:'L’adulte observe les tours de parole, la prise en compte des interventions et la construction du propos collectif.',
  image:'La scène originale et sa description servent d’appui. Les interprétations recevables sont discutées à partir d’indices.',
}
function limitFor(link,tasks){
  if(link && !link.partial) return 'Réponse bornée sur un passage court. La réussite ne présume pas du transfert à une œuvre entière.'
  const keys=tasks.map(task=>task.key.slice('lecture-'.length))
  if(keys.includes('brouillon')) return limits.write
  if(keys.includes('copie')) return limits.copy
  if(keys.includes('ecoute')) return limits.listen
  if(keys.includes('image')) return limits.image
  if(keys.includes('mise-en-voix')) return limits.voice
  if(keys.includes('debat')) return limits.debate
  if(keys.includes('expose')) return limits.speak
  if(keys.includes('liens')) return limits.culture
  assert(keys.includes('carnet'),keys.join(', '))
  return limits.carnets
}

const coverage=[['ID ligne','Classe','Domaine','Rubrique','Nature','Objectif','Rentrée','Page','Source officielle','État','Clé','Modèles','Ateliers','Limite','Visa']]
const totals=new Map()
for(const row of scope){
  const id=row['ID ligne'],link=linked.get(id),tasks=workshops.get(id)??[]
  const {Classe:grade,Domaine:domain}=row,key=grade+'/'+domain
  const total=totals.get(key)??[grade,domain,0,0,0,0]
  assert(link || tasks.length,id)
  assert((link && !link.partial) || tasks.length,id)
  total[2]++;total[link?(link.partial?4:3):5]++
  totals.set(key,total)
  coverage.push([id,grade,domain,row.Rubrique,row.Nature,row['Objectif ou connaissance'],row['Rentrée applicable'],row['Page PDF'],row.Source,
    link?(link.partial?'Partiellement outillé':'Directement outillé'):'Atelier accompagné sans correction automatique',
    link?.notion??'',link?.models.join(', ')??'',tasks.map(t=>t.title).join(' / '),limitFor(link,tasks),row['Visa enseignant']])
}

function write(name,content){
  if(check) assert.equal(readFileSync(dir+name,'utf8'),content,name)
  else writeFileSync(dir+name,content)
}
function csv(name,rows){
  const quote=s=>'"'+String(s).replace(/^[=+@-]/,"'$&").replaceAll('"','""')+'"'
  write(name,'\uFEFF'+rows.map(row=>row.map(quote).join(';')).join('\n')+'\n')
}
if(!oracle){
  csv('Objectifs-13C5.csv',coverage)
  csv('Bilan-13C5.csv',[['Classe','Domaine','Total','Directs','Partiels','Atelier accompagné sans correction automatique'],...totals.values()])
  csv('Banques-13C5.csv',inventory)
  csv('Corpus-13C5.csv',sourceDoc)
  write('Ateliers.md',workshopDoc.join('\n\n')+'\n')
  console.log({legacyEntries,legacyBanks,digest,entries,passages:passages.size,auditedReadings,interpretations,
    distinct:signatures.size,models:models.size,banks:(inventory.length-1)*3,workshopCount,choicesChecked,variantsChecked,
    coverage:[...totals.values()]})
}
