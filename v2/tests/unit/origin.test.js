import { test,expect } from 'vitest'
import { originForBuild } from '../../pwa/origin.js'

test('origine de compilation unique, locale par défaut, sinon HTTPS canonique',()=>{
  expect(originForBuild()).toBe('http://127.0.0.1:4174')
  const target='https://recette.example:444'
  expect(originForBuild(target)).toBe(target)
  for (const value of ['', '*','https://*.example','http://recette.example','https://a@b.example',
    target+'/',target+'/v1',target+'?a',target+'#test',target+',https://autre.example']) {
    expect(()=>originForBuild(value)).toThrow()
  }
})
