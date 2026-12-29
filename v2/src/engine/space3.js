import { spaceTopic4 } from '../content/space4.js'
import { questionsSpace4 } from './space4.js'
import { spaceModels,spaceTopic3 } from '../content/space3.js'
import { polygons3 } from './space-drawing.js'

const metrics={
  length:['km','hm','dam','m','dm','cm','mm'],
  mass:['t','kg','hg','dag','g','dg','cg','mg'],
  capacity:['hL','daL','L','dL','cL','mL'],
}
const ranks={length:[6,5,4,3,2,1,0],mass:[9,6,5,4,3,2,1,0],capacity:[5,4,3,2,1,0]}
const unitRank=(family,unit)=>ranks[family][metrics[family].indexOf(unit)]
const display=new Intl.NumberFormat('fr-FR',{maximumFractionDigits:9})
const fr=n=>display.format(n).replace(/\u202f/g,' ')
const cmp=(a,b)=>a<b?'<':a>b?'>':'='
const yes=b=>b?'oui':'non'
const clock=(h,m,s=null)=>h+' h '+String(m).padStart(2,'0')+(s===null?'':' min '+String(s).padStart(2,'0')+' s')
const asClock=(total,seconds)=>{
  const t=seconds?total:total*60
  return [Math.floor(t/3600)%12||12,Math.floor(t/60)%60,seconds?t%60:null]
}
function row(prompt,answer,explanation,args,options={}) {
  const {type='free',...data}=options
  return {
    prompt,answer:String(answer),explanation,type,
    key:data.figure?[prompt,data.figure]:undefined,
    data:{args,format:'number',...data},
  }
}
function metricCase(i,l,g) {
  const family=g==='6e'?'length':['length','mass','capacity'][i%3]
  const labels=metrics[family], base=family==='mass'?'g':family==='length'?'m':'L'
  let from=labels[Math.floor(i/3+l*2)%labels.length]
  let to=l===0?labels[(labels.indexOf(from)+1)%labels.length]:base
  if(from===to) to=labels[(labels.indexOf(from)+2)%labels.length]
  if(Math.abs(unitRank(family,from)-unitRank(family,to))>3) to=labels[labels.indexOf(from)===0?1:labels.indexOf(from)-1]
  if(i%2) [from,to]=[to,from]
  // Les conversions de 6e vers ou depuis le mètre restent dans le domaine de la longueur.
  if(g==='6e'&&l>0&&from!=='m'&&to!=='m') to='m'
  if(unitRank(family,to)-unitRank(family,from)+Number(l>0)>(g==='CM1'?2:3)) [from,to]=[to,from]
  const scale=l?10:1, amount=(3+i%17)*scale+(l?(1+i%7):0)
  return {family,from,to,amount,scale}
}
function convertMetric(amount,scale,family,from,to) {
  return amount*10**unitRank(family,from)/(scale*10**unitRank(family,to))
}
const models={
  convert(i,l,g){
    const {family,from,to,amount,scale}=metricCase(i,l,g)
    const answer=convertMetric(amount,scale,family,from,to)
    const factor=convertMetric(1,1,family,from,to)
    return row(`Convertis ${fr(amount/scale)} ${from} en ${to}.`,fr(answer),
      factor>=1?`1 ${from} vaut ${fr(factor)} ${to}. Multiplie la mesure par ${fr(factor)}.`
        :`1 ${to} vaut ${fr(1/factor)} ${from}. Divise la mesure par ${fr(1/factor)}.`,
      [amount,scale,family,from,to],{unit:to})
  },
  compareUnits(i,l,g){
    const {family,from,to,amount,scale}=metricCase(i,l,g)
    const factor=i%3===0?1:i%3===1?2:.5
    const adjusted=factor===.5?amount*2:amount
    const a=convertMetric(adjusted,scale,family,from,to)
    const b=a*factor
    return row(`Complète avec <, > ou = : ${fr(adjusted/scale)} ${from} … ${fr(b)} ${to}.`,cmp(1,factor),
      `Dans la même unité, ${fr(adjusted/scale)} ${from} vaut ${fr(a)} ${to}. Compare ensuite ${fr(a)} et ${fr(b)}.`,
      [adjusted,scale,family,from,to,fr(b)],{format:'text'})
  },
  benchmarks(i,l){
    const facts=[
      ['la longueur d’une règle d’écolier','30 cm','30 km','Elle tient dans un cartable.'],
      ['l’épaisseur d’une carte en plastique','1 mm','1 m','C’est de l’ordre de l’épaisseur d’une pièce de monnaie.'],
      ['la hauteur d’une porte','2 m','2 cm','Un adulte peut passer sous une porte.'],
      ['la masse d’un paquet de sucre','1 kg','1 mg','Un paquet de sucre se tient à la main.'],
      ['la masse d’une petite pomme','120 g','120 kg','Une petite pomme pèse de l’ordre d’une centaine de grammes.'],
      ['la masse d’une voiture','1 t','1 g','Une voiture pèse de l’ordre de mille kilogrammes.'],
      ['la contenance d’une grande bouteille d’eau','1 L','1 mL','Un millilitre est beaucoup trop petit pour cette bouteille.'],
      ['la contenance d’une tasse','20 cL','20 hL','Une tasse contient moins d’un litre.'],
      ['la contenance d’une petite cuillère','5 mL','5 L','Une petite cuillère contient quelques millilitres.'],
      ['la distance entre deux villes éloignées','80 km','80 mm','Le trajet est de l’ordre de plusieurs dizaines de kilomètres.'],
    ]
    const [subject,valid,wrong,why]=facts[(i+l*3)%facts.length]
    const labels=i%2?[wrong,valid]:[valid,wrong]
    return row(`Pour ${subject}, laquelle de ces mesures est plausible : A. ${labels[0]}, B. ${labels[1]} ? Réponds A ou B.`,
      i%2?'B':'A',why+' Le repère est '+valid+'.',[labels.indexOf(valid),subject,valid,wrong],{format:'text'})
  },
  measureSegment(i,l,g){
    const a=(i+l)%6,b=a+3+(i%6)
    if(g==='6e') return row(`Sur une règle en centimètres, l’ouverture du compas s’étend de ${a} à ${b}. Quelle longueur doit être reportée en centimètres ?`,
      b-a,`L’écartement est ${b} − ${a} = ${b-a} cm. Garde cet écartement lorsque tu déplaces le compas.`,
      [a,b],{unit:'cm',type:'visual',figure:['rule',a,b,'cm']})
    return row(`Sur cette règle, combien de centimètres séparent la graduation ${a} de la graduation ${b} ?`,b-a,
      `Le départ est décalé. On soustrait ${a} de ${b} : il y a ${b-a} intervalles d’un centimètre.`,
      [a,b],{unit:'cm',type:'visual',figure:['rule',a,b,'cm']})
  },
  perimeter(i,l,g){
    const w=4+i%6+l,h=3+i%4,compound=l>0||i%2===1
    const w2=2+i%3,h2=1+i%2
    const pts=compound?[[0,0],[w,0],[w,h2],[w-w2,h2],[w-w2,h],[0,h]]:[[0,0],[w,0],[w,h],[0,h]]
    const lengths=pts.map(([x,y],j)=>Math.abs(x-pts[(j+1)%pts.length][0])+Math.abs(y-pts[(j+1)%pts.length][1]))
    if(g==='6e'&&i%6===0) {
      const square=compound?false:i%2===0
      const a=2+i/6+l,b=square?a:a+3
      return row(`Un ${square?'carré':'rectangle'} mesure ${square?a+' m de côté':a+' m sur '+b+' m'}. Quel est son périmètre en mètres ?`,
        2*(a+b),`On additionne les quatre longueurs : ${a} + ${b} + ${a} + ${b} = ${2*(a+b)} m.`,
        [a,b,'rect'],{unit:'m'})
    }
    const unit=i%3?'cm':'m',div=l===2?10:1
    const labels=lengths.map(n=>fr(n/div))
    const perimeter=lengths.reduce((sum,n)=>sum+n,0)/div
    return row(`Quel est le périmètre de ce polygone, en ${unit} ? Utilise les cotes du schéma.`,fr(perimeter),
      `Suis le contour. La somme ${labels.join(' + ')} vaut ${fr(perimeter)} ${unit}.`,
      [pts,div,unit],{unit,type:'visual',figure:['m3-contour',pts,labels,unit]})
  },
  diskPerimeter(i,l){
    if(i%6===0) return row(`Deux disques ont des diamètres de ${2+i} cm et ${2*(2+i)} cm. Le périmètre du second est combien de fois celui du premier ?`,2,
      'Le périmètre vaut pi fois le diamètre. Si le diamètre double, le périmètre double aussi.',[2+i,'double'])
    const size=2+i, radius=l>0&&i%2===1, diameter=radius?2*size:size
    const rounding=l===2, hundredths=314*diameter
    const result=rounding?Math.floor((hundredths+5)/10)/10:hundredths/100
    const given=radius?'rayon':'diamètre'
    return row(`Le ${given} d’un disque vaut ${size} cm. Calcule son périmètre en cm en prenant 3,14 pour pi${rounding?' et arrondis au dixième':'. Donne le résultat de cette multiplication'}.`,
      fr(result),`${radius?'Le diamètre vaut '+diameter+' cm. ':''}Multiplie le diamètre par 3,14 : ${fr(hundredths/100)} cm${rounding?', soit '+fr(result)+' cm au dixième':''}.`,
      [size,radius,rounding],{unit:'cm',type:'problem'})
  },
  gridArea(i,l,g){
    const shapes=[[3+i%4+l,3+Math.floor(i/3)%4,i%2,1],[3+Math.floor(i/2)%4,3+i%3,0,0]]
    const cells=([w,h,cw,ch])=>w*h-cw*ch
    const a=cells(shapes[0]),b=cells(shapes[1])
    if(i%4===0&&g!=='CM1'){
      const width=2+Math.floor(i/4)%4, height=i%8===0?width:width+2+l
      return row(`Un ${width===height?'carré':'rectangle'} mesure ${width} m sur ${height} m. Quelle est son aire en mètres carrés ?`,
        width*height,`Compte ${height} rangées de ${width} carrés d’un mètre carré. L’aire vaut ${width*height} m².`,
        [width,height,'rect'],{unit:'m²'})
    }
    if(i%3===0) return row('Compare les aires des figures. Réponds <, > ou = pour aire de A … aire de B.',
      cmp(a,b),`Les carreaux ont tous même aire. A en couvre ${a} et B en couvre ${b}.`,
      [shapes,'compare'],{type:'visual',format:'text',figure:['m3-paving',shapes]})
    return row('Chaque petit carreau représente 1 cm². Quelle est l’aire de la figure A en cm² ?',
      a,`La figure couvre ${a} carreaux d’un centimètre carré chacun.`,[[shapes[0]],'area'],
      {type:'visual',unit:'cm²',figure:['m3-paving',[shapes[0]]]})
  },
  areaUnits(i,l){
    const labels=['cm²','dm²','m²'],rank=[0,2,4]
    const from=i%3,to=(from+1+(l===2?i%2:0))%3,n=4+i%30
    const scale=l>0?10:1, multiplier=rank[to]-rank[from]>2?100:1
    const a=(n*scale+(l>0?i%9:0))*multiplier
    const answer=a*10**rank[from]/(scale*10**rank[to])
    return row(`Exprime ${fr(a/scale)} ${labels[from]} en ${labels[to]}.`,fr(answer),
      `Pour une unité de longueur voisine, le côté change d’un facteur 10. L’aire change d’un facteur 100 par rang. Ici on ${rank[from]>rank[to]?'multiplie':'divise'} par ${fr(10**Math.abs(rank[from]-rank[to]))}.`,
      [a,scale,from,to],{unit:labels[to]})
  },
  timeUnits(i,l,g){
    if(g==='6e'&&i%5===0){
      const refs=[['année ordinaire',365,'jours'],['année bissextile',366,'jours'],['siècle',100,'ans'],['millénaire',1000,'ans']]
      const [name,n,u]=refs[Math.floor(i/5+l)%4]
      if(u==='jours') return row(`Un relevé dure une ${name} puis 4 jours. Combien de jours couvre-t-il au total ?`,n+4,
        `Une ${name} compte ${n} jours. On ajoute ensuite 4 jours.`,[n,4,'calendar-extra'])
      return row(`Combien d’années compte un ${name} ?`,n,`Un ${name} compte ${n} ans.`,[n,u,'calendar'])
    }
    if(g==='6e'&&i%5===1){
      const quarters=1+(i+l)%3
      return row(`Combien de minutes correspondent à ${['un quart d’heure','une demi-heure','trois quarts d’heure'][quarters-1]} ?`,
        quarters*15,`Une heure dure 60 minutes. Un quart d’heure dure 15 minutes. Ici, on compte ${quarters} quart(s) d’heure.`,
        [quarters,'quarters'],{unit:'min'})
    }
    const h=1+i%6,m=i%23,s=g==='CM1'?0:i%33
    if(g!=='CM1'&&l===2&&i%3===0){
      const q=1+i%3,minutes=15*q
      return row(`Exprime ${h} h ${minutes} min en heures décimales.`,fr(h+q/4),
        `${minutes} min = ${q}/4 h, soit ${fr(q/4)} h. Ajoute les ${h} heures entières.`,[h,minutes,'decimal'],{unit:'h'})
    }
    const days=g==='6e'&&i%5===2?1+i%3:0
    const useSeconds=g!=='CM1'&&i%2===1&&!days
    const value=days?24*days+h:useSeconds?3600*h+60*m+s:60*h+m
    const unit=days?'h':useSeconds?'s':'min'
    const view=days?`${days} j et ${h} h`:useSeconds?clock(h,m,s):clock(h,m)
    return row(`Convertis ${view} en ${unit==='h'?'heures':unit==='s'?'secondes':'minutes'}.`,value,
      days?`Un jour vaut 24 heures. Calcule ${days} × 24 + ${h}.`:useSeconds?
        `1 h = 3 600 s et 1 min = 60 s. Calcule ${h} × 3 600 + ${m} × 60 + ${s}.`:
        `1 h = 60 min. Calcule ${h} × 60 + ${m}.`,[days,h,m,s,unit],{unit})
  },
  readDial(i,l,g){
    const h=1+(i+l)%11,m=(5*i+3*l)%60,sec=g==='CM1'?null:(i*7+11*l)%60
    if(g==='6e'&&i%5===4) {
      const pm=12+h,time=clock(pm,m,sec)
      return row(`L’affichage indique ${String(pm).padStart(2,'0')}:${String(m).padStart(2,'0')}:${String(sec).padStart(2,'0')}. Écris l’heure en heures, minutes et secondes.`,
        time,`Les trois groupes indiquent ${time}.`,[pm,m,sec,'digital'],{format:'time'})
    }
    if(i%3===1){
      const other=sec===null?[h,(m+17)%60,sec]:[h,m,(sec+17)%60]
      const correct=[h,m,sec], swap=i%2===1
      const faces=swap?[other,correct]:[correct,other]
      return row(`Quel cadran affiche ${clock(h,m,sec)}, A ou B ?`,swap?'B':'A',
        'Vérifie d’abord la petite aiguille, puis la grande'+(sec===null?'.':' et la trotteuse.')+' Le bon cadran est '+(swap?'B':'A')+'.',
        [faces,correct,'select'],{format:'text',type:'visual',figure:['m3-clocks',faces]})
    }
    return row(`Lis le cadran de 12 heures. Écris les heures et minutes${sec===null?'':' et les secondes'}.`,clock(h,m,sec),
      `Le cadran indique ${clock(h,m,sec)}. Chaque petite graduation correspond à une ${sec===null?'minute':'minute pour la grande aiguille et une seconde pour la trotteuse'}.`,
      [h,m,sec,'read'],{format:'time',type:'visual',figure:['m3-clocks',[[h,m,sec]]]})
  },
  elapsed(i,l,g){
    const seconds=g!=='CM1',minute=seconds?60:1,hour=60*minute
    const a=(7+i%9)*hour+(39+i%14)*minute+(seconds?(i*11)%60:0)
    const d=(16+i%13+20*l)*minute+(seconds?(17+i)%60:0)
    const end=a+d,extra=(3+i%7)*minute
    const digital=t=>{
      const minutes=seconds?Math.floor(t/60):t
      return clock(Math.floor(minutes/60),minutes%60,seconds?t%60:null)
    }
    if(i%7===4) {
      const other=d+(l%2?-minute:i%2?minute:0)
      return row(`Le trajet A va de ${digital(a)} à ${digital(end)}. Le trajet B va de ${digital(a+4*minute)} à ${digital(a+4*minute+other)}. Compare leurs durées : A … B. Réponds <, > ou =.`,
        cmp(d,other),`Dans la même unité, A dure ${d} ${seconds?'s':'min'} et B dure ${other} ${seconds?'s':'min'}.`,
        [d,other,seconds,'compare'],{format:'text',type:'problem'})
    }
    if(l>0&&i%4===0){
      const total=d+extra
      return row(`Un trajet commence à ${digital(a)}. Il dure ${d} ${seconds?'secondes':'minutes'}, puis une attente dure ${extra} ${seconds?'secondes':'minutes'}. À quelle heure se termine l’attente ?`,
        digital(a+total),`Les deux durées totalisent ${total} ${seconds?'s':'min'}. Ajoute-les à l’heure de départ : ${digital(a+total)}.`,
        [a,d,extra,seconds,'arrival'],{format:'time',type:'problem'})
    }
    if(i%3===0){
      const faces=[asClock(a,seconds),asClock(end,seconds)]
      return row(`Les deux cadrans A puis B indiquent le départ puis l’arrivée. L’arrivée a lieu moins de deux heures après le départ. Combien de ${seconds?'secondes':'minutes'} se sont écoulées ?`,
        d,`Du départ à l’arrivée, il s’est écoulé ${d} ${seconds?'s':'min'}. On peut avancer jusqu’à l’heure ronde puis ajouter la durée restante.`,
        [a,end,seconds,'faces'],{unit:seconds?'s':'min',type:'problem',figure:['m3-clocks',faces]})
    }
    return row(`L’activité commence à ${digital(a)} et finit à ${digital(end)}. Quelle est sa durée en ${seconds?'secondes':'minutes'} ?`,
      d,`Soustrais le départ à l’arrivée en travaillant dans la même unité : ${d} ${seconds?'s':'min'}.`,
      [a,end,seconds,'words'],{unit:seconds?'s':'min',type:'problem'})
  },
  compareAngles(i,l){
    const step=15, a=step*(2+i%8),b=step*(2+(i+l+Math.floor(i/2))%8)
    const openings=[[a,-10+i%3,43],[b,-8,53]]
    return row('Compare les ouvertures A et B. Réponds <, > ou = pour angle A … angle B.',
      cmp(a,b),`Sur un même gabarit, A occupe ${a/step} ouvertures élémentaires et B en occupe ${b/step}. La longueur des traits ne change pas l’ouverture.`,
      [a,b,step],{format:'text',type:'visual',figure:['m3-openings',openings,step]})
  },
  angleNames(i,l,g){
    const letters='ABCDEFGH',offset=i%4, names=letters.slice(offset,offset+3), vertex=names[1]
    if(i%3===0) return row(`Quel est le sommet de l’angle ${names} ?`,vertex,
      `Le sommet commun aux deux demi-droites est la lettre du milieu : ${vertex}.`,[names,'vertex'],{format:'text'})
    if(g!=='6e'){
      if(g==='CM2'&&i%2===0) return row(`L’angle ${names} est formé avec le coin de l’équerre. Quelle est sa mesure en degrés ?`,
        90,'Le coin de l’équerre représente un angle droit de 90°.',[90,names,'right'],{unit:'°'})
      const [a,o,b]=names
      return row(`On nomme un angle ${names}. Quel est l’autre nom du même angle à trois lettres ?`,b+o+a,
        `Les côtés s’échangent et le sommet ${o} reste au milieu. L’angle se nomme aussi ${b+o+a}.`,[names,'reverse'],{format:'text'})
    }
    const sample=[
      [0,'nul'],[35,'aigu'],[90,'droit'],[140,'obtus'],[180,'plat'],[360,'plein'],
    ]
    if(g==='6e'&&l>0&&i%4===2) {
      const a=25+i%80,b=180-a
      return row(`Deux angles adjacents forment un angle plat. Le premier mesure ${a}°. Quelle est la mesure du second en degrés ?`,
        b,`Un angle plat mesure 180°. Deux angles dont les mesures totalisent 180° sont supplémentaires : 180 − ${a} = ${b}.`,
        [a,b,'supplement'],{unit:'°'})
    }
    if(g==='6e'&&l===2&&i%4===3) {
      const a=32+i%36
      return row(`Deux droites se coupent. L’un des angles mesure ${a}°. Combien de degrés mesure son opposé par le sommet ?`,
        a,'Les angles opposés par le sommet ont la même mesure.',[a,'opposite'],{unit:'°'})
    }
    const [a,name]=sample[i%6]
    return row(`L’angle ${names} mesure ${a}°. Quel est son nom : nul, aigu, droit, obtus, plat ou plein ?`,name,
      `On compare avec les repères de 0°, 90°, 180° et 360°. Cet angle est ${name}.`,[a,names,'class'],{format:'text'})
  },
  composeAngles(i,l,g){
    if(g==='CM2'){
      const n=(2+i%4)*2
      if(i%2===0) return row(`Un angle contient ${n} ouvertures d’un même gabarit. On le plie en deux ouvertures égales. Combien de gabarits contient chaque moitié ?`,
        n/2,`Deux moitiés égales reconstituent l’angle entier. ${n} ÷ 2 = ${n/2}.`,[n,2,'fold'])
      const k=l+2
      if(i%4===1) return row(`On assemble, sans recouvrement, un angle de ${n} ouvertures du gabarit et un angle de ${k} ouvertures du même gabarit. Combien d’ouvertures contient l’angle obtenu ?`,
        n+k,`Les ouvertures s’ajoutent. ${n} + ${k} = ${n+k}.`,[n,k,'add'])
      return row(`Un angle est reporté ${k} fois de suite, sans recouvrement. L’angle de départ contient ${n} ouvertures du gabarit. Combien de gabarits contient le nouvel angle ?`,
        n*k,`Les ouvertures s’ajoutent. ${k} × ${n} = ${k*n}.`,[n,k,'multiply'])
    }
    const angle=40+2*(i+l)
    return row(`La bissectrice partage un angle de ${angle}° en deux angles égaux. Quelle est la mesure de chacun, en degrés ?`,
      angle/2,`La bissectrice est la demi-droite issue du sommet qui partage l’ouverture en deux : ${angle} ÷ 2 = ${angle/2}°.`,
      [angle,2,'bisector'],{unit:'°'})
  },
  protractor(i,l){
    const angle=5*(2+(i*3+l)%33)
    return row('Lis la mesure de cet angle sur le rapporteur dessiné. Réponds en degrés.',angle,
      `Lis depuis le zéro à droite, le long de la graduation extérieure dessinée. Le second côté indique ${angle}°.`,
      [angle],{unit:'°',type:'visual',figure:['m3-protractor',angle]})
  },
  triangleAngles(i,l){
    if(i%7===0) return row('Quelle est la somme des mesures des trois angles d’un triangle ? Réponds en degrés.',
      180,'La somme des mesures des trois angles d’un triangle vaut 180°.',[180,'total'],{unit:'°'})
    const a=30+(i*3)%41
    if(i%3===0) return row(`Un triangle est isocèle. Son angle au sommet mesure ${a}°. Quelle est la mesure d’un angle de la base, en degrés ?`,
      (180-a)/2,`Les deux angles de la base sont égaux. Il leur reste 180 − ${a} degrés au total. Chacun mesure ${fr((180-a)/2)}°.`,
      [a,0,'iso'],{unit:'°'})
    const b=i%3===1?90:36+(i*5+l)%36
    return row(`Un triangle a deux angles de ${a}° et ${b}°. Calcule le troisième angle en degrés.`,
      180-a-b,`Les trois angles totalisent 180°. Le troisième vaut 180 − ${a} − ${b} = ${180-a-b}°.`,
      [a,b,'third'],{unit:'°'})
  },
  polygons(i,l,g){
    const grades={
      CM1:['carré','rectangle','losange','triangle','triangle rectangle','triangle isocèle','triangle équilatéral','quadrilatère'],
      CM2:Object.keys(polygons3),'6e':['carré','rectangle','triangle'],
    }
    const options=grades[g],name=options[(i+l)%options.length],turn=(i*15+9*l)%180
    const names={
      carré:['carré','rectangle','losange'],rectangle:['triangle rectangle','rectangle','carré'],
      losange:['carré','losange','rectangle'],triangle:['quadrilatère','triangle','triangle équilatéral'],
      'triangle rectangle':['rectangle','triangle rectangle','triangle équilatéral'],
      'triangle isocèle':['triangle isocèle','triangle rectangle','triangle équilatéral'],
      'triangle équilatéral':['triangle isocèle','triangle rectangle','triangle équilatéral'],
      quadrilatère:['quadrilatère','losange','rectangle'],trapèze:['rectangle','trapèze','losange'],
      'trapèze rectangle':['trapèze','trapèze rectangle','rectangle'],
      pentagone:['pentagone','quadrilatère','hexagone'],hexagone:['quadrilatère','hexagone','pentagone'],
    }[name]
    const shuffled=[...names.slice(i%3),...names.slice(0,i%3)], index=shuffled.indexOf(name)
    return row(`Quel est le nom le plus précis de la figure ? A. ${shuffled[0]}, B. ${shuffled[1]}, C. ${shuffled[2]}. Réponds par la lettre.`,
      'ABC'[index],`Dans la liste proposée, le nom le plus précis est « ${name} ». Lis les côtés, les angles et leurs relations.`,
      [name,shuffled],{format:'text',type:'visual',figure:['m3-polygon',name,turn]})
  },
  lines(i,l){
    const a=i%3,b=(a+Math.floor(i/3)+l)%3
    const answer=a===b?'parallèles':a!==1&&b!==1?'perpendiculaires':'sécantes non perpendiculaires'
    return row('Décris la relation entre d et e. Réponds « parallèles », « perpendiculaires » ou « sécantes non perpendiculaires ».',
      answer,a===b?'Les deux droites ont la même direction et restent distinctes.':
        a!==1&&b!==1?'La droite horizontale et la droite verticale se coupent en formant un angle droit.':
          'Les droites se rencontrent. Leurs directions ne forment pas un angle droit.',
      [a,b],{format:'text',type:'visual',figure:['m3-lines',a,b]})
  },
  disk(i,l){
    const r=2+i%11,lens=[r-1,r,r+1],d=lens[(i+l)%3]
    const target=i%2?'disque':'cercle'
    const answer=target==='cercle'?d===r:d<=r
    return row(`On considère un ${target} de centre O et de rayon ${r} cm. P est à ${d} cm de O. P appartient-il ${target==='cercle'?'au cercle':'au disque, bord compris'} ? Réponds oui ou non.`,
      yes(answer),target==='cercle'?`Sur le cercle, la distance au centre est exactement ${r} cm.`:
        `Dans le disque, bord compris, la distance au centre est inférieure ou égale à ${r} cm.`,
      [r,d,target],{format:'text'})
  },
  instruments(i,l,g){
    const tasks=[
      ['tracer un cercle de centre donné et de rayon fixé','compas','L’écartement du compas reste égal au rayon.'],
      ['tracer une perpendiculaire en t’aidant directement d’un coin à angle droit','équerre','Les côtés de l’angle droit de l’équerre guident les deux directions.'],
      ['repérer le milieu d’un segment de longueur connue en mesurant depuis une extrémité','règle graduée','Marque la moitié de la longueur en partant de l’extrémité.'],
      ['reporter une longueur sans lire de graduation','compas','On reporte le même écartement en déplaçant le compas.'],
      ['tracer une droite passant par deux points, sans mesurer','règle non graduée','Aligne le bord de la règle sur les deux points.'],
    ]
    const [task,tool,why]=tasks[(i+l+(g==='6e'?1:0))%tasks.length]
    const choices=[tool,tool==='compas'?'équerre':'compas',
      tool==='règle graduée'?'équerre':tool==='règle non graduée'?'gabarit d’angle':'règle graduée']
    const options=[...choices.slice(i%3),...choices.slice(0,i%3)]
    return row(`Quel instrument convient pour ${task} ? A. ${options[0]}, B. ${options[1]}, C. ${options[2]}. Réponds A, B ou C.`,
      'ABC'[options.indexOf(tool)],why,[tool,options,task],{format:'text'})
  },
  circleParts(i,l,g){
    if(g==='6e'&&i%3===0){
      const length=2+i+l,part=i%2?'rayon':'diamètre'
      return row(`Un cercle a un ${part==='rayon'?'diamètre':'rayon'} de ${length} cm. Combien de centimètres mesure son ${part} ?`,
        part==='rayon'?fr(length/2):2*length,'Le diamètre est le double du rayon.',
        [length,part],{unit:'cm'})
    }
    const [segment,type]=[['OA','rayon'],['AB','diamètre'],['CD','corde']][(i+l)%(g==='6e'?3:2)]
    return row(`Quel est le nom le plus précis du segment [${segment}] sur la figure : rayon, diamètre ou corde ?`,
      type,type==='rayon'?'Ce segment relie le centre à un point du cercle.':type==='diamètre'?
        'Ce segment relie deux points du cercle et passe par le centre.':'Ses extrémités sont sur le cercle. Il ne passe pas par le centre.',
      [segment,type],{format:'text',type:'visual',figure:['m3-circles']})
  },
  bisectors(i,l){
    const a=4+i%11,b=a+(i%3===0?2:0)
    if(i%7===0) return row(`Quelle intersection détermine le centre du cercle circonscrit à un triangle ${i%2?'rectangle':'non rectangle'} ? Réponds « médiatrices » ou « bissectrices ».`,
      'médiatrices','Les médiatrices des côtés se rencontrent au point à égale distance des trois sommets.',
      [i%2,'center'],{format:'text'})
    if(i%4===0) return row(`Le segment [AB] mesure ${2*a} cm. À combien de centimètres de A se trouve son milieu ?`,
      a,`Le milieu partage le segment en deux segments de même longueur. ${2*a} ÷ 2 = ${a} cm.`,[a,'midpoint'],{unit:'cm'})
    return row(`Pour le segment [AB], P est à ${a} cm de A et à ${b} cm de B. P est-il sur la médiatrice de [AB] ? Réponds oui ou non.`,
      yes(a===b),'Un point est sur la médiatrice si et seulement si ses distances aux deux extrémités sont égales.',
      [a,b,'equidistant'],{format:'text'})
  },
  axes(i,l,g){
    const options=[['carré',4],['rectangle',2],['triangle isocèle',1],['triangle équilatéral',3],
      [g==='CM1'?'quadrilatère':'trapèze rectangle',0],['losange',2]]
    const [name,total]=options[(i+l)%(l===0?4:6)]
    return row(`Combien d’axes de symétrie a cette figure ? Pour le rectangle ou le losange, il s’agit d’une figure non carrée.`,
      total,`La figure représentée est un ${name}. Après vérification par pliage ou superposition, le nombre d’axes est ${total}.`,
      [name,total],{figure:['m3-polygon',name,15*(i%12)],type:'visual'})
  },
  reflect(i,l,g){
    const axis=g==='CM1'?(i+l)%2:(i+l)%3
    const x=1+i%5,y=1+(i+l*2)%5
    const [u,v]=axis===0?[6-x,y]:axis===1?[x,6-y]:[y,x]
    return row('Donne la position du symétrique de P. Écris d’abord la colonne puis la ligne, séparées par un point-virgule.',
      u+' ; '+v,
      axis===2?`L’axe est la diagonale de bas gauche à haut droite. On échange les deux coordonnées : (${u} ; ${v}).`:
        `Le symétrique est sur la perpendiculaire à l’axe et à la même distance que P. Il se trouve en (${u} ; ${v}).`,
      [axis,x,y],{format:'list',type:'visual',figure:['m3-reflect',axis,x,y]})
  },
  solids(i,l){
    const types=['cube','pavé droit','boule','cylindre','cône','pyramide','prisme droit']
    const type=(i+2*l)%types.length,name=types[type]
    const figure=type===6?['m3-prism']:['solid',type]
    if(i%4===0||type===2||type===3||type===4) {
      const alternatives=[name,types[(type+2)%7],types[(type+4)%7]]
      const options=[...alternatives.slice(i%3),...alternatives.slice(0,i%3)]
      return row(`Quel est le nom le plus précis du solide ? A. ${options[0]}, B. ${options[1]}, C. ${options[2]}. Réponds par la lettre.`,
        'ABC'[options.indexOf(name)],`Observe la forme des faces et de la surface. On reconnaît le solide suivant : ${name}.`,
        [type,options,'name'],{format:'text',figure,type:'visual'})
    }
    const prop=['6 faces carrées','6 faces rectangulaires','','','',
      '1 face carrée et 4 faces triangulaires','2 faces triangulaires et 3 faces rectangulaires'][type]
    const count=[6,6,0,0,0,5,5][type]
    return row('Combien de faces planes compte ce solide ? Compte aussi les faces cachées dans ce dessin.',
      count,`Il s’agit d’un ${name} : ${prop}.`,[type,'faces'],{figure,type:'visual'})
  },
  nets(i,l,g){
    if(g==='CM2'&&l>0&&i%2===0){
      const w=3+(i/2)%2,h=1+Math.floor(i/4)%3,d=1+(i/2)%2
      const invalid=i%4===2
      const dimensions=[w,h,d]
      const named=invalid?'cube':'pavé droit'
      return row(`Cette figure est un patron. Est-ce celui d’un ${named} ? Réponds oui ou non.`,
        yes(!invalid),`Les faces s’assemblent en un pavé droit de dimensions ${w}, ${h} et ${d}. Ses trois dimensions ne sont pas égales.`,
        [dimensions,named,'box'],{figure:['m3-boxnet',dimensions],type:'visual',format:'text'})
    }
    const n=(i+l)%3
    return row('En repliant le quadrillage représenté le long des côtés des carrés, peut-on fermer un cube ? Réponds oui ou non.',
      yes(n<2),n===2?'Les six carrés sont en deux rangées de trois. Au pliage, deux faces se superposent au lieu de fermer le cube.':
        'Au pliage, les six carrés occupent chacun une face différente, sans superposition.',
      [n,'cube'],{format:'text',type:'visual',figure:['m3-net',n]})
  },
  stacks(i,l,g){
    const k=2+l,heights=Array.from({length:k},(_,j)=>1+(i*(j+1)+j+l)%4)
    const a=heights.reduce((s,h)=>s+h,0)
    if(g==='6e'&&i%3===0) {
      const b=[...heights].reverse()
      if(i%2===0)b.push(1)
      const value=b.reduce((s,h)=>s+h,0)
      return row(`Voici les hauteurs de piles de cubes de 1 cm³, de gauche à droite. A : ${heights.join(', ')}. B : ${b.join(', ')}. Complète volume A … volume B par <, > ou =.`,
        cmp(a,value),`A contient ${a} cubes, B en contient ${value}. Ils sont tous de même volume.`,
        [heights,b,'compare'],{format:'text',type:'problem'})
    }
    return row(g==='6e'?'Toutes les piles sont pleines. Chaque cube de 1 cm de côté a un volume de 1 cm³. Quel est le volume total en cm³ ?':
      'Toutes ces piles sont pleines. Combien de cubes y a-t-il en tout ?',
      a,`On compte aussi les cubes en bas de chaque pile : ${heights.join(' + ')} = ${a}${g==='6e'?' cm³':' cubes'}.`,
      [heights,'count'],{figure:['stacks',heights],unit:g==='6e'?'cm³':'',type:'visual'})
  },
  route(i,l){
    const x=i%3,y=Math.floor(i/3)%3
    const right=i%2===1&&x>0?-1:1+(i%2===0&&x===0?1:0)
    const down=i%3===2&&y>0?-1:1+(l===2&&y===0?1:0)
    const start=4*y+x+1,hit=4*(y+down)+x+right+1
    const stepX=`${Math.abs(right)} case(s) à ${right>0?'droite':'gauche'}`
    const stepY=`${Math.abs(down)} case(s) vers le ${down>0?'bas':'haut'}`
    const order=(i%2===0?[stepX,stepY]:[stepY,stepX]).join(', puis ')
    return row(`Pars de la case ${start}. Avance de ${order}. Sur quelle case arrives-tu ?`,
      hit,`Il y a quatre cases par ligne. On se déplace de ${stepX} et de ${stepY}. On arrive à ${hit}.`,
      [start,right,down],{figure:['plan'],type:'visual'})
  },
}

export function geometry3(id,grade,level) {
  if(spaceTopic4(id)?.classes.includes(grade)) return questionsSpace4(id,grade,level)
  const topic=spaceTopic3(id)
  if(!topic?.classes.includes(grade)) throw new RangeError('Notion indisponible pour cette classe')
  const seen=new Set(),result=[]
  for(let tier=0;tier<=level;tier++) for(const [model] of spaceModels(topic,grade)) {
    for(let i=0;i<18;i++){
      const q=models[model](i+tier*24,tier,grade)
      const signature=JSON.stringify(q.key??q.prompt)
      if(seen.has(signature)) continue
      seen.add(signature)
      if(tier===level) result.push({...q,data:{...q.data,model}})
    }
  }
  return result
}
