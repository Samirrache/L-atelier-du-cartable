// Depuis v2. Les exports utilisent le CSV de 13A, entièrement cité, une ligne par fiche.
import assert from 'node:assert/strict'
import { readFileSync,writeFileSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { grades } from '../src/domain/family.js'
import { catalogue,chapters,subjects,difficulties } from '../src/content/catalogue.js'
import { interactiveCatalogue } from '../src/content/activities.js'
import { library,lessonFor } from '../src/content/lessons.js'
import { numberWorkshops3 } from '../src/content/number-workshops.js'
import { spaceWorkshops3 } from '../src/content/space-workshops.js'
import { dataWorkshops } from '../src/content/data-workshops.js'
import { languageWorkshops } from '../src/content/language-workshops.js'
import { readingWorkshops } from '../src/content/reading-workshops.js'
import { skillOf } from '../src/content/skills.js'
import { hintsFor } from '../src/content/hints.js'
import { bank } from '../src/engine/sheet.js'
import { isCorrect } from '../src/engine/answers.js'
import { available,prepareHomework,resumeHomework,printable } from '../src/engine/homework.js'
import { modes,startRetry,transition,sessionView } from '../src/engine/session.js'
import { projectArchive,progress } from '../src/engine/progress.js'
import { notebook } from '../src/engine/notebook.js'
import { recommend } from '../src/engine/adaptive.js'
import { day } from '../src/engine/reviews.js'

const docs='../docs/', root=docs+'lot-13c6/'
const checking=process.argv.includes('--check')
function read(path){
  const [fields,...rows]=readFileSync(docs+path,'utf8').trim().split(/\r?\n/).map(line=>
    line.slice(1,-1).split('";"').map(cell=>cell.replaceAll('""','"')))
  assert(rows.every(row=>row.length===fields.length),path)
  return rows.map(row=>Object.fromEntries(fields.map((f,i)=>[f,row[i]])))
}
function save(name,rows){
  const quote=s=>'"'+String(s).replace(/^[=+@-]/,"'$&").replaceAll('"','""')+'"'
  const value='\uFEFF'+rows.map(row=>row.map(quote).join(';')).join('\n')+'\n'
  if(checking) assert.equal(readFileSync(root+name,'utf8'),value,name)
  else writeFileSync(root+name,value)
}
function index(rows,key){
  const map=new Map(rows.map(r=>[key(r),r]))
  assert.equal(map.size,rows.length)
  return map
}
const idOf=r=>r['ID ligne'], keyOf=r=>r.Classe+'/'+r.Clé
const list=s=>s?s.split(/ \/ |, /):[]
const hashFile=ext=>createHash('sha256').update(readFileSync(docs+'lot-13a/Matrice-13A-actualisee.'+ext)).digest('hex')
assert.equal(hashFile('csv'),'e800d443dcbc624041728048a63ad75b3ada59149fa3918c5cea5023cc8ecf04')
assert.equal(hashFile('xlsx'),'c932a8382bf865dbe325c69e24e20e76c85dab092d97872d3996cddd837e0f73')
const original=read('lot-13a/Matrice-13A-actualisee.csv')
assert.equal(original.length,1967)
const cycle=index(original.filter(r=>r.Cycle==='3'),idOf)
const base=index(read('lot-13c0/Objectifs-cycle3.csv'),idOf)
const lots=[1,2,3,4,5]
const inputs=name=>lots.flatMap(n=>read('lot-13c'+n+'/'+name+'-13C'+n+'.csv').map(r=>({...r,lot:'13C.'+n})))
const links=index(inputs('Objectifs'),idOf), banks=index(inputs('Banques'),keyOf)
for(const rows of [cycle,base,links]) assert.equal(rows.size,666)
assert.equal(banks.size,79)
const inventory=[['Classe','Matière','Chapitre','Clé','Intitulé','Origine','Disponibilité','Leçon','Séance et devoir','Impression',
  ...difficulties,'Signatures distinctes','Modèles','Références directes du catalogue ou de l’atelier','Document du catalogue','Pages du catalogue']]
const active=new Map(), adult=new Map(),reverse=new Set(), expected=new Set(), seenBanks=new Set()
const signatures=new Map(), models=new Set(), cache=new Map(), totals={}
const hash=createHash('sha256')
let all=0,pools=0,entries=0,workshops=0,runs=0,variants=0,shared=0
// Une erreur fictive par banque permet d’observer la chaîne complète sans stockage réel.
function trace(t,level,mode){
  const {grade,id,subject}=t
  const {plan,session}=prepareHomework({grade,mode,level,notions:[id],count:1},null,()=>.31).prepare({})
  const resumed=resumeHomework(structuredClone(session),{},true,plan,cache)
  const q=resumed.questions[0],view=sessionView(resumed)
  assert.equal(view.question.notion,id)
  assert(!('answer' in view.question) && !('expected' in view.question) && printable(q).prompt)
  const wrong=mode==='practice'
  const input=wrong?(q.choices?.find(c=>c!==q.answer)??'inconnu'):q.answer
  const done=transition(resumed,'answer',input)
  const result=sessionView(done)
  assert.equal(result.corrections[0].expected,q.answer)
  assert.equal(result.corrections[0].correct,!wrong)
  if(mode==='assessment') assert.equal(result.score.outOf20,20)
  const row=projectArchive({...done,sequence:1,completedAt:day},'session-'+done.id)
  assert(row && row.answers[0].notion===id)
  const source={rows:[row]}
  assert.equal(progress(source).groups[0].notion,id)
  const errors=notebook(source).items
  assert.equal(errors.length,Number(wrong))
  if(wrong){
    assert.equal(errors[0].notion,id)
    const retry=startRetry(done,done,0,'same','essai')
    assert.equal(retry.questions[0].signature,q.signature)
    assert.equal(transition(retry,'answer',q.answer).score.earned,1)
    assert.equal(done.score.earned,0)
    const pick=recommend(source,{grade,subject,mode,now:30*day,audioAvailable:false}).picks[0]
    assert(pick.review && pick.notion===id && pick.grade===grade,id)
  }
  runs++
}

for(const grade of grades){
  const audit=['CM1','CM2','6e'].includes(grade)
  const paper=new Set(catalogue(grade).filter(t=>t.status==='disponible').map(t=>t.id))
  const lessons=new Set(library(grade).map(t=>t.id)),tasks=new Set(available(grade).map(t=>t.id))
  const topics=index(interactiveCatalogue(grade),t=>t.id)
  for(const t of topics.values()){
    const key=grade+'/'+t.id, school=t.subject!=='culture'
    const title=[grade,subjects[t.subject],chapters[t.chapter],t.id,t.label]
    if(t.numberIds4 || t.measureIds4 || t.dataIds4 || t.languageIds4 || t.readingIds4) continue
    if(t.status!=='disponible'){
      if(audit) inventory.push([...title,'Historique',t.status,'—','—','—','','','','','','','',''])
      continue
    }
    const lesson=lessonFor(t)
    hash.update(JSON.stringify([t,lesson]))
    const counts=[],local=new Set(),present=new Set()
    const refs=t.numberIds??t.measureIds??t.dataIds??t.languageIds??t.readingIds
    const source=banks.get(key)
    if(audit){
      assert(tasks.has(t.id) && skillOf(t.id)!=='other',key)
      if(school){
        assert(lessons.has(t.id) && lesson.rule && lesson.example && lesson.caution && lesson.summary && lesson.steps.length,key)
        assert.equal(t.effectiveFrom,grade==='CM2'?2026:2025,key)
        if(key==='CM1/alphabet') assert(t.position==='Révision' && t.document==='f2')
        else assert.equal(t.document,t.subject==='maths'?'m3':'f3')
      }
      assert.equal(Boolean(refs),Boolean(source),key)
      if(source){
        seenBanks.add(key)
        assert(paper.has(t.id))
        assert.equal(source.Notion??source.Leçon,t.label,key)
        for(const ref of refs){
          assert(t.pages.includes(Number(ref.split('-')[1].split('.')[0])),ref)
          reverse.add(key+'/'+ref)
        }
      }
    }
    for(const level of [0,1,2]){
      const questions=bank(t,level)
      hash.update(JSON.stringify(questions))
      all+=questions.length
      pools++
      if(!audit) continue
      assert(questions.length,key)
      counts.push(questions.length)
      if(source) assert.equal(questions.length,Number(source[difficulties[level]]),key)
      for(const q of questions){
        entries++
        assert(q.prompt && q.explanation && isCorrect(q,q.answer),q.prompt)
        if(signatures.has(q.signature)) assert.equal(signatures.get(q.signature),q.answer,key)
        signatures.set(q.signature,q.answer)
        local.add(q.signature)
        for(const mode of modes){
          const hints=hintsFor({question:q,grade,mode})
          assert.equal(new Set(hints).size,mode==='assessment'?0:3,key)
          assert(hints.every(h=>h.trim()),key)
        }
        if(source){
          present.add(q.data.model)
          models.add(source.lot+'/'+q.data.model)
          for(const variant of q.data.variants??[]){
            assert(isCorrect(q,variant),q.prompt)
            variants++
          }
        }
      }
      if(school) for(const mode of modes) trace(t,level,mode)
    }
    if(!audit) continue
    if(source){
      assert.equal(local.size,+source['Signatures distinctes'],key)
      assert.deepEqual(present,new Set(list(source.Modèles)),key)
    }
    active.set(key,{t,present})
    const part=totals[grade+'/'+t.subject]??={topics:0,entries:0,paper:0}
    part.topics++
    part.entries+=counts.reduce((a,b)=>a+b)
    part.paper+=Number(paper.has(t.id))
    inventory.push([...title,source?.lot??'Historique',t.status,lessons.has(t.id)?'Oui':'—','Oui',
      paper.has(t.id)?'Fiche autonome':'Par devoir',...counts,local.size,[...present].join(' / '),
      (refs??[]).join(' / '),t.document,t.pages?.join(', ')??''])
  }
  if(!audit) continue
  for(const [i,get] of [numberWorkshops3,spaceWorkshops3,dataWorkshops,languageWorkshops,readingWorkshops].entries()){
    const prefix=i<3?'M3-':'F3-'
    for(const w of get(grade)){
      assert(w.physical && w.model.length && w.review.length && w.refs.length && !('answer' in w),w.title)
      const refs=w.refs.map(r=>prefix+r)
      for(const ref of refs){
        const id=grade+'-'+ref
        assert.equal(links.get(id)?.lot,'13C.'+(i+1),id)
        adult.set(id,[...(adult.get(id)??[]),w.title])
      }
      inventory.push([grade,i<3?'Mathématiques':'Français',w.domain,w.key,w.title,i?'13C.'+(i+1):'13C.1 repris en 13C.6',
        'Atelier accompagné','Menu Leçons','—',w.splitSupport?'Élève puis adulte':'Atelier A4','','','','','',refs.join(' / '),prefix.slice(0,2).toLowerCase(),''])
      workshops++
    }
  }
}
const digest=hash.digest('hex')
assert.equal(digest,'54b2ec25012dd48b65ce6ea227bfff73de38496b7a6c7ab89c419e0ed47a07d6')
assert.equal(all,64908)
assert.equal(pools,1308)
assert.equal(seenBanks.size,banks.size)
console.log({totals,all,pools,entries,distinct:signatures.size,models:models.size,workshops,runs,variants,digest})

// Recompter À propos par classe et position, indépendamment du filtre par source.
const notices=grades.flatMap(catalogue).filter(t=>t.status==='disponible' && !t.numberIds4 && !t.measureIds4 && !t.dataIds4 && !t.languageIds4 && !t.readingIds4)
const annual=notices.filter(t=>grades.slice(0,7).includes(t.grade) && t.subject!=='culture')
const scope=['maths','francais','culture'].map(sub=>new Set(notices.filter(t=>t.subject===sub).map(t=>t.id)).size)
const counts=['Acquisition','Révision'].map(position=>annual.filter(t=>t.position===position).length)
assert.deepEqual(scope,[95,36,2])
assert.deepEqual(counts,[312,33])
assert.equal(annual.length,345)
assert.equal(notices.length,395)
console.log({notices:notices.length,scope,counts})

const coverage=[['ID ligne','ID source','Classe','Matière','Domaine','Rubrique','Nature','Portée','Objectif','BO','Annexe','Page','Source','Rentrée',
  'Contrôle 13C.0','Lot','Potentiel 13C.0','État du lot','Couverture effective','Clés en séance','Modèles ou tâches','Renvois interlots',
  'Ateliers du menu Leçons','Observation ou limite','Visa']]
const summary=new Map(),unique=new Set()
const labels=new Map([['Direct','Direct'],['Directement outillé','Direct'],['Partiel','Partiel'],['Partiellement outillé','Partiel'],
  ['Non outillé','Accompagné'],['Atelier accompagné sans correction automatique','Accompagné']])
const historic=new Map([['6e-M3-14.12','arrondi'],['CM1-M3-18.03','horloge'],['6e-M3-20.09','horloge']])
for(const [id,r] of base){
  const origin=cycle.get(id),item=links.get(id),grade=r.Classe,sub=r.Matière
  assert(origin && item,id)
  for(const field of ['Classe','Domaine','Rubrique','Nature']) assert.equal(item[field],r[field],id)
  for(const field of ['Classe','Domaine','Matière','Nature','Portée','Annexe','ID source','Page PDF','Objectif ou connaissance'])
    assert.equal(origin[field],r[field],id+' '+field)
  assert.equal(item.Objectif,r['Objectif ou connaissance'],id)
  assert.equal(item.Rubrique,origin['Compétence ou rubrique'],id)
  assert.equal(item.lot,r['Lot proposé'],id)
  assert.equal(item.Rentrée,grade==='CM2'?'2026':'2025',id)
  assert.equal(item.Rentrée,r['Rentrée applicable'],id)
  assert.equal(item.Page,r['Page PDF'],id)
  assert.equal(item['Annexe officielle']??item['Source officielle'],r.Source,id)
  assert.equal(r.Source,origin['Lien page'])
  assert(r.BO.endsWith('/MENE2504620A') && r.Source.endsWith('#page='+item.Page))
  assert.equal(item.Visa,'À relire')
  const norm=grade+'/'+item.Objectif.toLowerCase().replace(/[^\p{L}\p{N}]/gu,'')
  assert(!unique.has(norm),id)
  unique.add(norm)
  const raw=item['Couverture effective']??item.État,state=labels.get(raw)
  const keys=list(item.Notions??item.Clé),tasks=list(item.Modèles)
  const cross=list(item['Objectifs déjà rattachés'])
  const workshops=adult.get(id)??[]
  let reason=item['Limite ou vérification attendue']??item['Vérification ou limite']??item.Limite
  if(id==='6e-M3-20.09'){
    keys.push('horloge')
    tasks.push('Réglage des aiguilles en heures et minutes')
    reason='Le cadran interactif se règle en heures et minutes. Le choix du cadran inclut les secondes. Observer le réglage de la trotteuse sur une horloge manipulable.'
  }
  if(id==='6e-M3-16.10') assert.deepEqual(workshops,['Inventer un problème de fractions'])
  else assert.deepEqual(workshops.toSorted(),(item.Ateliers?item.Ateliers.split(' / '):[]).toSorted(),id)
  if(item.lot==='13C.1' && state==='Partiel' && reason.startsWith('La banque vérifie')){
    const observations={
      packs:'Faire constituer une collection réelle, organiser les groupements et justifier le dénombrement.',
      decimalSwitch:'Faire passer de l’écriture à une représentation sur une droite ou un quadrillage, puis faire lire le nombre.',
      share:'Demander deux représentations du même partage et faire expliquer l’équivalence des fractions.',
      writtenProduct:'Faire expliquer le produit de deux décimaux à partir des dimensions et de l’aire d’un rectangle.',
      program:'Demander de rédiger un autre programme et le faire exécuter par un camarade.',
      lineFraction:'Faire graduer un segment vierge en vérifiant le choix de l’unité et la régularité des intervalles.',
      multiples:'Faire justifier un dénominateur commun et le choix du diviseur utilisé pour simplifier.',
      mapScale:'Faire justifier le rapport plan–réalité et le passage à une unité commune sur un autre plan.',
    }
    reason=observations[tasks[0]]
    assert(reason,id)
    if(r.Nature==='Automatisme') reason+=' Observer aussi l’aisance sans aide.'
  }
  if(state==='Partiel' && !workshops.length && item.lot==='13C.2'){
    const check={
      perimeter:'Faire annoter le contour et justifier le choix des longueurs puis de l’unité.',
      elapsed:'Faire représenter les deux instants sur une ligne du temps et vérifier les changements d’unité.',
      disk:'Faire placer et décrire des points à l’intérieur, sur le bord et à l’extérieur du disque.',
      solids:'Faire décrire les faces, arêtes et sommets sur un solide manipulé.',
      stacks:'Faire reconstruire l’assemblage et vérifier les cubes cachés par couche.',
      bisectors:'Faire tracer la médiatrice et justifier l’égalité des distances.',
      triangleAngles:'Faire construire le triangle et vérifier les contraintes sur ses trois angles.',
    }
    if(id!=='6e-M3-20.09'){
      assert(check[tasks[0]],id)
      reason=check[tasks[0]]
    }
  }
  if(state==='Accompagné' && r.Domaine==='Écriture' && reason.startsWith('Les tâches bornées'))
    reason='L’adulte relit le texte personnel et ses reprises, vérifie la lisibilité et observe la régularité des productions sur plusieurs jours.'
  assert(state && reason && (state==='Accompagné'?(!keys.length && !tasks.length && workshops.length):(keys.length && tasks.length)),id)
  if(cross.length){
    shared++
    assert(item.lot==='13C.3' && r.Nature==='Synthèse')
    for(const target of cross){
      const other=links.get(target)
      assert(other.Classe===grade && ['13C.1','13C.2'].includes(other.lot),id)
      assert(keys.every(k=>list(other.Notions).includes(k)) && tasks.every(m=>list(other.Modèles).includes(m)),id+' → '+target)
    }
  }
  const found=new Set()
  for(const k of keys){
    const key=grade+'/'+k
    const {t,present}=active.get(key)
    assert.equal(subjects[t.subject],sub,id)
    if(k===historic.get(id)){
      assert(t.pages.includes(+item.Page))
      found.add(k==='horloge'?'Réglage des aiguilles en heures et minutes':'Arrondi à trois rangs')
    }else{
      if(!cross.length) expected.add(key+'/'+r['ID source'])
      assert(tasks.some(m=>present.has(m)),id)
      for(const m of tasks) if(present.has(m)) found.add(m)
    }
  }
  assert.deepEqual(found,new Set(tasks),id)
  coverage.push([id,r['ID source'],grade,sub,r.Domaine,r.Rubrique,r.Nature,r.Portée,item.Objectif,r.BO,r.Annexe,item.Page,r.Source,item.Rentrée,
    r['Contrôle du passage'],item.lot,r.Potentiel,raw,state,keys.join(' / '),tasks.join(' / '),cross.join(' / '),workshops.join(' / '),reason,item.Visa])
  const group=[grade,sub,r.Domaine],key=group.join('/')
  const counts=summary.get(key)??[...group,0,0,0,0,0,0,0]
  counts[3]++
  counts[4+['Direct','Partiel','Accompagné'].indexOf(state)]++
  counts[7]+=Number(workshops.length>0)
  counts[8]+=Number(state==='Partiel' && !workshops.length)
  counts[9]+=Number(cross.length>0)
  summary.set(key,counts)
}
assert.equal(shared,8)
assert.deepEqual(expected,reverse)
assert(inventory.every(row=>row.length===inventory[0].length))
save('Couverture-cycle3.csv',coverage)
save('Bilan-cycle3.csv',[['Classe','Matière','Domaine','Total','Direct','Partiel','Accompagné seul','Avec atelier','Partiel sans atelier dédié','Renvois interlots'],...summary.values()])
save('Inventaire-cycle3.csv',inventory)
console.log({objectifs:unique.size,liens:reverse.size,renvois:shared,avecAtelier:adult.size})
