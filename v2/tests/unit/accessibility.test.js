import { beforeEach,expect,it,vi } from 'vitest'
import { IDBFactory,IDBKeyRange } from 'fake-indexeddb'
import { openStorage } from '../../src/storage/database.js'
import { displayStore,normalizeDisplay } from '../../src/storage/accessibility.js'
import { paginate } from '../../src/print/pages.js'

const create={type:'create',name:'Soleil',grade:'CP',avatar:'fox'}
beforeEach(()=>{
  vi.stubGlobal('indexedDB',new IDBFactory())
  vi.stubGlobal('IDBKeyRange',IDBKeyRange)
})

it('valeurs bornées, sans interpréter les anciennes données comme des préférences',()=>{
  expect(normalizeDisplay({size:'500',theme:'script',contrast:'false',paper:1,grade:'CP'})).toEqual(normalizeDisplay())
  expect(normalizeDisplay({still:true,size:'200'})).toMatchObject({still:true,size:'200',quiet:false})
})

it('deux onglets modifient des options indépendantes sans écrasement, remise à zéro ciblée',async()=>{
  const db=await openStorage()
  const other=await openStorage()
  const {active}=await db.change(create)
  const scope=db.forProfile(active)
  await scope.commitActive('work',0,{answer:'7'})
  const a=displayStore(scope), b=displayStore(other.forProfile(active))
  await Promise.all([a.save({size:'150'}),b.save({theme:'dark'}),a.save({letters:'wide'})])
  expect(await b.load()).toMatchObject({size:'150',theme:'dark',letters:'wide'})
  await b.save(normalizeDisplay())
  expect(await a.load()).toEqual(normalizeDisplay())
  expect(await scope.readActive('work')).toEqual({revision:1,value:{answer:'7'}})
  db.close()
  other.close()
})

it('aucune écriture à la simple lecture, après changement de profil ou suppression',async()=>{
  const db=await openStorage()
  const {active:id}=await db.change(create)
  const first=db.forProfile(id)
  const display=displayStore(first)
  expect(await display.load()).toEqual(normalizeDisplay())
  expect(await first.readActive('accessibility-v1')).toBeUndefined()
  await display.save({dyslexic:true})
  await db.change({...create,type:'edit',id,revision:1,grade:'CE1'})
  expect((await display.load()).dyslexic).toBe(true)
  const {active}=await db.change({...create,name:'Plume'})
  await expect(display.save({theme:'soft'})).rejects.toMatchObject({name:'ConflictError'})
  expect(await displayStore(db.forProfile(active)).load()).toEqual(normalizeDisplay())
  await db.change({type:'delete',id,revision:2})
  await expect(display.save({size:'125'})).rejects.toMatchObject({name:'ConflictError'})
  db.close()
})

it('préserve une version future des préférences',async()=>{
  const db=await openStorage()
  const {active}=await db.change(create)
  const scope=db.forProfile(active)
  await scope.commitActive('accessibility-v1',0,{version:9})
  await expect(displayStore(scope).save(normalizeDisplay())).rejects.toMatchObject({name:'VersionError'})
  expect((await scope.readActive('accessibility-v1')).value).toEqual({version:9})
  db.close()
})

it('long corrigé en grands caractères, les lignes restent entre les marges A4',()=>{
  const question={grade:'CP',subject:'maths',difficulty:'facile',prompt:'Calcule 2 + 3.',answer:'5',explanation:'Une ligne de texte. '.repeat(150)}
  const measure=(text,size)=>text.length*size*.72
  const pages=paginate([question],{title:'W'.repeat(70),dyslexic:true,roomy:true,mode:'both',scoring:true},measure)
  expect(pages.length).toBeGreaterThan(2)
  for(const {items} of pages) for(const {value,x,y,size} of items){
    if(!value) continue
    expect(y).toBeLessThanOrEqual(803)
    expect(x+measure(value,size)).toBeLessThanOrEqual(555)
  }
})
