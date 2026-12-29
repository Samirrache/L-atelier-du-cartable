import {test,expect} from 'vitest'
import {fragments,pronounce} from '../../src/engine/pronunciation.js'
import {grades} from '../../src/domain/family.js'
import {library,lessonFor} from '../../src/content/lessons.js'

test('nombres français, milliers, rangs et décimales sans perte des zéros',()=>{
  expect(pronounce('21, 71, 80, 81, 91, 99')).toBe('vingt et un, soixante et onze, quatre-vingts, quatre-vingt-un, quatre-vingt-onze, quatre-vingt-dix-neuf')
  expect(pronounce('2 000 300')).toBe('deux millions trois cents')
  expect(pronounce('0,00032')).toBe('zéro virgule zéro zéro zéro trois deux')
  expect(pronounce('2,05 + 12,50')).toBe('deux virgule zéro cinq plus douze virgule cinq zéro')
  expect(pronounce('au CM2 et en 3e')).toBe('au C M deux et en troisième')
})

test('fractions, opérations et signes sans calcul ni réponse ajoutée',()=>{
  expect(pronounce('1/2 + 3/4')).toBe('un demi plus trois quarts')
  expect(pronounce('2/3 × 35/60')).toBe('deux tiers fois trente-cinq sur soixante')
  expect(pronounce('8 ÷ 4 = …')).toBe('huit divisé par quatre égale à compléter')
  expect(pronounce('-0,25')).toBe('moins zéro virgule deux cinq')
  expect(pronounce('3 < 5')).toBe('trois inférieur à cinq')
  expect(pronounce('10^-4')).toBe('dix puissance moins quatre')
  expect(pronounce('3,2 × 10⁻⁴')).toBe('trois virgule deux fois dix puissance moins quatre')
  expect(pronounce('2(3x − 1)')).toBe('deux fois ouvre la parenthèse trois ixe moins un ferme la parenthèse')
  expect(pronounce('BC² = 25 cm²')).toBe('B C au carré égale vingt-cinq centimètres carrés')
})

test('durées, horaires, longueurs, masses, monnaies et symboles',()=>{
  expect(pronounce('1 h 00, 14 h 05, 2 h 15 min')).toBe('une heure pile, quatorze heures cinq minutes, deux heures quinze minutes')
  expect(pronounce('1 h = 60 min')).toBe('une heure égale soixante minutes')
  expect(pronounce('3 km en m')).toBe('trois kilomètres en mètres')
  expect(pronounce('1 kg = 1 000 g')).toBe('un kilogramme égale mille grammes')
  expect(pronounce('25 % de 4 €')).toBe('vingt-cinq pour cent de quatre euros')
  expect(pronounce('−3 °C')).toBe('moins trois degrés Celsius')
  expect(pronounce('45°')).toBe('quarante-cinq degrés')
})

test('toutes les leçons, même ordre, fragments courts et absence de symboles de calcul bruts',()=>{
  for (const t of grades.flatMap(library)) {
    const l=lessonFor(t)
    for (const text of [l.rule,l.example,...l.steps,l.caution,l.summary]) {
      const parts=fragments(text)
      expect(parts.every(s=>s.length>0 && s.length<=145)).toBe(true)
      expect(parts.join(' ')).toBe(pronounce(text))
      expect(parts.join(' ')).not.toMatch(/[+−×÷=<>%^²³°…→↔]|NaN|undefined/)
    }
  }
})
