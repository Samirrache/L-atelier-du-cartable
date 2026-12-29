import { hints4 } from './numbers4.js'
import { readingTopic } from './reading-cycle.js'
import { languageTopic } from './language-cycle.js'
import { literacyTopic } from './literacy.js'
import { frenchTopic } from './french-cycle.js'
import { spaceTopic } from './space.js'
import { cycleTopic,guides } from './numbers2.js'
import { numberTopic } from './numbers3.js'
import { spaceTopic3 } from './space3.js'
import { dataTopic } from './data-cycle.js'
// Conseils à la demande. Les trois niveaux portent sur la méthode et ne
// dépendent jamais du corrigé ni d’une comparaison avec la saisie.
const hints = {
  addition:['Que faut-il réunir ?', 'Ajouter, c’est avancer.', 'Pars du plus grand nombre. Avance par dizaines puis par unités.'],
  soustraction:['Quel nombre diminue ?', 'Retirer, c’est reculer.', 'Recule par dizaines puis par unités. Ajoute ce que tu as retiré pour vérifier.'],
  complement:['Où veux-tu arriver ?', 'Cherche la distance entre le départ et le but.', 'Compte les pas pour atteindre le but, sans compter la case de départ.'],
  comparaison:['Lequel vient en premier quand tu comptes ?', 'La grande ouverture du signe regarde le plus grand nombre.', 'Compare les dizaines, puis les unités si les dizaines sont égales. Pense aussi au nombre de chiffres.'],
  suite:['Regarde deux voisins.', 'On avance toujours du même nombre.', 'Repars du dernier nombre et fais encore un saut de même taille.'],
  billes:['Où sont les billes ?', 'Réunir deux collections, c’est additionner leurs tailles.', 'Compte celles du sac puis continue avec celles de la boîte.'],
  produit:['Repère les groupes égaux.', 'Un produit peut se calculer par additions répétées.', 'Écris un terme par groupe puis regroupe les termes deux par deux.'],
  decomposition:['Repère le chiffre tout à droite.', 'Chaque rang vaut dix fois le rang à sa droite.', 'Écris la valeur de chaque chiffre avec les zéros de son rang, puis relie les termes par +.'],
  double:['Cherches-tu une part ou le tout ?', 'Un double réunit deux parts égales. Une moitié est une de ces parts.', 'Dessine deux boîtes identiques. Vérifie que le contenu des deux donne le tout.'],
  monnaie:['Quelle somme vas-tu dépenser ?', 'Le coût total dépend du nombre de cahiers et du prix de chacun.', 'Additionne les prix, puis cherche ce qui manque pour atteindre la valeur du billet.'],
  conversion:['Dans quelle unité dois-tu répondre ?', 'Une heure vaut 60 minutes, un mètre 100 centimètres, un euro 100 centimes. Kilo signifie mille.', 'Convertis les grandes unités, puis ajoute les petites s’il y en a.'],
  decimaux:['Où sont les virgules ?', 'Additionne les chiffres de même rang.', 'Aligne les virgules et complète à droite par des zéros si nécessaire. Commence à droite.'],
  echelle:['Combien de zéros vois-tu dans le facteur ?', 'Multiplier par dix donne à chaque chiffre la valeur du rang suivant vers la gauche.', 'Dans un tableau de numération, décale les chiffres d’un rang par zéro du facteur.'],
  fraction:['En combien de parts égales le tout est-il partagé ?', 'Le dénominateur donne le nombre de parts. Le numérateur indique combien en prendre.', 'Divise le total par le nombre de parts égales, puis prends autant de parts que demandé.'],
  division:['Combien de groupes complets peux-tu former ?', 'Le reste doit être plus petit que le diviseur.', 'Cherche le plus grand multiple du diviseur qui ne dépasse pas le dividende, puis calcule l’écart.'],
  proportion:['Quelles quantités ont le même prix par objet ?', 'Doubler le nombre de lots double aussi le prix.', 'Cherche combien de lots entiers il faut. Si cela ne suffit pas, calcule le prix d’un seul objet.'],
  rectangle:['Cherches-tu un contour ou une surface ?', 'Le périmètre mesure le tour. L’aire compte les carrés unités.', 'Pour le tour, suis les quatre côtés. Pour la surface, compte par rangées. Vérifie ton unité.'],
  priorites:['Repère les groupes entre parenthèses.', 'Commence par les parenthèses les plus intérieures. Hors parenthèses, la multiplication passe avant l’addition et la soustraction.', 'Remplace un premier calcul par sa valeur, puis recopie le reste avant de continuer.'],
  somme:['Les parts ont-elles la même taille ?', 'Pour additionner, il faut un dénominateur commun.', 'Si besoin, multiplie le haut et le bas par le même facteur. Additionne ensuite les numérateurs.'],
  duree:['Cherches-tu des heures ou des minutes ?', 'Une heure contient 60 minutes.', 'Pour des minutes, multiplie les heures par 60 puis ajoute le reste. Pour des heures, divise les minutes par 60.'],
  remise:['Distingue le prix de départ et la réduction.', 'Un pourcentage indique une part pour cent.', 'Multiplie le prix par le taux, divise par cent, puis retranche la réduction.'],
  angle:['Quel angle manque ?', 'Dans un triangle, les trois angles totalisent 180°.', 'Additionne les deux mesures connues puis cherche le complément à 180°.'],
  relatifs:['Repère le signe de chaque nombre et celui de l’opération.', 'Soustraire revient à ajouter l’opposé. Pour une somme, regarde le sens du déplacement.', 'Sur une droite, pars du premier nombre et avance à droite pour ajouter un positif, à gauche pour un négatif.'],
  equation:['Où se trouve l’inconnue ?', 'Effectue la même opération dans les deux membres.', 'Regroupe les termes en x à gauche, les constantes à droite, puis divise par le coefficient de x.'],
  developper:['Dois-tu ouvrir ou former des parenthèses ?', 'La distributivité relie un produit à une somme ou une différence.', 'Pour développer, multiplie chaque terme. Pour factoriser, divise chaque terme par le facteur demandé.'],
  pythagore:['Repère le côté opposé à l’angle droit.', 'Le carré de l’hypoténuse est la somme des carrés des deux autres longueurs.', 'Calcule les deux carrés et additionne-les. Quelle longueur positive a cette somme pour carré ?'],
  puissances:['Repère le produit, le quotient ou la puissance de puissance.', 'À base égale, le produit additionne les exposants et le quotient les soustrait.', 'Pour une puissance de puissance, compte les groupes de facteurs. Vérifie aussi le signe de ton exposant.'],
  scientifique:['Où est le premier chiffre non nul ?', 'Le coefficient est au moins égal à 1 et strictement inférieur à 10.', 'Place la virgule après le premier chiffre non nul. Compte les rangs et vérifie le signe de la puissance.'],
  arrondi:['Quel est le dernier rang à garder ?', 'Regarde le chiffre juste à droite de ce rang.', 'À partir de 5, augmente d’une unité le rang conservé. Pense aux retenues.'],
  graphie:['Lis les lettres autour du trou.', 'Essaie chaque son dans le mot entier.', 'Prononce lentement les deux essais. Lequel forme un mot que tu connais ?'],
  alphabet:['Observe le début des mots.', 'Compare les lettres de gauche à droite.', 'Si deux lettres sont identiques, passe aux suivantes. Un mot vient avant son prolongement.'],
  accord:['Repère le nom.', 'L’adjectif prend le genre et le nombre du nom.', 'Essaie la forme au singulier puis vérifie la marque du pluriel si nécessaire.'],
  conjugaison:['Quel est le sujet ?', 'La terminaison dépend de la personne et du temps.', 'Récite le verbe au temps demandé jusqu’au bon pronom, puis vérifie le radical et la terminaison.'],
  reperes:['Cherche le mot clé de la question.', 'Classe les propositions par lieu, époque ou ordre dans le temps selon la question.', 'Écarte les choix qui ne correspondent pas au repère demandé, puis relis la phrase avec ton choix.'],
  sciences:['Quel phénomène ou objet est décrit ?', 'Relie chaque choix à sa définition ou à son rôle.', 'Teste chaque proposition dans la situation décrite. Vérifie toutes les conditions.'],
  associer:['Observe chaque opération séparément.', 'Chaque résultat sert une fois.', 'Commence par le calcul qui te semble le plus simple. Vérifie ensuite les paires restantes.'],
  ordre:['Cherche le plus petit nombre.', 'Sur une droite, les nombres augmentent vers la droite.', 'Compare les voisins deux par deux. Pour deux négatifs, le plus éloigné de zéro est le plus petit.'],
  droite:['Observe les nombres aux deux extrémités.', 'Chaque intervalle représente le même pas.', 'Cherche l’écart entre les deux extrémités. Partage cet écart en quatre puis avance pas à pas.'],
  horloge:['Distingue la petite et la grande aiguille.', 'La petite indique les heures, la grande les minutes.', 'Un tour de la grande aiguille dure une heure. Compte de cinq en cinq à partir du 12 pour repérer les minutes.'],
  pose:['Repère la colonne des unités.', 'On additionne les chiffres de même rang, de droite à gauche.', 'Écris les unités de chaque somme en bas. Reporte les dizaines de cette somme dans la colonne suivante.'],
  objets:['Observe le sac de départ.', 'Enlever des billes réduit la collection.', 'Touche une bille par objet retiré. Compte ensuite celles qui restent dans le sac.'],
  analyse:['Relis la phrase à voix haute.','Pour trouver le verbe, raconte la scène demain. Pour le sujet, cherche de qui on parle.','Cherche le nom de l’animal et le petit mot qui va avec lui. Regarde aussi ce qui complète la phrase.'],
  audio:['Écoute à nouveau le message.','Imagine la scène dans ta tête. Qui fait quoi ?','Redis à ta manière ce qui arrive au début, puis à la fin. Compare avec les choix.'],
  trajet:['Que se passe-t-il en premier ?', 'Quand on descend, le nombre diminue. Quand on monte, il augmente.', 'Trouve le nombre après la descente. Repars de ce nombre pour la montée.'],
}

export function hintsFor(view) {
  if (!view.question || !['learning','practice'].includes(view.mode)) return []
  const {notion,prompt} = view.question
  const topic=literacyTopic(notion) ?? frenchTopic(notion) ?? spaceTopic(notion)
  if (topic) return [topic.first,topic.next,topic.last ?? topic.caution]
  const reading=readingTopic(notion)
  if (reading) return reading.guide.slice(3,6)
  const collegeHints=hints4(notion,view.grade??view.question.grade)
  if (collegeHints) return collegeHints
  const numbers = numberTopic(notion) ?? spaceTopic3(notion) ?? dataTopic(notion) ?? languageTopic(notion)
  if (numbers) return numbers.guide.slice(3)
  if (cycleTopic(notion)) {
    const [,approach,trap,memo]=guides[notion]
    if (notion==='tout' && prompt.includes('euros')) return [
      'Dans quelle unité sont les prix ?', 'Un euro vaut cent centimes.', 'Réunis les deux prix en centimes, puis regroupe par centaines.']
    if (notion==='etapes' && prompt.includes('Lou')) return [
      'De qui connais-tu le nombre de cartes ?', 'Dessine deux barres, dont une plus longue.',
      'Trouve la longueur de la plus grande barre, puis réunis les deux.']
    if (notion==='combinaisons' && !prompt.includes('badge')) return [
      'Qui a le plus de perles ?', '« Fois » indique des groupes de même taille.',
      'Dessine une barre pour le petit groupe. Répète-la pour former le grand.']
    if (notion==='partagerdeux' && prompt.includes('impair')) return [
      'Observe les unités.', 'Essaie de faire des groupes de deux.', 'S’il reste une unité seule, le nombre est impair.']
    if (notion==='partagerdeux' && prompt.includes('Décompose')) return [
      'Quel produit cherches-tu ?', 'Avance de groupe en groupe.', 'Vérifie le facteur manquant en multipliant.']
    if (notion==='lirepart' && prompt.includes('Complète')) return [
      'Compare les dénominateurs.', 'Chaque part est redécoupée de la même façon.',
      'Multiplie le numérateur par le nombre de nouveaux morceaux dans une part.']
    if (notion==='balance' && prompt.includes('Choisis')) return [
      'Observe le résultat.', 'Ajouter une quantité positive fait grandir le nombre.', 'Compare le premier nombre et le résultat. Faut-il avancer ou reculer ?']
    if (notion==='numeration') return [approach,memo,'Sépare les paquets et les unités. Relis le nombre entier pour vérifier chaque rang.']
    if (notion==='dizaine' && prompt.includes('Additionne')) return [
      'Observe le deuxième nombre.', 'Sépare ses dizaines et ses unités.', 'Avance par dizaines entières, puis ajoute les unités restantes.']
    if (notion==='echelons' && view.grade==='CE2') return [
      'Repère le nombre de dizaines.', 'Multiplier par cent revient à multiplier deux fois par dix.',
      'Pour multiplier par des dizaines, multiplie par leur nombre puis décale les chiffres d’un rang vers la gauche.']
    if (notion==='partagerdeux' && prompt.includes('double')) return [
      'Quelle quantité faut-il répéter ?', 'Le double est la réunion de deux quantités identiques.',
      'Dessine deux boîtes contenant chacune le nombre de départ et réunis leurs contenus.']
    return [approach,memo,trap]
  }
  if (notion==='relatifs' && prompt.includes('×')) return ['Observe les signes des facteurs.',
    'Un produit de deux facteurs de même signe est positif.', 'Multiplie les distances à zéro puis vérifie le signe du produit.']
  if (notion==='analyse' && view.grade==='CP') {
    if (prompt.includes('deuxième phrase')) return ['De quel animal parle-t-on ?',
      'Le pronom remplace le groupe qui nomme cet animal. L’adjectif le décrit.',
      'Redis la deuxième phrase avec le nom de l’animal. Quel mot change ? Lequel dit comment il est ?']
    return ['Relis toute la phrase.', 'Le nom désigne un animal. Le déterminant accompagne son nom.',
      'Raconte la scène demain. Le mot qui change est le verbe. Compare avec les deux autres mots.']
  }
  const result = [...hints[notion]]
  if (notion==='ordre' && !prompt.includes('-')) result[2]='Compare deux voisins à la fois. Si le premier est plus grand, échange-les.'
  if (notion==='horloge' && view.grade==='CP' && prompt.includes('«')) result[0]='Retrouve le mot entre guillemets. Lis l’heure de cette activité.'
  if (notion==='horloge' && view.grade==='CP') result[2]='Pour une heure pile, la grande aiguille reste en haut. Déplace la petite.'
  return result
}
