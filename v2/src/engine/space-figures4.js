// Les nouvelles figures restent des lignes et du texte pour le rendu commun.
export function spaceFigure4([kind,a,b,c], {line,label,path}) {
  if(kind==='m4-grid'){
    const fit=(x,y)=>[150+14*x,65-14*y]
    for(let i=-4;i<=4;i++){
      line(...fit(i,-4),...fit(i,4),i===0?1.8:.6)
      line(...fit(-4,i),...fit(4,i),i===0?1.8:.6)
      if(i){
        label(146+14*i,132,i,9)
        label(77,68-14*i,i,9)
      }
    }
    label(149,79,'O',9)
    label(215,67,'x',9)
    label(154,8,'y',9)
    if(c==='diagonal'){
      for(let j=-4;j<4;j++) line(...fit(j,j),...fit(j+.55,j+.55),2.6)
    }
    if(c==='vertical') line(...fit(0,-4),...fit(0,4),2.6)
    if(c==='horizontal') line(...fit(-4,0),...fit(4,0),2.6)
    const [x,y]=fit(a,b)
    line(x-4,y,x+4,y,2.4)
    line(x,y-4,x,y+4,2.4)
    label(x+(a===4?-12:6),y+(b===4?12:-5),'P',11)
    const direction=(value,positive,negative)=>value===0?'au même niveau que O':Math.abs(value)+' unité(s) '+(value>0?positive:negative)
    const axis={vertical:' Axe de symétrie vertical en x = 0.',horizontal:' Axe de symétrie horizontal en y = 0.',
      diagonal:' Axe en diagonale par les points (−4 ; −4) et (4 ; 4).'}[c]??''
    return 'Repère orthogonal gradué de −4 à 4 sur les deux axes. P se situe horizontalement '+
      direction(a,'à droite','à gauche')+' et verticalement '+direction(b,'au-dessus','au-dessous')+' de O.'+axis
  }
  if(kind==='m4-classify'){
    const points=a==='triangle rectangle'?[[112,106],[188,106],[112,45]]:
      [[110,104],[190,104],[150,a==='triangle équilatéral'?104-40*Math.sqrt(3):23]]
    const theta=b*Math.PI/180
    const rotate=([x,y])=>[150+(x-150)*Math.cos(theta)-(y-66)*Math.sin(theta),66+(x-150)*Math.sin(theta)+(y-66)*Math.cos(theta)]
    path([...points,points[0]].map(rotate),2)
    if(a==='triangle rectangle') path([[112,94],[124,94],[124,106]].map(rotate),1)
    else {
      for(let i=a==='triangle isocèle'?1:0;i<3;i++){
        const [x,y]=points[i], [u,v]=points[(i+1)%3]
        const length=Math.hypot(u-x,v-y)
        const mx=(x+u)/2,my=(y+v)/2,dx=5*(v-y)/length,dy=-5*(u-x)/length
        line(...rotate([mx-dx,my-dy]),...rotate([mx+dx,my+dy]),1.8)
      }
    }
    return a==='triangle rectangle'?'Trois côtés. Un petit carré code l’angle droit.':
      a==='triangle isocèle'?'Trois côtés. Deux côtés portent le même codage de longueur. La base ne porte pas ce codage.':
        'Trois côtés portent le même codage de longueur.'
  }
  if(kind==='m4-right'){
    path([[96,107],[224,107],[96,25],[96,107]],2)
    path([[96,96],[107,96],[107,107]],1)
    label(82,122,'A');label(226,119,'B');label(86,19,'C')
    label(143,123,a+' cm')
    label(55,73,b===null?'?':b+' cm')
    label(160,55,c+' cm')
    return 'Triangle ABC rectangle en A. Schéma sans échelle. AB = '+a+' cm. AC '+(b===null?'est la longueur cherchée':'= '+b+' cm')+'. BC = '+c+' cm.'
  }
  if(kind==='m4-thales'){
    const O=[130,60], B=[240,40], C=[240,110]
    const D=a?[64,72]:[185,50], E=a?[64,30]:[185,85]
    path(a?[D,B]:[O,B],2)
    path(a?[E,C]:[O,C],2)
    line(...B,...C,2);line(...D,...E,2)
    for(const [[x,y],name] of [[O,'A'],[B,'B'],[C,'C'],[D,'D'],[E,'E']])label(x+5,y-4,name)
    label(9,115,'AB = '+b[0]+' cm',10)
    label(9,129,'AD = '+b[1]+' cm',10)
    label(222,133,'AC = '+b[2]+' cm',10)
    return 'Configuration de Thalès, schéma sans échelle. '+(a?'A est entre B et D, et entre C et E.':'D est entre A et B. E est entre A et C.')+
      (c?' Les segments BC et DE sont parallèles.':'')+' AB = '+b[0]+' cm, AD = '+b[1]+' cm, AC = '+b[2]+' cm. AE est à calculer.'
  }
  return ''
}
