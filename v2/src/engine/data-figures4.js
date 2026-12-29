function graph([points,joined,xName,yName,xStep,yStep],{line,label}) {
  const x=value=>51+value/xStep*36
  const y=value=>106-value/yStep*14
  for(let i=0;i<=6;i++){
    line(x(i*xStep),106,x(i*xStep),21,i===0?1.5:.55)
    line(51,y(i*yStep),267,y(i*yStep),i===0?1.5:.55)
    label(x(i*xStep)-4,120,i*xStep,9)
    if(i) label(27,y(i*yStep)+3,i*yStep,9)
  }
  label(10,14,yName,10);label(194,134,xName,10)
  points.forEach(([a,b],i)=>{
    line(x(a)-2.5,y(b),x(a)+2.5,y(b),3.7)
    if(joined&&i){
      const [u,v]=points[i-1]
      line(x(u),y(v),x(a),y(b),1.6)
    }
  })
  return (joined?'Segment tracé':'Points discrets')+'. Axe horizontal : '+xName+', pas '+xStep+
    '. Axe vertical : '+yName+', pas '+yStep+'. Les deux axes commencent à zéro. '+points.map(([a,b])=>'('+a+' ; '+b+')').join(', ')+'.'
}
function histogram([bounds,counts,step],{line,label}) {
  const x=i=>47+57*i
  const y=value=>107-value/step*15
  for(let i=0;i<=5;i++){
    line(47,y(i*step),275,y(i*step),i===0?1.5:.55)
    label(26,y(i*step)+3,i*step,9)
  }
  line(47,32,47,107,1.5)
  label(8,21,'Effectif',10);label(208,134,'Durée (min)',10)
  bounds.forEach((value,i)=>label(x(i)-5,121,value,9))
  counts.forEach((value,i)=>{
    const left=x(i),right=x(i+1),top=y(value)
    line(left,107,left,top,1.4);line(left,top,right,top,1.4);line(right,top,right,107,1.4)
    for(let stripe=top+4;stripe<107;stripe+=6) line(left,stripe,right,stripe,.55)
  })
  return 'Histogramme de durées en minutes. L’axe des effectifs part de zéro, pas '+step+
    '. Intervalles de même amplitude, borne gauche incluse et borne droite exclue. '+
    counts.map((n,i)=>'['+bounds[i]+' ; '+bounds[i+1]+'[ : '+n).join(', ')+'.'
}
export function dataFigure4([kind,...values],drawing){
  if(kind==='c4data-graph') return graph(values,drawing)
  if(kind==='c4data-histogram') return histogram(values,drawing)
  return ''
}
