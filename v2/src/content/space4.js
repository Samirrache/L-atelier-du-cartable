export const spaceGrades4 = ['5e', '4e', '3e']

// Ancrages M4 en 5e et O en 4e et 3e. Une étoile signale une composante.
const groups = [
  ['reperagecycle4','Repérer des points et des positions','geometry',[
    'Choisis l’origine et les axes avant de lire une position.',
    'Pour placer P(3 ; −2), pars de O, avance de trois unités à droite, puis de deux unités vers le bas.',
    ['Abscisse : direction horizontale','Ordonnée : direction verticale'],
    'Repère l’origine et le sens des graduations.',
    'Lis les directions dans l’ordre indiqué dans la consigne.',
    'Vérifie les signes ou le nom des directions.',
  ],{
    axis:['12.17* 12.18 12.20*','',''],
    grid:['12.23*','135.19* 135.22*',''],
    altitude:['','135.19* 135.22*',''],
    globe:['','','135.20* 135.22*'],
  }],
  ['transformationscycle4','Construire une image par transformation','geometry',[
    'Une transformation associe une nouvelle position à chaque point.',
    'Si O est le centre d’un demi-tour, l’image de P est de l’autre côté de O, à la même distance.',
    ['P, O et son image sont alignés.','O est le milieu du segment qui joint les deux points.'],
    'Repère le centre, l’axe ou le déplacement demandé.',
    'Transforme le point ou la longueur donnée en suivant la règle.',
    'Vérifie quelles distances sont conservées et dans quel sens l’image se trouve.',
  ],{
    axial:['12.45* 12.47*','',''],
    central:['12.49 12.50*','',''],
    translate:['','134.14* 134.30* 134.36* 135.48* 136.02*',''],
    turn:['','','134.14* 134.30* 134.36* 135.48* 136.02*'],
    dilate:['','','134.14* 134.33* 134.36* 134.37* 135.48* 136.02*'],
    scaleShape:['','134.30* 134.33* 134.37*','134.30* 134.33* 134.37*'],
  }],
  ['volumescycle4','Solides, volumes et conversions','measure',[
    'Un volume mesure l’espace occupé. Vérifie que toutes les longueurs sont dans la même unité.',
    'Un pavé de 5 cm sur 4 cm sur 3 cm a pour volume 60 cm³.',
    ['Aire de la base : 5 × 4 = 20 cm²','Volume : 20 × 3 = 60 cm³'],
    'Identifie le solide ou la grandeur à mesurer.',
    'Repère l’aire de base et la hauteur quand elles sont utiles.',
    'Vérifie les dimensions et l’unité du résultat.',
  ],{
    stack:['12.28* 12.29','',''],
    solid:['12.30 12.33* 12.35*','135.24* 135.25*','135.24* 135.25*'],
    net:['12.31 12.35*','',''],
    volume:['12.37 12.39*','134.13* 134.21* 134.24* 134.26* 134.39*','134.13* 134.21* 134.24* 134.26* 134.39*'],
    convert:['12.38 13.48*','134.18* 134.24* 134.26* 134.27* 134.39*','134.18* 134.24* 134.26* 134.27* 134.39*'],
  }],
  ['figurescycle4','Angles, triangles et parallélogrammes','geometry',[
    'Les codages indiquent des propriétés. Appuie ton raisonnement sur les données du problème.',
    'Deux angles d’un triangle mesurent 40° et 60°. Le troisième mesure 80°.',
    ['40° + 60° + 80° = 180°'],
    'Repère les sommets, côtés et indications utiles.',
    'Choisis une propriété et vérifie que ses hypothèses sont réunies.',
    'Pour une aire, distingue une hauteur d’un côté oblique. Pour une preuve, explique le lien entre les données et le résultat.',
  ],{
    opening:['13.05* 13.07* 13.09*','',''],
    triangles:['13.16 13.28*','',''],
    bisector:['13.08* 13.18* 13.22*','',''],
    median:['13.26* 13.27*','',''],
    quadrilateral:['13.37* 13.39* 13.41* 13.43* 13.44* 13.45* 13.46*','',''],
    area:['12.39* 13.23 13.47* 13.48*','',''],
  }],
  ['theoremescycle4','Pythagore, Thalès et trigonométrie','geometry',[
    'Avant un calcul, repère la configuration et vérifie les hypothèses du théorème.',
    'Dans un triangle rectangle, les côtés de l’angle droit mesurent 3 cm et 4 cm. L’hypoténuse mesure 5 cm.',
    ['3² + 4² = 25','5² = 25'],
    'Repère les côtés correspondants ou le côté opposé à l’angle droit.',
    'Pour Thalès, vérifie les alignements. Pour la trigonométrie, identifie les côtés par rapport à l’angle indiqué.',
    'Écris le rapport ou l’égalité de carrés et vérifie que le résultat est compatible avec la figure.',
  ],{
    rightTest:['','135.42 136.04* 136.08*','135.42 136.04* 136.08*'],
    rightSide:['','135.42* 136.02*','135.42* 136.02*'],
    intercept:['','135.40* 136.02* 136.08*','135.40* 136.02* 136.08*'],
    parallelTest:['','135.40* 136.04*','135.40 136.04*'],
    ratio:['','135.43* 136.08*','135.43* 136.08*'],
    trigLength:['','135.43* 136.02*','135.43* 136.02*'],
    trigAngle:['','135.43*','135.43'],
    similar:['','','135.38* 134.37*'],
    construction:['','135.36* 135.37* 135.46*','135.36* 135.37* 135.46*'],
  }],
]
export const spaceTopics4=groups.map(([id,label,skill,guide,models])=>({
  id,label,skill,guide,models,chapter:skill==='measure'?'measures':'geometry',
  classes:spaceGrades4.filter((_,i)=>Object.values(models).some(refs=>refs[i])),
}))
const index=new Map(spaceTopics4.map(topic=>[topic.id,topic]))
export const spaceTopic4=id=>index.get(id)
export function modelsSpace4(topic,grade) {
  const pos=spaceGrades4.indexOf(grade)
  return Object.entries(topic.models).filter(([,refs])=>refs[pos]).map(([model,refs])=>[model,refs[pos].split(' ')])
}
export function spaceNote4(id,grade) {
  const topic=spaceTopic4(id)
  if(!topic?.classes.includes(grade)) return undefined
  const prefix=grade==='5e'?'M4-':'O-'
  const measureIds4=[...new Set(modelsSpace4(topic,grade).flatMap(([,refs])=>refs.map(ref=>prefix+ref.replace('*',''))))]
  return {position:'Acquisition',measureIds4,
    pages:[...new Set(measureIds4.map(ref=>Number(ref.split('-')[1].split('.')[0])))].sort((a,b)=>a-b),
    objective:topic.guide[0],
    progression:grade==='5e'?'BO 2026. Situations graduées et constructions sur papier avec un adulte.':
      'BO 2020 et attendus Éduscol par classe. Justifications et constructions à vérifier avec un adulte.',
  }
}
