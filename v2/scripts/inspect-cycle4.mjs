// Exécuter depuis v2. Le JSON est l’entrée de prepare-cycle4.py.
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { grades } from '../src/domain/family.js'
import { catalogue } from '../src/content/catalogue.js'
import { interactiveCatalogue } from '../src/content/activities.js'
import { library, lessonFor } from '../src/content/lessons.js'
import { available } from '../src/engine/homework.js'
import { bank } from '../src/engine/sheet.js'
import { isCorrect } from '../src/engine/answers.js'

const cycleGrades = ['5e', '4e', '3e']
const inventory = []
const signatures = new Map()
const digest = createHash('sha256')
let entries = 0
let banks = 0

for (const grade of grades) {
  const inCycle = cycleGrades.includes(grade)
  const paper = new Set(catalogue(grade).filter(topic => topic.status === 'disponible').map(topic => topic.id))
  const lessons = new Set(library(grade).map(topic => topic.id))
  const homework = new Set(available(grade).map(topic => topic.id))
  const topics = interactiveCatalogue(grade).filter(topic=>!topic.numberIds4 && !topic.measureIds4 && !topic.dataIds4 && !topic.languageIds4 && !topic.readingIds4)
  assert.equal(new Set(topics.map(topic => topic.id)).size, topics.length, grade)
  for (const topic of topics) {
    const active = topic.status === 'disponible'
    const counts = []
    const distinct = new Set()
    const samples = []
    if (active) {
      digest.update(JSON.stringify([topic, lessonFor(topic)]))
      for (const level of [0, 1, 2]) {
        const questions = bank(topic, level)
        digest.update(JSON.stringify(questions))
        entries += questions.length
        banks++
        if (!inCycle) continue
        assert(questions.length && homework.has(topic.id), topic.id)
        counts.push(questions.length)
        samples.push([questions[0].prompt, questions[0].answer])
        for (const question of questions) {
          assert(isCorrect(question, question.answer), question.prompt)
          if (signatures.has(question.signature)) assert.equal(signatures.get(question.signature), question.answer)
          signatures.set(question.signature, question.answer)
          distinct.add(question.signature)
        }
      }
    }
    if (inCycle) inventory.push({
      grade, id:topic.id, subject:topic.subject, title:topic.label, status:topic.status,
      document:topic.document, pages:topic.pages, position:topic.position,
      lesson:lessons.has(topic.id), paper:paper.has(topic.id), homework:homework.has(topic.id),
      counts, distinct:distinct.size, samples,
    })
  }
}
assert.equal(entries, 64908)
assert.equal(banks, 1308)
const hash = digest.digest('hex')
assert.equal(hash, '54b2ec25012dd48b65ce6ea227bfff73de38496b7a6c7ab89c419e0ed47a07d6')
console.log(JSON.stringify({ entries, banks, hash, distinct:signatures.size, inventory }))
