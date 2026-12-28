// Les mêmes données pilotent le dessin, son alternative textuelle et le PDF.
export function dataDrawing([kind,...values]){
  const items=[]
  const line=(x,y,x2,y2,weight=1)=>items.push({x,y,x2,y2,weight})
  const label=(x,y,value,size=12)=>items.push({x,y,value:String(value),size})
  const rect=(x,y,w,h)=>{
    line(x,y,x+w,y);line(x+w,y,x+w,y+h)
    line(x+w,y+h,x,y+h);line(x,y+h,x,y)
  }
  let alt=''
  if(kind==='c3data-table'){
    const [headers,rows]=values
    const width=272/headers.length,step=22,x=14,y=9
    for(let i=0;i<=headers.length;i++) line(x+i*width,y,x+i*width,y+step*(rows.length+1),.8)
    for(let i=0;i<=rows.length+1;i++) line(x,y+i*step,x+272,y+i*step,.8)
    ;[headers,...rows].forEach((row,i)=>row.forEach((value,k)=>label(x+k*width+6,y+(i+.66)*step,value??'?',i===0?10:12)))
    alt='Tableau. '+rows.map(row=>row.map((value,i)=>headers[i]+' : '+(value??'à compléter')).join(', ')).join('. ')+'.'
  }else if(kind==='c3data-chart'){
    const [form,categories,amounts,step,unit]=values
    const y=n=>108-n/step*15
    const x=i=>76+61*i
    for(let tick=0;tick<=5;tick++){
      line(42,y(tick*step),270,y(tick*step),tick===0?1.4:.55)
      label(18,y(tick*step)+4,tick*step,10)
    }
    line(42,32,42,108,1.4)
    label(44,23,unit,10)
    for(const [i,n] of amounts.entries()){
      label(x(i)-10,125,categories[i],11)
      if(form==='barres'){
        rect(x(i)-11,y(n),22,108-y(n))
        for(let top=y(n)+4;top<108;top+=4) line(x(i)-11,top,x(i)+11,top,.65)
      }else{
        line(x(i)-2,y(n),x(i)+2,y(n),3.7)
        if(form==='courbe'&&i>0) line(x(i-1),y(amounts[i-1]),x(i),y(n),1.6)
      }
    }
    alt=(form==='courbe'?'Courbe':'Graphique en '+form)+'. Axe vertical en '+unit+' gradué de '+step+' en '+step+' à partir de zéro. '+
      categories.map((name,i)=>name+' : '+amounts[i]+' '+unit).join(', ')+'.'
  }else if(kind==='c3data-pie'){
    const [counts,labels]=values
    const total=counts.reduce((sum,n)=>sum+n,0),x=150,y=66,r=51
    const point=(ratio,radius)=>[x+radius*Math.sin(2*Math.PI*ratio),y-radius*Math.cos(2*Math.PI*ratio)]
    for(let i=0;i<96;i++) line(...point(i/96,r),...point((i+1)/96,r),1.2)
    for(let i=0;i<total;i++) line(...point(i/total,r-4),...point(i/total,r+5),.8)
    let offset=0
    for(const [i,n] of counts.entries()){
      line(x,y,...point(offset/total,r),1.2)
      const [tx,ty]=point((offset+n/2)/total,r*.66)
      label(tx-4,ty+4,labels[i],13)
      offset+=n
    }
    alt='Diagramme circulaire divisé en '+total+' parts égales par les graduations. '+
      labels.map((name,i)=>name+' occupe '+counts[i]+' parts').join(', ')+'.'
  }else if(kind==='c3data-grid'){
    const [start,target,blocked]=values
    for(let pos=1;pos<=16;pos++){
      const i=pos-1,x=84+32*(i%4),y=3+32*Math.floor(i/4)
      rect(x,y,32,32)
      label(x+3,y+13,pos,10)
      if(pos===start) label(x+18,y+25,'D',11)
      if(pos===target) label(x+18,y+25,'A',11)
      if(blocked.includes(pos)) label(x+17,y+25,'X',12)
    }
    alt='Quadrillage de quatre lignes et quatre colonnes. Cases numérotées de 1 à 16, de gauche à droite puis de haut en bas. Départ : '+start+'.'+
      (target===null?'':' Arrivée : '+target+'.')+(blocked.length?' Cases interdites : '+blocked.join(', ')+'.':'')
  }
  return {items,alt}
}
