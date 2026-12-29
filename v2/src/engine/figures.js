import { dataFigure4 } from './data-figures4.js'
import { spaceFigure4 } from './space-figures4.js'
import { spaceDrawing } from './space-drawing.js'
import { dataDrawing } from './data-figures.js'

// Géométrie commune aux séances et au papier. Les coordonnées sont en points
// de dessin, jamais en centimètres physiques. Les cotes font foi.
export function drawing(spec) {
  const unavailable={items:[],alt:'Schéma indisponible'}
  if (!Array.isArray(spec)) return unavailable
  const [kind,a,b,c,d]=spec
  if (typeof kind==='string' && kind.startsWith('m3-')) return spaceDrawing(spec)
  if (typeof kind==='string' && kind.startsWith('c3data-')) return dataDrawing(spec)
  if (kind==='bars' && (![a,b,c].every(Number.isSafeInteger) || c<=0 || Math.min(a,b)<0 || Math.max(a,b)>6*c)) return unavailable
  if (kind==='stacks' && (!Array.isArray(a) || a.length>4 || !a.every(h=>Number.isInteger(h) && h>0 && h<=4))) return unavailable
  if (kind==='shape' && (!Number.isInteger(a) || a<0 || a>5)) return unavailable
  const items=[]
  const line=(x,y,x2,y2,weight=1.5)=>items.push({x,y,x2,y2,weight})
  const label=(x,y,value,size=13)=>items.push({x,y,value:String(value),size})
  const path=(points,w)=>points.slice(1).forEach((p,i)=>line(...points[i],...p,w))
  const rect=(x,y,w,h)=>path([[x,y],[x+w,y],[x+w,y+h],[x,y+h],[x,y]])
  const polar=(angle,r)=>[150+r*Math.sin(angle*Math.PI/180),66-r*Math.cos(angle*Math.PI/180)]
  const circle=r=>path(Array.from({length:73},(_,i)=>polar(i*5,r)))
  let alt=''
  if (typeof kind==='string' && kind.startsWith('c4data-')) {
    alt=dataFigure4(spec,{line,label})
    if(!alt) return unavailable
  } else if (typeof kind==='string' && kind.startsWith('m4-')) {
    alt=spaceFigure4(spec,{line,label,path})
    if(!alt) return unavailable
  } else if (kind==='solid') {
    const ellipse=(cx,cy,rx,ry,start=0,steps=48)=>path(Array.from({length:steps+1},(_,i)=>{
      const angle=(start+i)*Math.PI/24
      return [cx+rx*Math.cos(angle),cy+ry*Math.sin(angle)]
    }))
    if (a<2) {
      const w=a?114:68
      rect(80,44,w,68)
      path([[80,44],[106,22],[106+w,22],[80+w,44]])
      path([[106+w,22],[106+w,90],[80+w,112]])
    }
    if (a===2) {
      circle(48)
      ellipse(150,66,48,14,0,24)
      ellipse(150,66,15,48,12,24)
    }
    if (a===3 || a===4) {
      ellipse(150,102,45,13)
      if (a===3) ellipse(150,30,45,13)
      for(const x of [105,195]) line(x,102,a===3?x:150,a===3?30:15)
    }
    if (a===5) {
      path([[150,14],[76,95],[148,116],[224,95],[150,14],[148,116]])
    }
    alt=['Six faces carrées','Six faces rectangulaires de dimensions différentes','Surface ronde sans face plane',
      'Deux bases circulaires parallèles reliées par une surface courbe','Une base circulaire et un sommet','Une base carrée et quatre triangles'][a]
  } else if (kind==='net') {
    ;[[0,1],[1,1],[2,1],[3,1],[1,0],[1,2]].forEach(([i,j],k)=>{
      const x=82+i*34,y=15+j*34
      rect(x,y,34,34)
      if (k<a) line(x,y,x+34,y+34,2)
    })
    alt='Patron de six carrés. '+a+' carré(s) marqué(s).'
  } else if (kind==='corner') {
    const angle=a*6
    const end=t=>polar(t,60)
    path([end(angle),[150,66],end(angle+90)])
    alt='Deux segments ayant une extrémité commune.'
  } else if (kind==='rule') {
    const x=i=>12+17*i
    line(x(0),80,x(16),80)
    for(let i=0;i<=16;i++) {
      line(x(i),64,x(i),80)
      label(x(i)-(i<10?3:6),98,i,11)
    }
    label(137,118,c)
    line(x(a),35,x(a),65,2)
    if (b!==null) {
      line(x(a),40,x(b),40,4)
      line(x(b),35,x(b),65,2)
    }
    alt='Règle en '+c+'. Départ à '+a+(b===null?'':', arrivée à '+b)
  } else if (kind==='rect') {
    const h=80*b/a
    rect(80,28,80,h)
    label(102,21,a+' '+c)
    label(170,33+h/2,b+' '+c)
    alt='Rectangle de '+a+' '+c+' sur '+b+' '+c
  } else if (kind==='dial') {
    circle(64)
    for (let i=0;i<60;i++) {
      line(...polar(i*6,63),...polar(i*6,i%5?60:56),i%5?0.8:2)
      if (!(i%5)) {
        const [x,y]=polar(i*6,46)
        label(x-(i===0||i>45?6:3),y+4,i/5||12,11)
      }
    }
    line(150,66,...polar(30*a+b/2,29),5)
    line(150,66,...polar(6*b,54),2)
    alt='Petite aiguille à partir de '+a+', grande aiguille à '+b+' graduations du 12 dans le sens horaire'
  } else if (kind==='stacks') {
    a.forEach((n,i)=>{for(let j=0;j<n;j++) rect(90+i*24,100-j*24,24,24)})
    alt='Hauteurs des piles de gauche à droite : '+a.join(', ')
  } else if (kind==='shape') {
    const turn=15*b
    const points=[[[0,0],[60,0],[60,60],[0,60]],[[0,0],[90,0],[90,50],[0,50]],[],
      [[0,60],[45,0],[90,60]],[[0,0],[80,0],[0,60]],[[0,30],[50,0],[100,30],[50,60]]][a]
    if (a===2) {
      circle(42)
      if (c) for (let i=-39;i<=39;i+=3) {
        const dx=Math.sqrt(42**2-i*i)
        line(150-dx,66+i,150+dx,66+i,1)
      }
    } else {
      const cos=Math.cos(turn*Math.PI/180),sin=Math.sin(turn*Math.PI/180)
      const xy=([x,y])=>[150+(x-45)*cos-(y-30)*sin,66+(x-45)*sin+(y-30)*cos]
      path([...points,points[0]].map(xy),2)
      if ([0,1,4].includes(a) && !c) path([[9,0],[9,9],[0,9]].map(xy))
      if ([0,5].includes(a) && !c) points.forEach(([x,y],i)=>{
        const [u,v]=points[(i+1)%4],mx=(x+u)/2,my=(y+v)/2
        line(...xy([mx-(v-y)/11,my+(u-x)/11]),...xy([mx+(v-y)/11,my-(u-x)/11]))
      })
    }
    alt=['Quatre côtés égaux, quatre angles droits','Quatre angles droits, deux côtés voisins inégaux',
      c?'Surface ronde pleine':'Contour rond seul','Trois côtés sans angle droit','Trois côtés dont deux perpendiculaires','Quatre côtés égaux sans angle droit'][a]
  } else if (kind==='points') {
    const ys=[66-b,66+a,66+b]
    ys.forEach((y,i)=>{
      const x=50+i*100
      line(x-4,y,x+4,y,2)
      line(x,y-4,x,y+4,2)
      label(x-4,y-9,'ABC'[i])
    })
    if (c===1) line(50,ys[0],250,ys[2],0.8)
    alt='Points A, B, C à intervalles horizontaux égaux. Distances au bord supérieur : '+ys.join(', ')
  } else if (kind==='plan') {
    for(let i=0;i<16;i++) {
      const x=94+i%4*28,y=8+28*Math.floor(i/4)
      rect(x,y,28,28)
      label(x+6,y+19,i+1)
    }
    alt='Quatre lignes de quatre cases, de 1 à 16 de gauche à droite puis de haut en bas.'
  } else if (kind==='mirror') {
    for(let i=0;i<=12;i++) {
      line(24+i*21,14,24+i*21,98,i===a?4:0.65)
      label(20+i*21,116,i,11)
    }
    for(let j=0;j<5;j++) line(24,14+j*21,276,14+j*21,0.65)
    line(18+b*21,14+c*21,30+b*21,14+c*21,5)
    alt='Axe vertical en '+a+', point sur la verticale '+b
  } else if (kind==='table') {
    for(let i=0;i<=3;i++) {
      line(15+i*90,18,15+i*90,114)
      line(15,18+32*i,285,18+32*i)
    }
    ;['Jour','Romans','BD','Lundi',a,b,'Mardi',c,d].forEach((v,i)=>label(24+i%3*90,39+Math.floor(i/3)*32,v,12))
    alt='Romans et BD. Lundi : '+a+', '+b+'. Mardi : '+c+', '+d
  } else if (kind==='numberstrip' && Number.isInteger(a) && Number.isInteger(b) && a>=0 && a<=b && b>=2 && b<=20) {
    const width = 240 / b
    for (let i=0; i<b; i++) {
      const x=30+i*width
      rect(x,46,width,38)
      if (i<a) line(x+2,80,x+width-2,50,2)
    }
    alt='Une bande partagée en '+b+' parts égales, dont '+(a===1?'une marquée':a+' marquées')+'.'
  } else if (kind==='graduations' && typeof a==='string' && typeof b==='string') {
    line(27,56,279,56)
    path([[273,50],[279,56],[273,62]])
    for (let i=0; i<5; i++) {
      const x=42+54*i
      line(x,49,x,63,i===c?4:1.5)
      label(x-4,41,'ABCDE'[i])
    }
    label(32,86,a,11)
    label(243,86,b,11)
    alt='Demi-droite avec quatre intervalles égaux entre les points A, B, C, D et E, dans cet ordre. A vaut '+a+' et E vaut '+b+'.'
  } else if (kind==='priceTable' && [a,b,c].every(Number.isSafeInteger)) {
    for (const x of [21,149,212,279]) line(x,25,x,96)
    for (const y of [25,60,96]) line(21,y,279,y)
    for (const [x,y,value] of [[29,47,'Masse (kg)'],[159,47,a],[222,47,c],[29,82,'Prix (€)'],[159,82,b],[222,82,'?']]) label(x,y,value,12)
    alt='Tableau : '+a+' kg coûtent '+b+' euros. Pour '+c+' kg, le prix est à trouver.'
  } else if (kind==='bars') {
    for(let i=0;i<=6;i++) {
      line(65,106-15*i,245,106-15*i,i?0.6:2)
      label(42,110-15*i,i*c,11)
    }
    ;[a,b].forEach((v,i)=>{
      const x=95+i*80,h=v/c*15
      rect(x,106-h,36,h)
      for(let j=0;j<h;j+=5) line(x,106-j,x+36,106-j,1.4)
      label(x+12,124,'AB'[i])
    })
    alt='Barres A et B hautes de '+a/c+' et '+b/c+' intervalles. Pas de '+c
  }
  return {items,alt}
}


export function drawingDescription(spec,fallback) {
  if (spec?.[0]!=='table') return fallback??drawing(spec).alt
  const [,mondayNovels,mondayComics,tuesdayNovels,tuesdayComics]=spec
  return 'Lundi : '+mondayNovels+' romans et '+mondayComics+' BD. Mardi : '+tuesdayNovels+' romans et '+
    (tuesdayComics==='?'?'nombre de BD à trouver':tuesdayComics+' BD')
}
