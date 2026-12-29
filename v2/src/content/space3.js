import { spaceTopic4,spaceNote4 } from './space4.js'

// Suffixes des lignes M3 de 13A, dans l’ordre CM1, CM2, 6e.
// L’astérisque indique une composante travaillée par la banque.
export const spaceClasses = ['CM1','CM2','6e']
const groups = [
  ['unitescycle3','Longueurs, masses et contenances','measure',[
    'Changer d’unité conserve la grandeur. Choisis des unités de même nature.',
    'Quelle est la longueur en centimètres de 2,5 m de ruban ?',
    ['1 m = 100 cm','2,5 m = 250 cm'],
    'Repère la grandeur et l’unité demandée.','Écris la relation entre les deux unités.',
    'Vérifie si l’unité de réponse est plus petite ou plus grande.',
  ],{
    convert:['17.18 17.19 17.29 17.30 17.37 17.38','18.15','19.17 19.19 19.23'],
    compareUnits:['17.21 17.32 17.40','18.15','19.23'],
    benchmarks:['17.20 17.22 17.23* 17.31 17.33 17.34* 17.39','',''],
    measureSegment:['17.25*','','19.25*'],
  }],
  ['contourscycle3','Périmètres et contours','measure',[
    'Le périmètre est la longueur du contour. Suis-le une fois, sans compter les traits intérieurs.',
    'Quel est le périmètre d’un rectangle dont les côtés mesurent 4 cm et 3 cm ?',
    ['4 cm + 3 cm + 4 cm + 3 cm = 14 cm'],
    'Repère les côtés qui forment le tour.','Ramène les longueurs à la même unité si nécessaire.',
    'Fais la somme en suivant le contour et vérifie que tu reviens au point de départ.',
  ],{
    perimeter:['17.24 17.25* 17.26','18.20','19.26 19.33 19.34'],
    diskPerimeter:['','','19.30 19.31 19.32 19.34'],
  }],
  ['airescycle3','Comparer et calculer des aires','measure',[
    'L’aire mesure la surface. Des figures de contours différents peuvent avoir la même aire.',
    'Un rectangle couvre 3 rangées de 4 carreaux de 1 cm². Quelle est son aire ?',
    ['4 + 4 + 4 = 12','Aire : 12 cm²'],
    'Repère la surface à couvrir et l’unité d’aire.','Compte les carreaux entiers ou découpe la figure en rectangles.',
    'Vérifie que tu as compté chaque partie une seule fois et utilise une unité carrée.',
  ],{
    gridArea:['17.43 17.44 17.45','18.32 18.33 18.34 18.36','19.37* 19.38 19.40 19.53 19.54'],
    areaUnits:['','18.34 18.35','19.38 19.42 19.44 19.47 19.52'],
  }],
  ['tempscycle3','Lire l’heure et calculer des durées','measure',[
    'Un instant repère une heure. Une durée mesure le temps écoulé entre deux instants.',
    'Combien de temps passe-t-il entre 9 h 48 et 10 h 07 ?',
    ['9 h 48 → 10 h : 12 min','10 h → 10 h 07 : 7 min','Durée : 19 min'],
    'Repère le départ, l’arrivée et l’unité demandée.','Passe par une heure ronde ou travaille dans la même unité.',
    'Vérifie le résultat en ajoutant la durée au départ.',
  ],{
    timeUnits:['17.12','18.25','20.10 20.11 20.13 20.19'],
    readDial:['18.02 18.03*','18.47 18.48*','20.08 20.09*'],
    elapsed:['18.04 18.06','18.25 18.49 18.51','20.17 20.18 20.19'],
  }],
  ['anglescycle3','Observer et raisonner sur les angles','geometry',[
    'Un angle dépend de l’ouverture des demi-droites, quelle que soit la longueur des traits dessinés.',
    'Dans l’angle ABC, où est le sommet ?',
    ['Demi-droites : [BA) et [BC)','Sommet : B'],
    'Commence par localiser le sommet.','Compare les ouvertures ou repère les graduations.',
    'Vérifie la notation et le sens depuis lequel tu lis l’ouverture.',
  ],{
    compareAngles:['17.48 17.49 17.50','18.39 18.40 18.41 18.44','23.01 23.23'],
    angleNames:['17.48 17.49 20.40','18.39 18.40 18.44 21.45','23.01 23.05 23.23'],
    composeAngles:['','18.42* 18.43*','23.29 23.30*'],
    protractor:['','','23.25* 23.26*'],
    triangleAngles:['','','23.36* 23.37 23.38 23.39*'],
  }],
  ['geometriecycle3','Figures, distances et constructions','geometry',[
    'Identifie une figure par ses propriétés, même tournée ou représentée à une autre taille.',
    'Quels codages permettent de reconnaître un carré ?',
    ['Quatre côtés de même longueur','Quatre angles droits'],
    'Observe les sommets, les côtés et les codages.','Relie chaque codage à une propriété.',
    'Vérifie avec les données. Sur papier, choisis l’instrument adapté au tracé.',
  ],{
    polygons:['20.38 20.40 20.44 20.46','21.43 21.45 21.49 22.00','23.01 23.03 23.05'],
    lines:['20.42 20.43','21.46 21.47','23.01 23.05'],
    disk:['20.41','21.48','23.14 23.15'],
    instruments:['20.39* 20.48* 20.50*','21.44* 22.02* 22.04* 22.05*','19.25* 23.36* 23.41*'],
    circleParts:['20.38 20.41','21.43 21.48','23.09 23.10 23.13 23.14'],
    bisectors:['','','23.10 23.18 23.19 23.20 23.40 23.41*'],
  }],
  ['symetriecycle3','Axes et figures symétriques','geometry',[
    'Deux points symétriques sont à la même distance de l’axe, sur une perpendiculaire à cet axe.',
    'Sur un quadrillage, P est à deux carreaux à gauche d’un axe vertical. Où placer son image ?',
    ['Même ligne','Deux carreaux à droite de l’axe'],
    'Repère l’axe et le point dont tu cherches l’image.','Suis une direction perpendiculaire à l’axe.',
    'Reporte la même distance de l’autre côté, puis vérifie les sommets sur le quadrillage.',
  ],{
    axes:['21.00','22.06*','23.04'],
    reflect:['21.01* 21.02*','22.06*','23.46 23.47*'],
  }],
  ['solidescycle3','Solides, assemblages et déplacements','geometry',[
    'Une face est une surface du solide. Un dessin en perspective peut cacher des faces ou des cubes.',
    'Trois piles pleines ont des hauteurs de 2, 3 et 1 cubes. Combien de cubes y a-t-il ?',
    ['2 + 3 + 1 = 6 cubes'],
    'Repère si tu observes le solide, son patron ou sa vue de dessus.','Compte les éléments visibles et ceux cachés par la perspective.',
    'Imagine le pliage ou vérifie le déplacement étape par étape.',
  ],{
    solids:['21.17 21.18 21.20 21.21 21.22','22.21 22.22','24.03'],
    nets:['21.23* 21.24 21.25*','22.24 22.25* 22.26',''],
    stacks:['21.30','22.31','20.03 20.04 20.05 24.07'],
    route:['21.28 21.29*','22.29 22.30*',''],
  }],
]

export const spaceTopics3=groups.map(([id,label,skill,guide,models])=>({
  id,label,skill,guide,models,chapter:skill==='measure'?'measures':'geometry',
  classes:spaceClasses.filter((_,i)=>Object.values(models).some(refs=>refs[i])),
}))
const byId=new Map(spaceTopics3.map(t=>[t.id,t]))
export const spaceTopic3=id=>byId.get(id) ?? spaceTopic4(id)
export function spaceModels(topic,grade) {
  const index=spaceClasses.indexOf(grade)
  return Object.entries(topic.models).flatMap(([model,refs])=>refs[index]?[[model,refs[index].split(' ')]]:[])
}
export function spaceNote3(id,grade) {
  if(spaceTopic4(id)) return spaceNote4(id,grade)
  const topic=spaceTopic3(id)
  if(!topic?.classes.includes(grade)) return undefined
  const measureIds=[...new Set(spaceModels(topic,grade).flatMap(([,refs])=>refs.map(ref=>'M3-'+ref.replace('*',''))))]
  return {
    position:'Acquisition',measureIds,pages:[...new Set(measureIds.map(ref=>Number(ref.slice(3,5))))].sort((a,b)=>a-b),
    objective:topic.guide[0],progression:'Trois paliers. Les gestes et mesures avec instruments sont à observer en atelier.',
  }
}
export function spaceLesson3(id) {
  const [rule,example,diagram,first,next,summary]=spaceTopic3(id).guide
  return {rule,example,diagram,steps:[first,next],summary,
    caution:'Lorsqu’un dessin est schématique, utilise les cotes ou les graduations. Les gestes avec instruments se travaillent en atelier.'}
}
