import { modelsSpace4,spaceTopic4 } from '../content/space4.js'

const fr=new Intl.NumberFormat('fr-FR',{useGrouping:false,maximumFractionDigits:8})
const yes=value=>value?'oui':'non'
const pair=(a,b)=>a+' ; '+b
const dotted=(a,b)=>'('+pair(a,b)+')'
function row(prompt,answer,explanation,input,options={}) {
  const {figure,format='number',unit,type=figure?'visual':'free'}=options
  return {prompt,answer:String(answer),explanation,type,...(figure && {key:[prompt,figure]}),
    data:{input,format,...(figure && {figure}),...(unit && {unit})}}
}
const yesNo={format:'text'}
const triple=(i,level)=>{
  const [a,b,c]=[[3,4,5],[5,12,13],[8,15,17]][level]
  const factor=1+i%9
  return [a*factor,b*factor,c*factor]
}
const coord=i=>[(i%7)-3,(Math.floor(i/7)%7)-3]

const models={
  axis(i,level){
    const step=[1,2,5][level],start=i-2
    const index=i%3+1
    const a=fr.format(start/10),b=fr.format((start+4*step)/10)
    const answer=fr.format((start+index*step)/10)
    const letters='ABCDE'
    const read=i%2===0
    return row(read?`Lis l’abscisse de ${letters[index]} sur la demi-droite graduée.`:
      `Quel point placerait-on à l’abscisse ${answer} ? Réponds avec la lettre de la graduation.`,
      read?answer:letters[index],`Entre A et E, il y a quatre intervalles. Chaque pas vaut ${fr.format(step/10)}. Depuis A, avance de ${index} pas.`,
      [start,step,index,read],{figure:['graduations',a,b,read?index:null],format:read?'number':'text'})
  },
  grid(i){
    const [x,y]=coord(i)
    return row('Lis les coordonnées du point P. Écris l’abscisse puis l’ordonnée, séparées par un point-virgule.',
      pair(x,y),`Sur le repère, lis d’abord la position horizontale, puis la position verticale : P${dotted(x,y)}.`,
      [x,y],{figure:['m4-grid',x,y],format:'list'})
  },
  altitude(i,level){
    const z=4+i, rise=2+i%4+level
    return row(`Dans un repère de l’espace, l’altitude de P est ${z} m. P monte verticalement de ${rise} m. Quelle est sa nouvelle altitude en mètres ?`,
      z+rise,`Seule l’altitude change : ${z} + ${rise} = ${z+rise} m.`,[z,rise],{unit:'m'})
  },
  globe(i,level){
    const latitude=7+i,longitude=11+2*i
    const north=i%3!==0,east=(i+level)%2===0
    const lat=north?'nord':'sud',lon=east?'est':'ouest'
    const askLatitude=i%2===0
    return row(`Un point a pour coordonnées ${latitude}° ${lat} et ${longitude}° ${lon}. Quelle est sa ${askLatitude?'latitude':'longitude'} en degrés ? Donne uniquement sa valeur.`,
      askLatitude?latitude:longitude,`La latitude se compte au nord ou au sud de l’équateur. La longitude se compte à l’est ou à l’ouest du méridien de Greenwich.`,
      [latitude,longitude,askLatitude],{unit:'°'})
  },
  axial(i,level){
    const [x,y]=coord(i)
    const u=x===y?x+1:x
    const v=y===0?2:y
    const a=u===0?1:u
    const [axis,p,q]=[['vertical',-a,v],['horizontal',a,-v],['de la diagonale y = x',v,a]][level]
    const axisText=level===2?'à la diagonale y = x':'à l’axe '+axis
    return row(`Donne les coordonnées de l’image de P par symétrie par rapport ${axisText}. Sépare les deux nombres par un point-virgule.`,
      pair(p,q),`Le segment entre P et son image est perpendiculaire à l’axe et son milieu est sur l’axe. L’image est ${dotted(p,q)}.`,
      [a,v,level],{format:'list',figure:['m4-grid',a,v,['vertical','horizontal','diagonal'][level]]})
  },
  central(i){
    const [x,y]=coord(i)
    const a=x===0&&y===0?1:x
    return row('Par un demi-tour de centre O, où va P ? Écris les deux coordonnées de son image, séparées par un point-virgule.',
      pair(-a,-y),`O est le milieu du segment qui joint P à son image. Les deux coordonnées deviennent opposées.`,
      [a,y],{format:'list',figure:['m4-grid',a,y]})
  },
  translate(i,level){
    const [x,y]=coord(i),u=1+level,v=i%2?-1:2
    return row(`Une translation fait passer de O au point T${dotted(u,v)}. Elle part maintenant de P${dotted(x,y)}. Donne les coordonnées de l’image, séparées par un point-virgule.`,
      pair(x+u,y+v),`Applique le même déplacement à P : ajoute ${u} à l’abscisse et ${v} à l’ordonnée.`,
      [x,y,u,v],{format:'list',figure:['m4-grid',x,y]})
  },
  turn(i,level){
    const [a,b]=coord(i)
    const x=a===0&&b===0?1:a,y=b
    const clockwise=level===1 || level===2&&i%2===0
    return row(`On tourne P de 90° autour de O dans le sens ${clockwise?'des aiguilles d’une montre':'inverse des aiguilles d’une montre'}. Donne les coordonnées de son image en les séparant par un point-virgule.`,
      clockwise?pair(y,-x):pair(-y,x),`Fais tourner le rayon OP d’un quart de tour dans le sens indiqué. La distance à O est conservée.`,
      [x,y,clockwise],{format:'list',figure:['m4-grid',x,y]})
  },
  dilate(i,level){
    const [a,b]=coord(i),x=a===0&&b===0?1:a,y=b,k=[2,-2,-1][level]
    return row(`Par l’homothétie de centre O et de rapport ${k}, donne les coordonnées de l’image de P, séparées par un point-virgule.`,
      pair(k*x,k*y),`Multiplie chaque coordonnée de P par ${k}.${k<0?' L’image est sur la demi-droite opposée.':''}`,
      [x,y,k],{format:'list',figure:['m4-grid',x,y]})
  },
  scaleShape(i,level){
    const k=2+i%4, initial=k*(3+i)
    const power=level+1
    const [name,unit]=[['longueur','cm'],['aire','cm²'],['volume','cm³']][level]
    const reduce=i%2===0
    const after=initial*k**power
    const before=reduce?(3+i)*k**power:initial
    return row(`On ${reduce?'réduit':'agrandit'} une figure en ${reduce?'divisant':'multipliant'} toutes ses longueurs par ${k}. Sa grandeur mesurée est une ${name} de ${before} ${unit}. Donne la nouvelle valeur en ${unit}.`,
      reduce?before/k**power:after,`${name[0].toUpperCase()+name.slice(1)} : ${reduce?'divise':'multiplie'} par ${k**power} car la dimension est ${power}.`,
      [before,k,power,reduce],{unit})
  },
  stack(i,level){
    const heights=Array.from({length:2+level},(_,j)=>1+((i>>(j*2))%4))
    const top=level===1&&i%2===0
    return row(top?'Les piles occupent une seule rangée. Combien de carrés de dessus vois-tu en regardant verticalement ?':
      'Chaque pile représentée est pleine. Combien de cubes contient cet assemblage ?',
      top?heights.length:heights.reduce((s,n)=>s+n,0),top?'Vue de dessus, une pile donne un seul carré, quelle que soit sa hauteur.':
        'Additionne les hauteurs des piles : '+heights.join(' + ')+'.',[heights,top],{figure:['stacks',heights]})
  },
  solid(i,level,grade){
    const options=grade==='5e'?[[0,'cube'],[1,'pavé droit'],[3,'cylindre'],[6,'prisme droit']]:
      grade==='4e'?[[0,'cube'],[1,'pavé droit'],[5,'pyramide'],[4,'cône']]:
        [[2,'boule'],[3,'cylindre'],[5,'pyramide'],[6,'prisme droit']]
    const [kind,name]=options[i%options.length]
    const other=options[(i+1+level)%options.length][1]
    const choices=Math.floor(i/4)%2===0?[name,other]:[other,name]
    return row(`Identifie le solide dans cette liste : A. ${choices[0]}, B. ${choices[1]}. Donne la lettre.`,
      'AB'[choices.indexOf(name)],`Observe la forme et le nombre de ses bases. On reconnaît ce solide : ${name}.`,
      [kind,choices],{figure:kind===6?['m3-prism']:['solid',kind],format:'text'})
  },
  net(i,level){
    const n=i%3
    return row(['Cette disposition de carrés peut-elle fermer un cube ?',
      'Peut-on plier le long des arêtes dessinées pour obtenir un cube ?',
      'Sans découper de face, ce dessin donne-t-il un patron de cube ?'][level]+' Réponds oui ou non.',
      yes(n<2),n<2?'Les six carrés occupent des faces distinctes après pliage.':'Deux faces se superposent au pliage : le cube ne peut pas se fermer.',
      [n],{figure:['m3-net',n],format:'text'})
  },
  volume(i,level,grade){
    const w=2+i,h=4+level,d=3+i%5
    if(grade==='5e' && level<2){
      if(level===0 && i%3===0) return row(`Un cube a pour arête ${w} cm. Calcule son volume en cm³.`,
        w**3,'Multiplie trois longueurs égales à l’arête du cube.',[w,w,w,'prism'],{unit:'cm³',figure:['solid',0]})
      const prism=i%2===1
      return row(prism?`Un prisme droit a une base de ${w*h} cm² et une hauteur de ${d} cm. Calcule son volume en cm³.`:
        `Calcule le volume en cm³ d’un pavé droit de dimensions ${w} cm, ${h} cm et ${d} cm.`,
        w*h*d,`Multiplie l’aire de base ${w*h} cm² par la hauteur ${d} cm.`,[w,h,d,'prism'],{unit:'cm³'})
    }
    const kind=grade==='5e'?'cylindre':grade==='4e'?(i%2===0?'pyramide':'cône'):(i%2===0?'boule':'cylindre')
    const r=2+i
    if(kind==='pyramide'){
      return row(`L’aire de base d’une pyramide est ${w*h} cm² et sa hauteur est ${3*d} cm. Donne son volume en cm³.`,
        w*h*d,'Pour une pyramide, divise par 3 le produit de l’aire de base par la hauteur.',
        [w*h,3*d,'pyramide'],{unit:'cm³'})
    }
    const height=kind==='cône'?3*h:h
    const radius=kind==='boule'?3*r:r
    const text=kind==='boule'?`Une boule a un rayon de ${radius} cm.`:
      `Un ${kind} a un rayon de base de ${radius} cm et une hauteur de ${height} cm.`
    const coefficient=kind==='boule'?4*radius**3/3:radius**2*height/(kind==='cône'?3:1)
    const formula=kind==='cône'?'pi × rayon² × hauteur ÷ 3':kind==='boule'?'4 × pi × rayon³ ÷ 3':'pi × rayon² × hauteur'
    return row(text+' Son volume exact en cm³ est de la forme k × pi. Donne seulement k.',coefficient,
      `Le volume est donné par ${formula}. En remplaçant les mesures, on obtient ${coefficient} × pi cm³.`,
      [radius,height,kind],{figure:['solid',{cylindre:3,cône:4,boule:2}[kind]]})
  },
  convert(i,level,grade){
    const n=2+i
    if(grade==='5e'){
      const toLiters=level===0||level===2&&i%2===0
      return row(toLiters?`Convertis ${n} dm³ en litres.`:`Convertis ${n} L en centimètres cubes.`,
        toLiters?n:n*1000,toLiters?'Un décimètre cube vaut un litre.':'Un litre vaut un décimètre cube, soit 1 000 cm³.',
        [n,toLiters?'l':'cm3'],{unit:toLiters?'L':'cm³'})
    }
    const toKmh=level===0||level===2&&i%2===0
    return row(toKmh?`Convertis ${5*n} m/s en kilomètres par heure.`:`Convertis ${18*n} km/h en mètres par seconde.`,
      toKmh?18*n:5*n,'1 m/s = 3,6 km/h. Multiplie par 3,6 pour obtenir des km/h, ou divise pour obtenir des m/s.',
      [n,toKmh?'kmh':'ms'],{unit:toKmh?'km/h':'m/s'})
  },
  opening(i,level){
    const a=[0,90,180,360,25+i%40,110+i%30][i%6]
    const name=a===0?'nul':a===90?'droit':a===180?'plat':a===360?'plein':a<90?'aigu':'obtus'
    if(level>0 && i%4===0){
      const acute=level===1?30:45
      return row(`Une équerre a un angle de ${acute}° et un angle droit. Quel est son troisième angle en degrés ?`,
        90-acute,'La somme des angles du triangle vaut 180°. Soustrais l’angle droit et l’angle donné.',
        [acute,'equerre'],{unit:'°'})
    }
    return row(`Un angle mesure ${a}°. Est-il nul, aigu, droit, obtus, plat ou plein ? Réponds par un mot.`,
      name,`La mesure ${a}° correspond à un angle ${name}.`,[a,'angle'],yesNo)
  },
  triangles(i,level){
    const name=['triangle rectangle','triangle isocèle','triangle équilatéral'][i%3]
    const others=['triangle rectangle','triangle isocèle','triangle équilatéral'].filter(n=>n!==name)
    const choices=[...others]
    choices.splice((Math.floor(i/3)+level)%3,0,name)
    return row(`Quel est le nom le plus précis du triangle ? A. ${choices[0]}, B. ${choices[1]}, C. ${choices[2]}. Réponds par la lettre.`,
      'ABC'[choices.indexOf(name)],`Dans la liste proposée, la figure est un ${name}.`,
      [name,choices],{figure:['m4-classify',name,[0,35,115][level]],format:'text'})
  },
  bisector(i,level){
    if(i%2===0){
      const a=28+2*i
      return row(`Une demi-droite issue du sommet d’un angle de ${a}° partage cet angle en deux angles égaux. Donne la mesure d’un des angles obtenus, en degrés.`,
        a/2,'La demi-droite est une bissectrice. On divise la mesure de l’angle par deux.',[a,'angle'],{unit:'°'})
    }
    const n=2+i, same=level===0||i%3===0,m=n+(same?0:1)
    return row(`P est à ${n} cm de A et à ${m} cm de B. Peut-il être sur la médiatrice de [AB] ? Réponds oui ou non.`,
      yes(same),'La médiatrice est l’ensemble des points à égale distance de A et de B.',[n,m,'distance'],yesNo)
  },
  median(i,level){
    if(level===0){
      const a=4+i
      return row(`Dans un triangle, une médiane part de A jusqu’au milieu M de [BC]. BC = ${2*a} cm. Calcule BM en cm.`,
        a,'M partage le côté opposé en deux segments de même longueur.',[2*a,'midpoint'],{unit:'cm'})
    }
    const area=8+2*i
    return row(`Une médiane partage un triangle d’aire ${area} cm² en deux triangles. Quelle est l’aire de chacun en cm² ?`,
      area/2,'Ces deux triangles ont des bases égales et la même hauteur relative à ces bases.',[area,'area'],{unit:'cm²'})
  },
  quadrilateral(i,level){
    const name=['rectangle','losange','carré'][i%3]
    const choices=['rectangle','losange','carré']
    const properties=['ses diagonales sont égales mais non perpendiculaires',
      'ses diagonales sont perpendiculaires mais non égales','ses diagonales sont égales et perpendiculaires'][i%3]
    const prompt=level<2
      ? `Les diagonales d’un parallélogramme se coupent en leur milieu et ${properties}.`
      : `Les diagonales d’un quadrilatère se coupent en leur milieu. Elles mesurent ${6+i} cm et ${i%3===1?4+i:6+i} cm, et ${i%3===0?'ne sont pas':'sont'} perpendiculaires.`
    return row(prompt+` Donne son nom le plus précis : ${choices.join(', ')}.`,
      name,'Lorsque les diagonales du parallélogramme sont égales, il est rectangle. Si elles sont perpendiculaires, il est losange. Les deux critères donnent le carré.',
      [i%3],{format:'text',figure:level===0?['m3-polygon',name,0]:undefined})
  },
  area(i,level){
    const b=2+i,h=2+i%5
    if(level===2){
      return row(`Un disque a un rayon de ${b} cm. Son aire exacte en cm² vaut k × pi. Donne seulement k.`,
        b*b,'L’aire d’un disque vaut pi multiplié par le carré du rayon.',[b,0,'disk'],{figure:['shape',2,0,true]})
    }
    const triangle=level===0
    return row(`Calcule l’aire en cm² d’un ${triangle?'triangle':'parallélogramme'} de base ${b} cm et de hauteur correspondante ${h} cm.`,
      b*h/(triangle?2:1),`Multiplie la base par la hauteur correspondante${triangle?', puis divise par deux':''}.`,
      [b,h,triangle?'triangle':'parallelogram'],{unit:'cm²'})
  },
  rightTest(i,level){
    const [a,b,c]=triple(i,level)
    const longest=c+(i%2)
    return row(`Les côtés d’un triangle mesurent ${a} cm, ${b} cm et ${longest} cm. Est-il rectangle ? Réponds oui ou non.`,
      yes(longest===c),`Compare ${a}² + ${b}² = ${a*a+b*b} à ${longest}² = ${longest**2}. L’égalité caractérise le triangle rectangle.`,
      [a,b,longest],yesNo)
  },
  rightSide(i,level){
    const [a,b,c]=triple(i,level)
    return row(`ABC est rectangle en A. AB = ${a} cm et BC = ${c} cm. Calcule AC en cm.`,
      b,`BC est l’hypoténuse. AC² = ${c}² − ${a}² = ${b*b}. AC est la racine positive, soit ${b} cm.`,
      [a,c],{unit:'cm',figure:['m4-right',a,null,c]})
  },
  intercept(i,level,grade){
    const k=2+i%4,u=3+i,v=2+i%7
    const bow=grade==='3e'&&level>0
    const arrangement=bow?'A est au croisement des droites. B et D sont de part et d’autre de A, comme C et E.':
      'D est entre A et B. E est entre A et C.'
    return row(`A, B, D sont alignés et A, C, E aussi. ${arrangement} (DE) est parallèle à (BC). AB = ${k*u} cm, AD = ${u} cm et AC = ${k*v} cm. Calcule AE en cm.`,
      v,`Les longueurs correspondantes vérifient AD/AB = AE/AC. Le rapport est 1/${k}.`,
      [u,v,k,bow],{unit:'cm',figure:['m4-thales',bow,[k*u,u,k*v],true]})
  },
  parallelTest(i,level,grade){
    const k=2+i%3,u=2+level+i%5,v=3+i
    const w=k*v+i%2,bow=grade==='3e'&&level===2
    const arrangement=bow?'A est entre B et D et aussi entre C et E.':'D est entre A et B et E entre A et C.'
    return row(`A, B, D sont alignés et A, C, E aussi. ${arrangement} AB = ${k*u} cm, AD = ${u} cm, AC = ${w} cm et AE = ${v} cm. (BC) et (DE) sont-elles parallèles ? Réponds oui ou non.`,
      yes(w===k*v),`Les points sont disposés dans l’ordre requis. Compare AD/AB = ${u}/${k*u} et AE/AC = ${v}/${w}. L’égalité des rapports permet d’appliquer la réciproque.`,
      [k*u,u,w,v,bow],yesNo)
  },
  ratio(i,level,grade){
    const [a,b,c]=triple(i,level)
    const fn=grade==='4e'?'cosinus':['cosinus','sinus','tangente'][i%3]
    const [num,den]=fn==='cosinus'?[a,c]:fn==='sinus'?[b,c]:[b,a]
    return row(`ABC est rectangle en A. AB = ${a} cm, AC = ${b} cm et BC = ${c} cm. Donne le ${fn} de l’angle ABC sous forme exacte.`,
      num+'/'+den,`Relativement à l’angle en B, AB est adjacent, AC est opposé et BC est l’hypoténuse. Le rapport demandé vaut ${num}/${den}.`,
      [a,b,c,fn],{format:'ratio',figure:['m4-right',a,b,c]})
  },
  trigLength(i,level,grade){
    const [a,b,c]=triple(i,level)
    const fn=grade==='4e'?'cosinus':['cosinus','sinus','tangente'][(i+1)%3]
    const [known,target,side,other]=fn==='cosinus'?[c,a,'AB','BC']:fn==='sinus'?[c,b,'AC','BC']:[a,b,'AC','AB']
    const notation={cosinus:'cos',sinus:'sin',tangente:'tan'}[fn]
    return row(`ABC est rectangle en A. ${notation}(ABC) = ${target}/${known} et ${other} = ${known} cm. Calcule ${side} en cm.`,
      target,`Isole ${side} dans le rapport : ${side} = ${known} × (${target}/${known}) = ${target} cm.`,
      [known,target,fn],{unit:'cm'})
  },
  trigAngle(i,level,grade){
    const [a,b,c]=triple(i,level)
    const fn=grade==='4e'?'cosinus':['cosinus','sinus','tangente'][i%3]
    const angle=Math.round(Math.atan2(b,a)*180/Math.PI)
    const which=fn==='cosinus'?['AB','BC']:fn==='sinus'?['AC','BC']:['AC','AB']
    const length={AB:a,AC:b,BC:c}
    return row(`ABC est rectangle en A. ${which[0]} = ${length[which[0]]} cm et ${which[1]} = ${length[which[1]]} cm. Utilise le ${fn} et une calculatrice pour déterminer l’angle ABC au degré près.`,
      angle,`Le ${fn} de l’angle en B vaut ${length[which[0]]}/${length[which[1]]}. Utilise la fonction inverse en mode degrés, puis arrondis.`,
      [a,b,c,fn],{unit:'°'})
  },
  similar(i,level){
    const [a,b,c]=triple(i,level),k=2+i%3,d=k*c+i%2
    return row(`Un triangle a des côtés de ${a}, ${b} et ${c} cm. Un autre a des côtés de ${k*a}, ${k*b} et ${d} cm. Sont-ils semblables ? Réponds oui ou non.`,
      yes(d===k*c),'Les côtés ordonnés doivent être proportionnels. Ici, compare les trois rapports des longueurs correspondantes.',
      [a,b,c,k*a,k*b,d],yesNo)
  },
  construction(i,level){
    const a=3+i,b=4+i%6,c=a+b+(i%3-1)
    return row(`Peut-on construire un triangle non aplati de côtés ${a} cm, ${b} cm et ${c} cm ? Réponds oui ou non.`,
      yes(c<a+b),`Le plus grand côté doit être strictement inférieur à la somme des deux autres. Compare ${c} et ${a+b}.`,
      [a,b,c],yesNo)
  },
}

export function questionsSpace4(id,grade,level) {
  const topic=spaceTopic4(id),seen=new Set(),result=[]
  for(let tier=0;tier<=level;tier++) for(const [model] of modelsSpace4(topic,grade)) {
    for(let i=0;i<12;i++){
      const index=['stack','net','solid'].includes(model)?i:i+tier*12
      const question=models[model](index,tier,grade)
      const key=JSON.stringify(question.key??question.prompt)
      if(seen.has(key)) continue
      seen.add(key)
      if(tier===level) result.push({...question,data:{...question.data,model}})
    }
  }
  return result
}
