// Grandeurs discrètes : longueurs en graduations, temps en minutes, monnaie en centimes.
const series=(n,make)=>Array.from({length:n},(_,i)=>make(i))
const euros=n=>Math.floor(n/100)+','+String(n%100).padStart(2,'0')
const time=n=>Math.floor(n/60)+' h '+String(n%60).padStart(2,'0')
function item(prompt,answer,explanation,data={}) {
  return {prompt,answer:String(answer),explanation,data,key:[prompt,data.figure??null]}
}
function pick(prompt,options,index,why,figure) {
  const list=options.map((v,i)=>(i+1)+') '+v).join(' · ')
  return item(prompt+' Écris le numéro. '+list,index+1,options[index]+'. '+why,figure?{figure}:{})
}
const lengths=[
  ['un crayon neuf',16,'cm'],['une gomme',4,'cm'],['un cahier',24,'cm'],['une clé',6,'cm'],
  ['un lacet',70,'cm'],['un feutre',14,'cm'],['une porte de classe en hauteur',2,'m'],
  ['un bus scolaire',12,'m'],['la longueur d’un terrain de football',100,'m'],['une salle de classe',8,'m'],
  ['un grand sapin',15,'m'],['une piscine olympique',50,'m'],
]
const lengthsCE=[['le trajet Paris-Lyon',460,'km'],['une étape du Tour de France',170,'km'],['un marathon',42,'km']]
const small=[['la largeur d’un grain de riz',2,'mm'],['une fourmi',5,'mm'],['la largeur d’un bureau',12,'dm']]
function measures(id,g,l,i) {
  const n=i+1
  if (id==='regle') {
    const start=l===0?0:1+(i+g)%4
    const end=start+n
    const unit=g===2?['cm','mm','cm'][l]:'cm'
    const missing=l===2 && g>0
    return item(missing?'Le trait commence à '+start+' '+unit+' et mesure '+n+' '+unit+'. À quelle graduation finit-il ?':
      (l===2?'Quel est l’écart en cm entre ce segment et une longueur de 1 cm ?':'Lis la règle. Combien de '+unit+' mesure le segment ?'),
      (missing?end:l===2?n-1:n)+' '+unit,
      missing?start+' + '+n+' = '+end+'. Place la règle puis trace jusqu’à ce repère.':
      end+' − '+start+' = '+n+' '+unit+'.'+(l===2?' On retire encore 1 cm.':' Compte les intervalles.'),
      {figure:['rule',start,missing?null:end,unit],start,end})
  }
  if (id==='repereslong') {
    const [object,v,u]=[...lengths,...(g?lengthsCE:[]),...(g===2?small:[])][i]
    const wrong=u==='cm'?'m':u==='m'?'cm':u==='km'?'m':'km'
    const right=v+' '+u
    const opts=[right,v+' '+wrong,(v*100)+' '+u]
    const pos=(i*2+l)%3
    if (l===1) opts[2]=(v+300)+' '+wrong
    if (l===1 && u==='m') opts[2]=(v*1000)+' cm'
    if (l===2) opts[2]=(v*10)+' '+u
    if (!g) {
      opts[2]=(l===0?1:l===1?3:6)+(u==='m'?' cm':' m')
      if (opts[1]===opts[2]) opts[2]='99 m'
    }
    opts.unshift(...opts.splice(3-pos))
    return pick(['Quelle longueur convient pour ','Estime la taille ou la distance pour ','Quel ordre de grandeur retenir pour '][l]+object+' ?',opts,pos,
      'Compare avec une règle de 30 cm ou un grand pas d’environ 1 m. La valeur est un repère.')
  }
  if (id==='longueurs') {
    const [big,unit,k]=g===0?['m','cm',100]:g===1?(i%2?['km','m',1000]:['m','cm',100]):
      [['dm','cm',10],['cm','mm',10],['m','mm',1000],['km','m',1000]][i%4]
    const a=g===0 || (g===1 && k===1000)?1:1+i%8
    const r=1+(i*5)%Math.min(90,k-3)
    const total=a*k
    if (!l) return item('Une corde doit mesurer '+a+' '+big+'. Il manque '+r+' '+unit+' pour la finir. Quelle longueur est déjà prête en '+unit+' ?',
      total-r+' '+unit,a+' '+big+' = '+total+' '+unit+'. Retire '+r+' pour obtenir '+(total-r)+' '+unit+'.',{a,k,r})
    if (l===1) return item('Combien de '+unit+' faut-il ajouter à '+(total-r)+' '+unit+' pour obtenir '+a+' '+big+' ?',
      r+' '+unit,total+' − '+(total-r)+' = '+r+' '+unit+'. On compare dans la même unité.',{a,k,r})
    const b=r+1+i%3
    return item('De '+a+' '+big+' on retire '+r+' '+unit+'. Combien de '+unit+' reste-t-il de plus que '+(total-b)+' '+unit+' ?',
      b-r+' '+unit,'Il reste '+(total-r)+' '+unit+'. La différence vaut '+(total-r)+' − '+(total-b)+' = '+(b-r)+' '+unit+'.',{a,k,r})
  }
  if (id==='balancepoids') {
    if (!g) {
      const pairs=['boîte A et boîte B','sac A et sac B','cube et balle','stylo et gomme','bille A et bille B','bol et verre']
      const heavy=i%2, ask=(i+l)%3===0?0:1
      const names=pairs[Math.floor(i/2)].split(' et ')
      const clue=[names[heavy]+' fait descendre son plateau.','Objet le plus léger : '+names[1-heavy]+'.',
        'Pour équilibrer, on ajoute une masse du côté de « '+names[1-heavy]+' ».'][l]
      return pick('Balance à bras égaux : '+clue+' Quel objet est le plus '+(ask?'lourd':'léger')+' ?',names,ask?heavy:1-heavy,
        'Le plateau de « '+names[heavy]+' » descend avant équilibrage. Il porte la plus grande masse.')
    }
    const tonne=g===2 && i%3===0, unit=tonne?'kg':'g',big=tonne?'t':'kg'
    const a=(g===1?1:1+i%7), b=50*n
    if (!l) {
      const refs=[['une lettre',20],['une tablette de chocolat',100],['une pomme',150],['une orange',180],
        ['un œuf de poule',60],['une pièce de 2 euros (environ)',9],['un trombone',1],['une baguette de pain',250],
        ['un chat adulte',4],['un vélo adulte',14],['un cartable rempli',3],['un enfant de huit ans',25]]
      const [name,v]=refs[i]
      return pick('Quelle masse est plausible pour '+name+' ?',g===2?['g','kg','t'].map(x=>v+' '+x):[v+' g',v+' kg'],i<8?0:1,
        'On mesure les petits objets en grammes et les objets plus lourds en kilogrammes. Compare à 1 kg.')
    }
    const total=a*1000
    if (l===1) return item('Une caisse de '+a+' '+big+' et une autre de '+b+' '+unit+'. Quel écart en '+unit+' ?',
      total-b+' '+unit,a+' '+big+' = '+total+' '+unit+'. Donc '+total+' − '+b+' = '+(total-b)+' '+unit+'.',{a,b})
    return item('Un chargement doit peser '+a+' '+big+'. On a '+b+' '+unit+' et '+(200+i)+' '+unit+'. Combien manque-t-il en '+unit+' ?',
      total-b-200-i+' '+unit,'Convertis en '+unit+' : '+total+' − '+b+' − '+(200+i)+' = '+(total-b-200-i)+'.',{a,b})
  }
  if (id==='contenance') {
    const a=1+i%5,b=1+i%9
    const used=l===2?5*n:0
    if (l===1) return item('La bouteille contient '+a+' L et la gourde '+b+' dL. Quel est l’écart en cL ?',
      (100*a-10*b)+' cL','Convertis les deux contenances en cL. '+100*a+' − '+10*b+' = '+(100*a-10*b)+' cL.',{a,b,used})
    return item('Un bidon contient '+a+' L'+(l?' et '+b+' dL':'')+'. '+(used?'On verse '+used+' cL dans un bol. ':'')+
      'Combien de '+(l?'cL':'dL')+' contient-il maintenant ?',!l?a*10+' dL':(a*100+b*10-used)+' cL',
      !l?a+' fois 10 dL donnent '+a*10+' dL.':a*100+' cL + '+b*10+' cL − '+used+' cL = '+(a*100+b*10-used)+' cL.',{a,b,used})
  }
  const w=4+i%6,h=2+Math.floor(i/6),p=2*(w+h)
  if (l===2) return item('Un jardin rectangulaire de '+w+' m sur '+h+' m a une entrée de 2 m. Quelle longueur de clôture faut-il en m ?',
    p-2+' m','Le tour vaut '+p+' m. Retire les 2 m de passage : '+(p-2)+' m.',{figure:['rect',w,h,'m']})
  return item(l?'De combien de cm le périmètre de ce rectangle dépasse-t-il celui d’un carré de côté '+h+' cm ?':
    'Quelle est la longueur du contour en cm ?', (l?p-4*h:p)+' cm',
    w+' + '+h+' + '+w+' + '+h+' = '+p+' cm.'+(l?' Le carré mesure '+4*h+' cm de tour. Écart : '+(p-4*h)+' cm.':''),{figure:['rect',w,h,'cm']})
}

function daily(id,g,l,i) {
  const n=i+1
  if (id==='caisse') {
    const coins=1+i%4,bill=[5,10,20][Math.floor(i/4)],cents=g?[10,20,50][i%3]:0
    const amount=bill+2*coins
    if (l===1 && i%2) return item('Porte-monnaie A : un billet de '+bill+' € et '+coins+' pièces de 2 €. B : un billet de '+bill+' € et trois pièces de 1 €. De combien d’euros A dépasse-t-il B ?',
      (2*coins-3)+' €','Les billets ont même valeur. Retire les 3 € de B aux '+2*coins+' € de A.',{bill,coins,compare:true})
    const cash='un billet de '+bill+' € et '+coins+(coins===1?' pièce':' pièces')+' de 2 €'+(g?' et '+cents+' centimes':'')
    if (!l) return item('Tu as '+cash+'. Quel total en euros ?', (g?euros(100*amount+cents):amount)+' €',
      bill+' € plus '+(coins*2)+' € font '+amount+' €.'+(g?' Écris les '+cents+' centimes après la virgule.':''),{bill,coins,cents})
    if (l===1) return item('Avec '+cash+', combien as-tu de plus que '+(bill+1)+' € en '+(g?'centimes':'euros')+' ?',
      g?((2*coins-1)*100+cents)+' centimes':(2*coins-1)+' €',
      'Il reste '+(2*coins-1)+' €'+(g?' et '+cents+' centimes. Un euro vaut 100 centimes.':'.'),{bill,coins,cents})
    return item('Pour faire '+(g?euros(amount*100+cents):amount)+' € avec un billet de '+bill+' €'+(g?' et '+cents+' centimes':'')+
      ', combien de pièces de 2 € faut-il ajouter ?',coins,'Il manque '+(2*coins)+' €. Compte de deux en deux jusqu’à cette somme.',{bill,coins,cents})
  }
  if (id==='achats') {
    const paid=100*[10,20,50][l], cost=(g?105:100)+i*(g?63:100)
    const extra=l===2?(g?215:200):0
    const fmt=x=>g?euros(x):String(x/100)
    const price='Un livre coûte '+fmt(cost)+' €'+(extra?' et un carnet coûte '+fmt(extra)+' €':'')+'. '
    if (g===2 && !l) return item(price+'Une boîte coûte 2,95 €. Pose l’addition. Quel total en euros ?',
      euros(cost+295)+' €','Aligne les virgules. '+cost+' + 295 = '+(cost+295)+' centimes. Regroupe par centaines.',{cost,extra:295})
    return item(price+(g===2?'Pose la soustraction. ':'')+'Tu paies avec '+fmt(paid)+' €. Combien te rend-on en euros ?',fmt(paid-cost-extra)+' €',
      'Coût total : '+fmt(cost+extra)+' €. '+fmt(paid)+' − '+fmt(cost+extra)+' = '+fmt(paid-cost-extra)+' €.',{paid,cost,extra})
  }
  if (id==='cadran') {
    // Au CE2, décaler 10 h 50 d'une minute pour ne pas reprendre le cadran facile.
    const minutes=[5*(n%12),1+4*i,i===9?51:14+4*i]
    const h=n,m=g===0?0:g===1?[0,30,i%2?15:45][l]:minutes[l]
    if (g && l===1 && i%2) return item('Il est '+time(h*60+m)+'. À combien de graduations de minute du 12 placer la grande aiguille dans le sens horaire ?',
      m,'La grande aiguille parcourt une graduation par minute. Avance de '+m+' traits.',{h,m})
    if (!g && l) {
      if (l===1) return item('Il est '+h+' h. Sur quel nombre placer la petite aiguille ?',h,
        'À une heure entière, la grande est sur 12 et la petite sur '+h+'.',{h})
      if ([8,12,4].includes(n)) return pick('Dans cet emploi du temps, on entre en classe à 8 h, on déjeune à midi et on goûte à 4 h de l’après-midi. Quel moment montre le cadran ?',
        ['entrée','déjeuner','goûter'],[8,12,4].indexOf(n),'La petite aiguille indique '+n+' h. Compare avec le programme.', ['dial',n,0])
      return item('Il est '+(h===1?12:h-1)+' h. Une heure plus tard, quel nombre indique la petite aiguille ?',h,
        'Avance d’un nombre sur le cadran. Après 12, on revient à 1.',{h})
    }
    if (!g) return item('Lis cette heure entière. Écris le nombre indiqué par la petite aiguille.',h,
      'La grande aiguille est sur 12 et la petite indique '+h+' h.',{figure:['dial',h,0]})
    const after=g===1 && l===2 && h<12
    const hour=after?h+12:h
    return item('Lis le cadran '+(after?'après midi sur 24 h':'en notation de 1 à 12 h')+'. Écris les heures et minutes (format h:mm).',
      time(hour*60+m),'La petite aiguille a atteint '+h+'. La grande indique '+m+' min.'+(after?' Ajoute 12 aux heures.':''),
      {figure:['dial',h,m],time:[hour,m]})
  }
  const start=480+15*i+(g===2?i:0),duration=(g===1?15*(1+i%4):12+3*i)+l*30,stop=start+duration
  const pause=l===2 && g===2?5+i:0
  return item('De '+time(start)+' à '+time(stop)+(pause?', avec '+pause+' min de pause':'')+
    ', combien de minutes d’activité '+(pause?'hors pause':'au total')+' ?',duration-pause+' min',
    'Compte les heures et les minutes. '+Math.floor(duration/60)+' h et '+duration%60+' min donnent '+duration+' min.'+(pause?' Retire '+pause+' min de pause.':' Une heure vaut 60 minutes.'),
    {start,stop,pause})
}

const solids=['cube','pavé non cubique','boule','cylindre','cône','pyramide à base carrée']
const clues=['six faces carrées','six faces rectangulaires dont certaines ne sont pas carrées','une surface toute ronde sans face plane',
  'deux disques parallèles et une surface courbe','un disque et une pointe','un carré et quatre faces triangulaires']
function geometry(id,g,l,i) {
  const a=i%4+1,b=Math.floor(i/4)+1
  if (id==='volumes') {
    if (l===0) {
      const k=i%(g?6:5)
      const opts=solids.slice(0,g?6:5)
      if (i>=opts.length) opts.reverse()
      return pick(i<opts.length?'Quel solide est représenté ?':'Quel solide a cette description : '+clues[k]+' ?',opts,opts.indexOf(solids[k]),'Observe les surfaces. Indice décisif : '+clues[k]+'.',i<opts.length?['solid',k]:undefined)
    }
    const k=g && i%3===2?5:i%2
    const count=g?1+Math.floor(i/3):1+Math.floor(i/2)
    const part=g && l===2?(i%2?'sommets':'arêtes'):'faces'
    const each=part==='faces'?(k===5?5:6):part==='arêtes'?(k===5?8:12):(k===5?5:8)
    if (g===2 && l===2 && i<3) return item('Pour plier le patron de ce cube, on a déjà découpé '+(i+1)+' carré(s). Combien de carrés manque-t-il ?',
      5-i,'Le patron a six carrés, un pour chaque face. Retire les carrés déjà découpés.',{figure:['net',i+1]})
    if (!g && l===2) return item('Sur un '+solids[k]+', on marque '+count+' face(s). Combien de faces restent sans marque ?',
      6-count,'Il y a six faces. Il en reste 6 − '+count+' = '+(6-count)+'.')
    return item('Modèle : '+solids[k]+'. Pour '+count+' exemplaire(s) séparé(s), combien de '+part+' en tout ?',
      each*count,'Chaque solide a '+each+' '+part+'. Compte '+count+' fois '+each+'. '+clues[k]+'.',{each,count})
  }
  if (id==='empiler') {
    const heights=[a,b,...(l?[g+1]:[]),...(l===2?[a]:[])]
    const total=heights.reduce((x,y)=>x+y)
    return item('Voici des piles de cubes vues de face, sur une seule rangée. Combien de cubes '+(l===2?'faut-il ajouter pour que chaque pile en ait 5':'en tout')+' ?',
      l===2?5*heights.length-total:total,heights.join(' + ')+' = '+total+' cubes.'+(l===2?' Objectif : 20. Calcule 20 − '+total+'.':''),{figure:['stacks',heights]})
  }
  if (id==='contours') {
    const shapes=['carré','rectangle non carré',g?'cercle':'disque','triangle sans angle droit',...(g?['triangle rectangle']:[]),...(g===2?['losange non carré']:[])]
    if (!g) shapes[3]='triangle'
    const k=i%shapes.length
    const figure=['shape',k,Math.floor(i/shapes.length),!g]
    const sides=[4,4,0,3,3,4][k]
    const why=['Quatre côtés égaux et quatre angles droits.','Quatre angles droits, deux longueurs différentes.',
      'Un contour rond sans sommet.','Trois côtés et aucun angle droit.','Trois côtés dont deux perpendiculaires.','Quatre côtés égaux sans angle droit.'][k]
    if (!l) return pick('Quelle figure vois-tu ?',shapes,k,why,figure)
    if (l===1 || !g) return item('Combien de '+(l===1?'sommets':'côtés droits')+' a cette figure ?',sides,why,{figure})
    return item('Combien d’angles droits cette figure possède-t-elle ?', [4,4,0,0,1,0][k],why,{figure})
  }
  if (id==='aligner') {
    const shift=(b-2)*16,dy=(a-2)*10
    if (g && l===2 && i%2===0) return pick('Avec quel instrument vérifier si cet angle est droit ?',
      ['compas','équerre','balance'],1,'Place le sommet de l’angle droit de l’équerre au point de rencontre. Aligne un bord et vérifie l’autre.', ['corner',i])
    const figure=['points',shift,dy,l]
    if (l===0) return pick('Les trois points sont-ils alignés ?',['oui','non'],shift===0?0:1,
      shift===0?'Le point B est sur la droite AC.':'B est décalé par rapport à la droite AC.',figure)
    return pick('Pour aligner B avec A et C, comment déplacer B verticalement ?',['vers le haut','vers le bas','ne pas bouger'],
      shift>0?0:shift<0?1:2,'Place la règle sur A et C. '+(shift?'B est '+(shift>0?'sous':'au-dessus de')+' cette droite.':'B est déjà aligné.'),figure)
  }
  if (id==='planclasse') {
    const dx=(a<=2?1:-1)*(g?2:1),dy=l?(b===3?-1:1):0
    const dest=a+dx+4*(b+dy-1)
    if (l===0 && i%2===0) return pick('Sur le plan, où se trouve la case '+dest+' par rapport à la case '+(a+4*(b-1))+' ?',
      ['à gauche','à droite','en dessous'],dx>0?1:0,'Les deux cases sont sur la même ligne. Les numéros augmentent vers la droite.', ['plan'])
    return item('Plan de classe vu du dessus. Pars de la case '+(a+4*(b-1))+'. Avance de '+Math.abs(dx)+' case(s) à '+
      (dx>0?'droite':'gauche')+(dy?', puis une case vers le '+(dy>0?'bas':'haut'):'')+(l===2?', puis reviens d’une case '+(dx>0?'à gauche':'à droite'):'')+'. Quel numéro à l’arrivée ?',
      dest-(l===2?Math.sign(dx):0),'Après le déplacement horizontal tu es en '+(a+dx+4*(b-1))+'.'+(dy?' En changeant de ligne tu arrives en '+dest+'.':'')+
      (l===2?' Reviens ensuite d’une colonne.':''),{figure:['plan'],a,b,dx,dy})
  }
  const axis=5+l, x=axis+(i%2?1:-1)*(1+Math.floor(i/2)%4)
  return item(['La ligne épaisse est l’axe. Sur quelle verticale numérotée placer le reflet du point ?',
    'Quelle verticale numérotée complète la paire symétrique autour du trait épais ?',
    'On réfléchit le point autour du trait épais, puis on avance d’un carreau à droite. Quelle verticale atteint-on ?'][l],
    2*axis-x+Number(l===2),'Le point est à '+Math.abs(axis-x)+' carreau(x) de l’axe. Reporte cette distance de l’autre côté.'+(l===2?' Ajoute ensuite une unité.':''),
    {figure:['mirror',axis,x,b]})
}

function survey(id,g,l,i) {
  const step=l===2?g+1:1
  const a=(1+i%6)*step,b=(2+Math.floor(i/6)+i%3)*step
  if (id==='barres') {
    if (!l && g===0) return item('Votes du jeu A : '+Array(a).fill('A').join(' ')+'. Votes du jeu B : '+Array(b).fill('B').join(' ')+'. Combien de cases colorier pour '+(i%2?'A':'B')+' si une case vaut un vote ?',
      i%2?a:b,'Compte chaque lettre une seule fois. Il y a '+a+' votes A et '+b+' votes B.',{a,b})
    const delta=l===2
    const sum=l===1
    return item('Votes pour deux jeux. Une graduation vaut '+step+' vote(s). '+(delta?'Quel est l’écart entre les deux effectifs ?':
      sum?'Combien de votes en tout ?':'Combien de votes pour le jeu '+(i%2?'A':'B')+' ?'),
      delta?Math.abs(a-b):sum?a+b:i%2?a:b,'A reçoit '+a+' votes et B en reçoit '+b+'. '+(delta?'Retire le plus petit du plus grand.':sum?'Additionne les deux hauteurs.':'Lis la hauteur depuis zéro.'),
      {figure:['bars',a,b,step]})
  }
  const c=i+1+g,d=3+g*2+i%3
  const missing=l===2
  return item('Livres empruntés. '+(missing?'Le mardi, '+(c+d)+' livres ont été empruntés. Combien de BD ce jour-là ?':
    l?'Combien de romans sur les deux jours ?':'Combien de '+(i%2?'BD le lundi':'romans le mardi')+' ?'),
    missing?d:l?a+c:i%2?b:c,missing?'Retire les romans du mardi : '+(c+d)+' − '+c+' = '+d+'.':
      l?'Additionne la colonne Romans : '+a+' + '+c+' = '+(a+c)+'.':'Suis la ligne du jour et la colonne du type de livre.',
    {figure:['table',a,b,c,missing?'?':d]})
}

export function spaceBank(id,grade,l) {
  const g=['CP','CE1','CE2'].indexOf(grade)
  const make=['regle','repereslong','longueurs','balancepoids','contenance','tour'].includes(id)?measures:
    ['caisse','achats','cadran','intervalles'].includes(id)?daily:['tableau','barres'].includes(id)?survey:geometry
  const count=id==='repereslong'?12+3*g:id==='contenance'&&!l?5:id==='achats'&&!l?8:
    id==='volumes'&&!l&&!g?10:12
  return series(count,i=>make(id,g,l,i))
}
