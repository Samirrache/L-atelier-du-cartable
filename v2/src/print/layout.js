import { paginate } from './pages.js'

export function loadPaperFonts() {
  return Promise.all(['Feuille','OpenDyslexic'].flatMap(family=>
    [400,800].map(weight=>document.fonts.load(weight+' 14px '+family))))
}

// Seul le profil actif pilote la mise en page. Aucun accès aux préférences
// des autres enfants, y compris quand un parent prépare plusieurs devoirs.
export function layoutPaper(questions,options) {
  const {dyslexic,paper,contrast}=document.documentElement.dataset
  const ctx=document.createElement('canvas').getContext('2d')
  const family=dyslexic?'OpenDyslexic, Feuille':'Feuille'
  return paginate(questions,{...options,dyslexic:!!dyslexic,roomy:!!paper,mono:options.mono || !!contrast},
    (text,size,bold)=>{
      ctx.font=(bold?'800 ':'400 ')+size+'px '+family
      return ctx.measureText(text).width
    })
}
