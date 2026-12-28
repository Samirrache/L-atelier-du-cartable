// Objectifs de l’annexe 3 repris dans la matrice 13A, par classe.
const grades=['CP','CE1','CE2']
const entries=[
  ["classemot", "Classes de mots", "grammar", "20.25", "21.12", "22.11",
    "Observe le mot dans sa phrase.",
    "Cherche son rôle autour du nom ou du verbe.",
    "Essaie de remplacer ce mot par un mot de la même classe.",
    "Dans « Le chat dort », « chat » est un nom.",
    "Trie les mots d’une phrase inédite et explique ton choix."],
  ["groupesphrase", "Sujet, verbe et compléments", "grammar", "20.19 20.51", "21.04 21.48", "22.04 22.35",
    "Cherche qui fait l’action et ce qui est dit de lui.",
    "Repère le verbe qui change quand on change de temps.",
    "Rassemble les mots qui désignent ensemble celui qui agit.",
    "Dans « La petite souris cherche du pain », le sujet est « La petite souris ».",
    "Lis des phrases simples en déplaçant un groupe de mots."],
  ["phraseordre", "Construire une phrase simple", "grammar", "20.16", "21.07", "22.07 22.14",
    "Lis les groupes avant de les déplacer.",
    "Cherche de qui ou de quoi la phrase parle.",
    "Relis en vérifiant le sens et la ponctuation.",
    "« Le chat / boit / du lait. » forme une phrase.",
    "Écris une nouvelle phrase simple à partir d’une image."],
  ["formestypes", "Types et formes de phrases", "grammar", "20.16 20.22 20.24", "21.07 21.10", "22.07 22.09 22.14",
    "Cherche si la phrase informe, interroge ou donne une consigne.",
    "Vérifie la majuscule et le signe final.",
    "Pour exprimer le contraire, cherche les deux mots de la négation.",
    "« Ferme la porte ! » donne un ordre au lieu de poser une question.",
    "Lis les phrases à voix haute avec des intonations différentes."],
  ["accordsnom", "Accords dans le groupe nominal", "grammar", "20.19 20.45 20.46 20.48", "21.43", "22.33",
    "Repère le nom du groupe.",
    "Lis le déterminant pour trouver le genre et le nombre.",
    "Vérifie les marques du nom et de l’adjectif.",
    "« une petite fleur » devient « des petites fleurs ».",
    "Essaie une transformation à l’oral, puis écris-la sans modèle."],
  ["accordsverbe", "Transformations et accords du verbe", "grammar", "20.19 20.51 20.54", "21.48", "22.35",
    "Cherche le sujet et le verbe.",
    "Observe si le sujet désigne une ou plusieurs personnes.",
    "Remplace le sujet par un pronom pour vérifier la terminaison.",
    "« Le chat miaule. » devient « Les chats miaulent. »",
    "Écris la transformation, puis entoure le sujet et souligne le verbe."],
  ["tempsverbes", "Conjuguer les verbes au programme", "grammar", "20.54 20.56", "21.54", "22.37",
    "Relis le pronom et le temps demandés.",
    "Compare avec un autre pronom au même temps.",
    "Au passé composé, repère les deux mots du verbe.",
    "Avec « tu », on écrit « tu es » au présent.",
    "Fais une courte dictée et repère les verbes dans un écrit personnel."],
  ["formesverbes", "Infinitif, radical et terminaison", "grammar", "", "21.52", "22.41",
    "Relis le verbe dans la phrase.",
    "Essaie de dire ce que le personnage va faire.",
    "Compare plusieurs formes du même verbe pour repérer ce qui change.",
    "Dans « ils chantent », on retrouve « chanter ».",
    "Observe les changements du radical dans un autre verbe."],
  ["motsecrits", "Accents, lettres et mots à mémoriser", "grammar", "17.07 17.11 17.12 17.16", "18.22 18.25 18.26 18.30", "19.35 19.37 19.38",
    "Relis le contexte qui donne le sens du mot.",
    "Repère les lettres autour du son.",
    "Cherche un mot de la même famille pour vérifier une lettre muette.",
    "« chaton » aide à retrouver le t final de « chat ».",
    "Mémorise le mot, cache-le, puis écris-le sous la dictée d’un adulte."],
  ["reseauxmots", "Catégories, synonymes et antonymes", "reading", "16.46 16.49 16.51", "17.65 18.06", "18.83 18.85",
    "Repère ce que les mots ont en commun.",
    "Vérifie si la consigne demande un mot de même sens ou un contraire.",
    "Teste le mot dans une petite phrase.",
    "« calme » et « tranquille » sont proches dans « un endroit calme ».",
    "Crée un classement et explique pourquoi tu as réuni ces mots."],
  ["formationmots", "Familles, préfixes et suffixes", "reading", "16.46", "17.45 17.70", "18.56 19.02 19.38",
    "Repère la partie commune des mots.",
    "Vérifie aussi que les mots ont des sens liés.",
    "Au CE, cherche le morceau ajouté au début ou à la fin.",
    "« jardinier » appartient à la famille de « jardin ».",
    "Cherche un autre mot de la famille et explique le lien de sens."],
  ["motscontexte", "Sens des mots et expressions", "reading", "16.22 16.23 16.68 16.70", "17.41 17.43 17.69 18.03 18.06", "18.50 18.52 18.54 18.83 19.11 19.14",
    "Lis toute la phrase.",
    "Cherche le détail qui précise le sens.",
    "Remplace le mot par une courte expression de même sens.",
    "Dans « le pied de la table », le pied est un support de la table.",
    "Réemploie le mot dans un autre contexte et explique son sens."],
  ["registre", "Choisir le niveau de langue", "reading", "16.73", "17.67 18.06", "18.87 19.15",
    "Identifie la personne à qui on parle.",
    "Cherche la formulation qui convient à la situation.",
    "Vérifie que le sens reste le même si tu changes la façon de le dire.",
    "« Merci beaucoup » convient bien dans un message de remerciement.",
    "Compare une demande à un ami et à une personne que tu connais peu."],
  ["dictionnaire", "Ordre alphabétique et dictionnaire", "reading", "16.26", "17.47", "18.58",
    "Regarde la première lettre du mot.",
    "Si plusieurs mots commencent pareil, compare la lettre suivante.",
    "Au CE, trouve le sens qui convient à la phrase.",
    "Dans l’ordre alphabétique, « lac » précède « lune ».",
    "Vérifie un mot de la séance dans un dictionnaire adapté."],
]

export const frenchTopics=entries.map(([id,label,chapter,cp,ce1,ce2,first,next,last,example,adult])=>{
  const refs=[cp,ce1,ce2]
  return {id,label,chapter,refs,classes:grades.filter((_,i)=>refs[i]),first,next,last,example,adult}
})
const topicsById=new Map(frenchTopics.map(topic=>[topic.id,topic]))
export const frenchTopic=id=>topicsById.get(id)
export const frenchStudy=id=>Boolean(frenchTopic(id))
export const frenchArrangement=id=>id==='phraseordre'
export const frenchMatching=id=>id==='reseauxmots'
export function frenchNote(id,grade) {
  const topic=frenchTopic(id)
  if (!topic?.classes.includes(grade)) return
  const refs=topic.refs[grades.indexOf(grade)].split(' ')
  return {
    pages:[...new Set(refs.map(ref=>Number(ref.slice(0,2))))],
    frenchIds:refs.map(ref=>'F2-'+ref),position:'Acquisition',
    objective:topic.label+' dans des situations de langue simples.',
    progression:topic.first+' '+topic.next+' '+topic.adult,
  }
}
