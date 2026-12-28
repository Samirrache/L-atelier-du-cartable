// Annexe 3, identifiants exacts de la matrice 13A.
const grades=['CP','CE1','CE2']
const entries=[
  ["lettressons", "Lettres et sons dans les mots", "reading", "05.05 05.11 09.69", "06.38 06.41 06.42 11.17", "07.45",
    "Observe les lettres dans le mot.",
    "Sépare les groupes de lettres.",
    "Compare les deux mots en les lisant lentement.",
    "Dans « chou », les lettres « ch » se lisent ensemble.",
    "Fais lire les exemples à un adulte selon les sons déjà étudiés."],
  ["decodelecture", "Des syllabes aux mots et aux phrases", "reading", "05.08 05.12 05.15 05.41 05.44 05.46", "06.38 06.41 06.45", "07.47 07.49 07.50",
    "Regarde toutes les lettres du mot.",
    "Assemble les morceaux sans les inverser.",
    "Relis le mot ou la phrase pour vérifier le sens.",
    "« la » puis « pin » donnent « lapin ».",
    "Relis le mot dans une phrase, puis essaie un mot nouveau."],
  ["texteslus", "Comprendre un texte lu", "reading", "05.71 05.80 06.17", "06.81 07.07 07.26", "07.74 07.84 08.05",
    "Lis le texte une première fois.",
    "Repère de qui ou de quoi il parle.",
    "Relis la phrase où se trouve l’information.",
    "Dans un récit, on suit des personnages et des événements.",
    "Présente le sujet du texte à un adulte en une phrase."],
  ["indiceslecture", "Comprendre par les indices du texte", "reading", "05.73 05.75 05.78 05.79", "06.83 07.00 07.04 07.06", "07.78 07.80 08.00 08.03",
    "Repère ce qui est écrit juste avant et juste après.",
    "Cherche le personnage ou l’objet qui convient au sens.",
    "Choisis les mots du texte qui appuient ta réponse.",
    "Des traces de pas mouillées peuvent indiquer que quelqu’un revient de la pluie.",
    "Montre tes indices dans le texte et explique ton raisonnement."],
  ["ordrerecit", "Remettre un récit en ordre", "reading", "05.71 05.80", "06.81 07.07", "07.74 08.05",
    "Repère la première action.",
    "Cherche les mots qui indiquent le temps.",
    "Relis dans l’ordre et vérifie la dernière action.",
    "D’abord on ouvre la porte, puis on entre.",
    "Raconte la suite en utilisant « d’abord », « puis » et « enfin »."],
  ["copierelecture", "Copier et vérifier", "writing", "10.23 10.26 10.28 10.31 10.33", "11.46 11.48 11.51 11.53 11.55", "12.52",
    "Observe le modèle avant de commencer.",
    "Copie par mot ou par petit groupe de mots.",
    "Relis en vérifiant lettres, accents, espaces et ponctuation.",
    "Copie « Le chat dort. » puis compare à nouveau les deux phrases.",
    "Sur papier, vérifie aussi la lisibilité et la tenue de ligne avec un adulte."],
  ["dicteescycle", "Écrire sous la dictée", "writing", "09.69 10.01 10.05", "11.33 11.35", "12.39",
    "Écoute le message en entier.",
    "Repère les mots et les syllabes.",
    "Relis ce que tu as écrit et vérifie les marques apprises.",
    "Un adulte peut dicter « Le chat dort. » et laisser le temps de se relire.",
    "Choisis une dictée qui correspond aux sons et aux accords déjà travaillés."],
  ["phrasesmodele", "Construire et reprendre une phrase", "writing", "10.52 10.57 10.59 10.63 10.65 10.68", "11.71 11.74 11.76 12.00 12.02 12.07", "12.66",
    "Décide ce que tu veux dire.",
    "Cherche le groupe qui commence la phrase.",
    "Relis et vérifie que la phrase dit ce que tu voulais.",
    "« La tortue avance. » peut devenir « La tortue avance lentement. »",
    "Écris ensuite ton propre texte et utilise la grille de relecture avec un adulte."],
  ["consignesentendues", "Écouter des consignes", "oral", "13.49", "14.35", "15.04",
    "Écoute jusqu’au dernier mot.",
    "Repère les objets et les actions.",
    "Redis les étapes dans l’ordre avant de choisir.",
    "Quand on dit « prends ton cahier, puis ouvre-le », on prend d’abord le cahier.",
    "Fais exécuter la consigne avec du matériel."],
  ["textesentendus", "Comprendre un court message entendu", "oral", "05.71 13.49", "14.35", "07.74 15.04",
    "Écoute l’ensemble du message.",
    "Garde en mémoire les personnages et les actions.",
    "Vérifie que ton choix correspond à ce qui a été dit.",
    "Un message peut annoncer un changement de lieu ou de moment.",
    "Reformule l’idée principale puis explique ce que tu as retenu."],
]

export const literacyTopics=entries.map(([id,label,chapter,cp,ce1,ce2,first,next,last,example,adult])=>({
  id,label,chapter,refs:[cp,ce1,ce2],classes:grades,first,next,last,example,adult,
}))
const topicsById=new Map(literacyTopics.map(t=>[t.id,t]))
export const literacyTopic=id=>topicsById.get(id)

export function literacyNote(id,grade) {
  const topic=literacyTopic(id)
  if (!topic?.classes.includes(grade)) return
  const refs=topic.refs[grades.indexOf(grade)].split(' ')
  return {pages:[...new Set(refs.map(ref=>Number(ref.slice(0,2))))],literacyIds:refs.map(ref=>'F2-'+ref),
    position:'Acquisition',objective:topic.label+' à partir de situations adaptées à la classe.',
    progression:topic.first+' '+topic.next+' '+topic.adult}
}

const listeningIds=new Set(['audio','dicteescycle','consignesentendues','textesentendus'])
export const requiresListening=id=>listeningIds.has(id)
export const literacyOrdering=id=>id==='ordrerecit'||id==='phrasesmodele'
