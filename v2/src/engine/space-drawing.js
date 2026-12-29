// Géométrie schématique en coordonnées SVG. Les cotes et graduations font foi.
const point = (x,y,d,r) => [x+r*Math.cos(d*Math.PI/180),y-r*Math.sin(d*Math.PI/180)]
const axisName = ['vertical','horizontal','diagonal du bas gauche en haut droite']
export const polygons3 = {
  carré: [[-29,-29],[29,-29],[29,29],[-29,29]],
  rectangle: [[-43,-23],[43,-23],[43,23],[-43,23]],
  losange: [[-46,0],[0,-24],[46,0],[0,24]],
  triangle: [[-47,26],[46,30],[-27,-31]],
  'triangle rectangle': [[-26,-26],[38,26],[-26,26]],
  'triangle isocèle': [[-34,24],[34,24],[0,-39]],
  'triangle équilatéral': [[-34,22],[34,22],[0,22-34*Math.sqrt(3)]],
  quadrilatère: [[-40,-30],[29,-20],[43,18],[-19,39]],
  trapèze: [[-26,-22],[25,-22],[43,24],[-42,24]],
  'trapèze rectangle': [[-28,-24],[18,-24],[43,24],[-28,24]],
  pentagone: [[-38,0],[-20,-33],[20,-33],[38,0],[0,32]],
  hexagone: [[-43,0],[-23,-32],[23,-32],[43,0],[23,32],[-23,32]],
}
const propertyText = {
  carré:'quatre côtés égaux et quatre angles droits',
  rectangle:'quatre angles droits et deux longueurs de côté différentes',
  losange:'quatre côtés égaux et aucun angle droit',
  triangle:'trois côtés de longueurs différentes et aucun angle droit',
  'triangle rectangle':'trois côtés et un angle droit',
  'triangle isocèle':'trois côtés, dont exactement deux égaux, et aucun angle droit',
  'triangle équilatéral':'trois côtés de même longueur',
  quadrilatère:'quatre côtés et aucune paire de côtés parallèles',
  trapèze:'quatre côtés, une seule paire de côtés parallèles, aucun angle droit',
  'trapèze rectangle':'quatre côtés, une seule paire de côtés parallèles et deux angles droits',
  pentagone:'cinq côtés',hexagone:'six côtés',
}
const cubeNet = [[0,1],[1,1],[2,1],[3,1],[1,0],[1,2]]
const otherCubeNet = [[0,0],[1,0],[1,1],[2,1],[2,2],[3,2]]
const nonNet = [[0,0],[1,0],[2,0],[0,1],[1,1],[2,1]]
export const nets3 = [cubeNet,otherCubeNet,nonNet]

export function spaceDrawing([kind,a,b,c,d,e]) {
  const items=[]
  const line=(x,y,x2,y2,weight=1.5)=>items.push({x,y,x2,y2,weight})
  const label=(x,y,value,size=12)=>items.push({x,y,value:String(value),size})
  const path=(p,w)=>p.slice(1).forEach((xy,i)=>line(...p[i],...xy,w))
  const rect=(x,y,w,h)=>path([[x,y],[x+w,y],[x+w,y+h],[x,y+h],[x,y]])
  const circle=(x,y,r)=>path(Array.from({length:73},(_,i)=>point(x,y,5*i,r)))
  let alt=''
  if(kind==='m3-contour') {
    const points=a
    const mx=Math.max(...points.map(([x])=>x)),my=Math.max(...points.map(([,y])=>y))
    const unit=Math.min(172/mx,79/my),left=51,top=23
    const fit=([x,y])=>[left+x*unit,top+y*unit]
    path([...points,points[0]].map(fit),2)
    for(let i=0;i<points.length;i++){
      const [x,y]=fit(points[i]),[u,v]=fit(points[(i+1)%points.length])
      const mx=(x+u)/2,my=(y+v)/2
      label(mx+(x===u?6:-7),my+(y===v?(y===top?-5:13):0),b[i])
    }
    alt='Schéma du contour. Les côtés successifs mesurent '+b.join(', ')+' '+c+'.'
  } else if(kind==='m3-paving') {
    const cell=10
    for(const [i,shape] of a.entries()) {
      const [w,h,cutW,cutH]=shape
      const x=38+i*134,y=29
      label(x,y-8,i===0?'A':'B')
      for(let row=0;row<h;row++) for(let col=0;col<w;col++) {
        if(col>=w-cutW && row<cutH) continue
        rect(x+col*cell,y+row*cell,cell,cell)
      }
    }
    alt=a.map(([w,h,cw,ch],i)=>'Figure '+'AB'[i]+' : quadrillage de '+w+' colonnes et '+h+' lignes'+(cw?' avec retrait dans le coin supérieur droit sur '+cw+' colonnes et '+ch+' lignes':' entièrement occupé')).join('. ')+'.'
  } else if(kind==='m3-clocks') {
    a.forEach(([hour,min,sec],i)=>{
      const x=a.length===1?150:75+150*i,y=67,r=a.length===1?62:51
      circle(x,y,r)
      for(let s=0;s<60;s++){
        line(...point(x,y,90-s*6,r-1),...point(x,y,90-s*6,r-(s%5?4:8)),s%5?.65:1.5)
        if(s%5===0){
          const [u,v]=point(x,y,90-s*6,r-15)
          label(u-(s===0||s>45?5:3),v+4,s/5||12,10)
        }
      }
      line(x,y,...point(x,y,90-30*(hour+min/60+(sec??0)/3600),r*.43),4.4)
      line(x,y,...point(x,y,90-6*(min+(sec??0)/60),r*.80),2.5)
      if(sec!==null) line(x,y,...point(x,y,90-6*sec,r*.94),1.2)
      if(a.length===2) label(x-3,132,i===0?'A':'B')
    })
    alt=a.map(([h,m,s],i)=> (a.length===2?'Cadran '+'AB'[i]+'. ':'')+
      'Petite aiguille '+(m||s?'entre '+h+' et '+(h%12+1):'sur '+h)+
      ', grande aiguille près de la '+(m===0?'graduation du 12':'graduation '+m+' après le 12')+
      (s===null?'':', trotteuse sur la '+(s===0?'graduation du 12':'graduation '+s+' après le 12'))).join('. ')+'.'
  } else if(kind==='m3-openings') {
    a.forEach(([degrees,turn,length],i)=>{
      const x=a.length===2?75+i*150:150,y=68
      path([point(x,y,turn,length),[x,y],point(x,y,turn+degrees,length)],2)
      path(Array.from({length:17},(_,k)=>point(x,y,turn+k*degrees/16,16)),1)
      label(x-7,y+15,a.length===2?'AB'[i]:'B')
    })
    alt=a.map(([degrees],i)=>'Angle '+'AB'[i]+' : '+degrees/b+' ouvertures d’un même gabarit').join('. ')+'.'
  } else if(kind==='m3-protractor') {
    const x=150,y=109,r=88
    path(Array.from({length:37},(_,i)=>point(x,y,5*i,r)))
    for(let n=0;n<=180;n+=5){
      line(...point(x,y,n,r),...point(x,y,n,r-(n%30?5:10)),1)
      if(n%30===0){
        const [tx,ty]=point(x,y,n,r+9)
        label(tx-8,ty+(n===0||n===180?16:0),n,10)
      }
    }
    line(x,y,...point(x,y,0,r),2.4)
    line(x,y,...point(x,y,a,r),2.4)
    alt='Rapporteur avec zéro à droite. Le premier côté est sur zéro. Le second atteint la '+a/5+'e graduation après zéro. Un intervalle vaut 5 degrés.'
  } else if(kind==='m3-polygon') {
    const sin=Math.sin(b*Math.PI/180),cos=Math.cos(b*Math.PI/180)
    const pts=polygons3[a].map(([x,y])=>[150+x*cos-y*sin,66+x*sin+y*cos])
    path([...pts,pts[0]],2)
    pts.forEach(([x,y],i)=>label(x+(x>150?4:-10),y+(y>66?13:-5),'ABCDEF'[i],11))
    alt='Figure à '+propertyText[a]+'.'
  } else if(kind==='m3-lines') {
    const vectors=[[1,0],[1,-1],[0,-1]]
    const [dx,dy]=vectors[a], [ex,ey]=vectors[b]
    function segment(x,y,u,v,mark) {
      line(x-u*48,y-v*48,x+u*48,y+v*48,2)
      label(x+u*48+6,y+v*48-3,mark)
    }
    segment(124,65,dx,dy,'d')
    segment(b===a?171:124,b===a?82:65,ex,ey,'e')
    alt='La droite d '+['est horizontale','monte d’une case par case vers la droite','est verticale'][a]+
      '. La droite e '+['est horizontale','monte d’une case par case vers la droite','est verticale'][b]+'.'
  } else if(kind==='m3-circles') {
    const x=150,y=64,r=43
    circle(x,y,r)
    line(x-r,y,x+r,y)
    line(...point(x,y,35,r),...point(x,y,145,r))
    for(const [u,v,id] of [[x,y,'O'],[x-r,y,'A'],[x+r,y,'B'],[...point(x,y,145,r),'C'],[...point(x,y,35,r),'D']]){
      line(u-2,v,u+2,v,2)
      label(u+5,v-6,id)
    }
    alt='Cercle de centre O. A, O et B sont alignés. A et B sont sur le cercle aux extrémités opposées. C et D sont deux autres points du cercle réunis par un segment qui ne passe pas par O.'
  } else if(kind==='m3-reflect') {
    const x=93,y=113,cell=16
    const fit=(i,j)=>[x+cell*i,y-cell*j]
    for(let i=0;i<=6;i++) {
      line(...fit(i,0),...fit(i,6),.7)
      line(...fit(0,i),...fit(6,i),.7)
      label(x+i*cell-2,130,i,10)
      label(x-16,y-i*cell+4,i,10)
    }
    const axes=[[[3,0],[3,6]],[[0,3],[6,3]],[[0,0],[6,6]]]
    line(...fit(...axes[a][0]),...fit(...axes[a][1]),2.5)
    const [px,py]=fit(b,c)
    line(px-5,py,px+5,py,3);line(px,py-5,px,py+5,3);label(px+5,py-6,'P')
    alt='Quadrillage de 0 à 6, horizontal vers la droite, vertical vers le haut. Axe '+axisName[a]+
      (a===0?' en x = 3':a===1?' en y = 3':' par les points (0 ; 0) et (6 ; 6)')+'. P se trouve en ('+b+' ; '+c+').'
  } else if(kind==='m3-prism') {
    const p=[[86,97],[159,97],[120,34]],q=p.map(([x,y])=>[x+44,y-18])
    path([...p,p[0]],2);path([...q,q[0]],2)
    for(let i=0;i<3;i++) line(...p[i],...q[i],2)
    alt='Solide de deux faces triangulaires parallèles et identiques, reliées par trois faces rectangulaires.'
  } else if(kind==='m3-net') {
    const coords=nets3[a]
    for(const [i,j] of coords) rect(93+25*i,24+25*j,25,25)
    alt='Six carrés égaux, colonne puis ligne : '+coords.map(([i,j])=>'('+i+' ; '+j+')').join(', ')+'.'
  } else if(kind==='m3-boxnet') {
    const [w,h,d]=a
    const u=8,base=74,x=44
    let edge=x
    for(const side of [w,d,w,d]){
      rect(edge,base,u*side,u*h)
      edge+=u*side
    }
    for(const y of [base-u*d,base+u*h]) rect(x,y,u*w,u*d)
    label(x+5,base-3,w); label(x-18,base+u*h/2,h); label(x+u*w+6,base-6,d)
    alt='Patron schématique de quatre rectangles latéraux en bande, de largeurs '+[w,d,w,d].join(', ')+
      ' et de hauteur '+h+'. Deux rectangles de '+w+' par '+d+' sont accolés en haut et en bas du premier rectangle.'
  }
  return {items,alt}
}
