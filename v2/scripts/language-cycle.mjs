// Depuis v2. Sans option, régénère les preuves. --check compare les fichiers versionnés.
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { readFileSync,writeFileSync } from 'node:fs'
import { languageClasses,languageModels,languageTopic } from '../src/content/language-cycle.js'
import { languageWorkshops } from '../src/content/language-workshops.js'
import { catalogue } from '../src/content/catalogue.js'
import { interactiveCatalogue } from '../src/content/activities.js'
import { lessonFor,library } from '../src/content/lessons.js'
import { hintsFor } from '../src/content/hints.js'
import { choicesFor,paperPrompt } from '../src/content/choices.js'
import { skillOf } from '../src/content/skills.js'
import { grades } from '../src/domain/family.js'
import { isCorrect } from '../src/engine/answers.js'
import { available } from '../src/engine/homework.js'
import { replayable } from '../src/engine/replay.js'
import { bank } from '../src/engine/sheet.js'
import { paginate,height,width } from '../src/print/pages.js'

const auditDir='../docs/lot-13c4/'
const check=process.argv.includes('--check'),oracle=process.argv.includes('--oracle')
const data=readFileSync('../docs/lot-13c0/Objectifs-cycle3.csv','utf8').trim().split(/\r?\n/).map(line=>
  line.slice(1,-1).split('";"').map(cell=>cell.replaceAll('""','"')))
const [fields,...records]=data
const matrix=records.map(list=>Object.fromEntries(fields.map((field,i)=>[field,list[i]])))
const scope=matrix.filter(row=>row['Lot proposé']==='13C.4')
assert.equal(matrix.length,666)
assert.equal(scope.length,122)
const byId=new Map(scope.map(row=>[row['ID ligne'],row]))
assert.equal(byId.size,122)

const hash=createHash('sha256')
let legacyEntries=0,legacyBanks=0
for(const grade of grades)for(const topic of interactiveCatalogue(grade).filter(t=>t.status==='disponible'&&!t.languageIds && !t.readingIds && !t.numberIds4 && !t.measureIds4 && !t.dataIds4 && !t.languageIds4 && !t.readingIds4)){
  hash.update(JSON.stringify([topic,lessonFor(topic)]))
  for(const level of [0,1,2]){
    const rows=bank(topic,level)
    hash.update(JSON.stringify(rows))
    legacyEntries+=rows.length
    legacyBanks++
  }
}
const digest=hash.digest('hex')
assert.equal(digest,'51ed07a539066feb3e2b49c2f8f556a88cf055812e756a3b76020e6e6c5e4b73')
assert.equal(legacyEntries,63647)
assert.equal(legacyBanks,1254)

const limits={
  '14.35':'Le vocabulaire étudié est reconnu en contexte. Une reprise différée en atelier vérifie sa mémorisation.',
  '14.44':'Les choix de mots sont préparés en banque. Le réemploi à l’oral et à l’écrit se vérifie dans un nouveau contexte.',
  '14.45':'Le QCM fait choisir un sens disciplinaire. Les emplois spontanés restent à observer.',
  '17.36':'La transformation écrite est bornée. L’oral et les reformulations libres se vérifient en atelier.',
  '17.37':'Plusieurs formulations écrites sont acceptées. L’adulte observe les formulations et l’intonation à l’oral.',
  '17.49':'La banque vérifie des manipulations ciblées. L’adulte relit les transformations libres et la démarche.',
  '18.12':'La banque entraîne l’accord. Le maniement d’une référence et le transfert en écriture se vérifient en atelier.',
  '18.21':'Les choix de justifications sont bornés. L’adulte écoute la justification rédigée ou formulée par l’élève.',
  '18.27':'Les transformations bornées sont corrigées. Les transformations orales sont observées par un adulte.',
  '18.28':'Les marques sont exercées en contexte court. Leur réemploi durable en production s’observe en atelier.',
  '14.55':'Les exercices utilisent des notices simplifiées. L’adulte observe la recherche dans un dictionnaire entier.',
  '15.02':'Le choix lexical en contexte court est exercé. Le réemploi libre et durable demande une observation.',
  '15.03':'La banque distingue des emplois polysémiques. Le réemploi interdisciplinaire en autonomie reste à observer.',
  '18.51':'La banque reprend des types et formes du CM1. La révision d’un texte plus long est proposée en atelier.',
  '19.08':'Les manipulations bornées sont corrigées. Leur usage pour réviser une production libre nécessite une relecture.',
  '19.37':'Une liste courte permet de justifier un choix. Le recours autonome aux outils se vérifie en atelier.',
  '19.41':'La banque entraîne quelques pluriels en contexte. L’appropriation de variantes de graphie se vérifie au fil des écrits.',
  '15.12':'Déduction ou vérification à partir de cas fermés. Le choix autonome de la stratégie s’observe en atelier.',
  '15.16':'Des exemples bornés font décomposer et sélectionner un mot construit. La création libre reçoit un retour humain.',
  '15.23':'Des choix de mots et de registres sont proposés. Le réemploi durable à l’oral ou à l’écrit se vérifie en atelier.',
  '15.25':'Des exemples distinguent les sens selon la discipline. Le réemploi dans un autre contexte reste observé.',
  '15.29':'Le texte à trous exerce des graphies fréquentes. La relecture d’un écrit autonome se fait avec un adulte.',
  '20.14':'Des phrases plus complexes sont analysées. Le transfert des compétences dans un récit se vérifie en atelier.',
  '20.17':'La banque entraîne des manipulations bornées et compare des constructions. L’adulte observe les manipulations autonomes.',
  '20.40':'Des accords ciblés sont corrigés. Un adulte accompagne la relecture d’une production libre.',
}
const linked=new Map(),workshops=new Map(),models=new Set(),signatures=new Map(),pool=new Map()
const workshopDoc=['# Ateliers · 13C.4','Ouvrir Mes leçons, puis choisir la classe et le français. Ces activités se font avec un adulte, sans notation automatique.']
const inventory=[['Classe','Clé','Notion','Facile','Intermédiaire','Difficile','Signatures distinctes','Modèles','Pages']]
let entries=0,workshopCount=0,optionsChecked=0,variantsChecked=0
for(const grade of languageClasses){
  const lessons=new Set(library(grade).map(t=>t.id)),homework=new Set(available(grade).map(t=>t.id))
  const live=new Set(interactiveCatalogue(grade).map(t=>t.id))
  for(const task of languageWorkshops(grade)){
    assert(task.physical && task.review.length>=3 && !Object.hasOwn(task,'answer'))
    workshopCount++
    workshopDoc.push('## '+grade+' · '+task.title,task.cue,task.model.join('\n\n'),
      'Repères de relecture\n\n'+task.review.map(s=>'- '+s).join('\n'))
    for(const ref of task.refs){
      const id=grade+'-F3-'+ref
      assert(byId.has(id),id)
      workshops.set(id,[...(workshops.get(id)??[]),task.title])
    }
  }
  for(const t of catalogue(grade).filter(x=>x.languageIds)){
    assert(lessons.has(t.id) && homework.has(t.id) && live.has(t.id) && skillOf(t.id)!=='other',t.id)
    assert.equal(t.document,'f3')
    assert.equal(t.effectiveFrom,grade==='CM2'?2026:2025)
    const present=new Set(),local=new Set(),counts=[]
    for(const level of [0,1,2]){
      const questions=bank(t,level)
      counts.push(questions.length)
      pool.set([grade,t.id,level].join('/'),new Map(questions.map(q=>[q.signature,q])))
      for(const q of questions){
        entries++
        const {model,variants}=q.data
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
        const choices=choicesFor(q,()=>.5)
        if(choices){
          assert(choices.length>=2 && choices.length<=3)
          assert.equal(new Set(choices).size,choices.length)
          assert.deepEqual(choices.filter(value=>isCorrect(q,value)),[q.answer])
          assert(choices.every(choice=>paperPrompt(q).includes(choice)))
          optionsChecked+=choices.length-1
        }
        assert(replayable({...q,...(choices && {choices})},level,pool),q.prompt)
        if(oracle) console.log(JSON.stringify({grade,model,...q.data,prompt:q.prompt,answer:q.answer}))
      }
      const pages=paginate(questions,{mode:'both',title:t.label,roomy:true,dyslexic:true,scoring:true},s=>s.length*9)
      assert(pages.some(page=>page.label==='Fiche') && pages.some(page=>page.label==='Corrigé'))
      assert(pages.every(page=>page.items.every(item=>item.x>=0 && item.x<=width && item.y>=0 && item.y<=height)))
    }
    const declared=new Set()
    for(const [model,refs] of languageModels(languageTopic(t.id),grade)){
      assert(present.has(model),grade+' '+model)
      for(const tagged of refs){
        const ref=tagged.replace('*',''),id=grade+'-F3-'+ref,row=byId.get(id)
        assert(row && row['Rentrée applicable']===String(t.effectiveFrom) && row['Source'].endsWith('#page='+Number(ref.slice(0,2))),id)
        const partial=tagged.includes('*')
        if(partial) assert(limits[ref] && workshops.has(id),id)
        const link=linked.get(id)??{notions:new Set(),partial,models:[]}
        assert.equal(link.partial,partial,id)
        link.notions.add(t.id)
        link.models.push(model)
        linked.set(id,link)
        declared.add('F3-'+ref)
      }
    }
    assert.deepEqual(new Set(t.languageIds),declared)
    inventory.push([grade,t.id,t.label,...counts,local.size,[...present].join(', '),t.pages.join(', ')])
  }
}

assert.equal(linked.size,scope.length)
const coverage=[['ID ligne','Classe','Domaine','Rubrique','Nature','Objectif','Rentrée','Page','Source officielle','État','Clé','Modèles','Ateliers','Limite','Visa']]
const totals=new Map()
for(const row of scope){
  const id=row['ID ligne'],link=linked.get(id)
  const {Classe:grade,Domaine:domain}=row,key=grade+'/'+domain
  const total=totals.get(key)??[grade,domain,0,0,0,0]
  total[2]++;total[link.partial?4:3]++
  totals.set(key,total)
  coverage.push([id,grade,domain,row.Rubrique,row.Nature,row['Objectif ou connaissance'],row['Rentrée applicable'],row['Page PDF'],row.Source,
    link.partial?'Partiellement outillé':'Directement outillé',[...link.notions].join(', '),link.models.join(', '),(workshops.get(id)??[]).join(' / '),
    limits[row['ID source'].slice(3)]??'Tâche bornée. L’acquisition durable n’est pas inférée à partir de la seule correction.',row['Visa enseignant']])
}

function write(name,content){
  if(check) assert.equal(readFileSync(auditDir+name,'utf8'),content,name)
  else writeFileSync(auditDir+name,content)
}
function csv(name,rows){
  const quote=s=>'"'+String(s).replace(/^[=+@-]/,"'$&").replaceAll('"','""')+'"'
  write(name,'\uFEFF'+rows.map(row=>row.map(quote).join(';')).join('\n')+'\n')
}
if(!oracle){
  csv('Objectifs-13C4.csv',coverage)
  csv('Bilan-13C4.csv',[['Classe','Domaine','Total','Directs','Partiels','Non outillés'],...totals.values()])
  csv('Banques-13C4.csv',inventory)
  write('Ateliers.md',workshopDoc.join('\n\n')+'\n')
  console.log({legacyEntries,legacyBanks,digest,entries,distinct:signatures.size,models:models.size,banks:(inventory.length-1)*3,
    workshopCount,optionsChecked,variantsChecked,coverage:[...totals.values()]})
}
