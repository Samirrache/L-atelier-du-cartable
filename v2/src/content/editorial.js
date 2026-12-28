// Correction d’affichage de 13B.5. Le stimulus figé, sa signature et son
// corrigé restent lisibles dans les séances et sauvegardes antérieures.
const repeatedPronoun='Lis « Nino attrape la corde, puis il la pose près du banc. » Qui ou quoi est désigné par « la » ?'
export function displayedPrompt(question) {
  if (question.notion==='indiceslecture' && question.prompt===repeatedPronoun) {
    return 'Lis « Nino attrape la corde, puis il la pose près du banc. » Que reprend « la » dans « il la pose » ?'
  }
  return question.prompt
}
