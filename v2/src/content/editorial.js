// Correction d’affichage de 13B.5. Le stimulus figé, sa signature et son
// corrigé restent lisibles dans les séances et sauvegardes antérieures.
const repeatedPronoun='Lis « Nino attrape la corde, puis il la pose près du banc. » Qui ou quoi est désigné par « la » ?'
export function displayedPrompt(question) {
  if (question.notion==='indiceslecture' && question.prompt===repeatedPronoun) {
    return 'Lis « Nino attrape la corde, puis il la pose près du banc. » Que reprend « la » dans « il la pose » ?'
  }
  // 13C.6 · Le corrigé compare deux offres exclusives. Mélanger les lots
  // donnerait un autre minimum. Conserver la question source pour la reprise.
  if (question.notion==='problemescycle3' && question.data?.model==='optimize' &&
      question.prompt.startsWith('L’atelier doit acheter au moins ')) {
    return 'Choisis une seule offre pour tous les lots. '+question.prompt
  }
  return question.prompt
}
