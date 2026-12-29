import { dataModels4,dataTopic4 } from '../content/data4.js'

const total=values=>values.reduce((sum,value)=>sum+value,0)
const yes=value=>value?'oui':'non'
const names=['A','B','C','D']
const table=(headers,rows)=>['c3data-table',headers,rows]
function exercise(prompt,answer,explanation,input,format='number',figure){
  return {prompt,answer:String(answer),explanation,type:figure?'visual':'problem',
    key:figure?[prompt,figure]:undefined,data:{input,format,...(figure&&{figure})}}
}
const introduction='Les valeurs suivantes donnent le nombre de points marqués à chacun des essais : '
function series(i,level){
  const values=Array.from({length:5+i%2+2*level},(_,j)=>(i*(j+2)+j*j+level*3)%23)
  return [values.at(-1),...values.slice(0,-1)]
}
function counts(i,level){
  return [1+i%4,1+(i+level)%5,1+Math.floor(i/3)%5,1+(i+Math.floor(i/4))%4]
}
function fractions(n,d){return n+'/'+d}
function sequence(i,count){
  return Array.from({length:count},(_,j)=>names[(i+2*j+j*j)%names.length])
}
function linearData(i,level,grade){
  const discrete=grade==='5e'||i%2===0
  const xStep=level===0?1:1+i%3, slope=1+(i+level)%4
  const yStep=slope*xStep
  const offset=i%3===0?0:yStep
  const points=[0,1,2,3,4,5].map(k=>[k*xStep,slope*k*xStep+offset])
  return {discrete,xStep,yStep,points,slope,offset}
}
const equalitySign=(a,b)=>a<b?'<':a>b?'>':'='

const models={
  tally(i,level){
    const sequenceValues=sequence(i,7+(i+level)%7).map((value,j)=>j%3===0?names[(i+j+level)%4]:value)
    const category=names[(i+level)%4],n=sequenceValues.filter(value=>value===category).length
    return exercise('Des bacs sont repérés par A, B, C et D. Voici la suite des bacs visités : '+sequenceValues.join(', ')+
      '. Quel effectif faut-il inscrire en face de '+category+' dans le tableau ?',n,
      'Compte chaque apparition de '+category+' une seule fois. On obtient '+n+'.',[sequenceValues,category])
  },
  frequency(i,level){
    const values=counts(i,level),index=(i+level)%4,sum=total(values),selected=values[index]
    const rows=names.map((name,j)=>[name,values[j]])
    return exercise('Des cartes portent les lettres A, B, C ou D. Quelle est la fréquence de la lettre '+names[index]+
      ' ? Donne une valeur exacte (fraction, décimal ou pourcentage).',fractions(selected,sum),
      'On compte '+selected+' cartes '+names[index]+' sur '+sum+' cartes au total.',[values,index],
      'probability',table(['Lettre','Effectif'],rows))
  },
  mean(i,level){
    const raw=series(i,level),remainder=total(raw)%raw.length
    const values=[raw[0]+(raw.length-remainder)%raw.length,...raw.slice(1)]
    const sum=total(values)
    return exercise(introduction+values.join(', ')+'. Combien de points a-t-on marqués par essai en moyenne ?',sum/values.length,
      'La somme vaut '+sum+'. La moyenne vaut '+sum+' ÷ '+values.length+' = '+sum/values.length+'.',[values])
  },
  readChart(i,level){
    const step=[1,2,5][level],values=counts(i,level).map(n=>n*step),index=i%4,next=(index+1+i%3)%4
    const diff=i%2===1, answer=diff?Math.abs(values[index]-values[next]):values[index]
    return exercise('Le diagramme donne le nombre de visiteurs dans quatre salles. '+(diff?
      'Quel est l’écart entre les effectifs des salles '+names[index]+' et '+names[next]+' ?':
      'Combien de visiteurs sont représentés dans la salle '+names[index]+' ?'),answer,
      'Chaque graduation représente '+step+' visiteur'+(step===1?'':'s')+'. '+(diff?
        'On lit '+values[index]+' et '+values[next]+', puis on calcule leur écart.':'La lecture donne '+answer+'.'),
      [values,step,index,diff?next:null],'number',['c3data-chart','barres',names,values,step,'visiteurs'])
  },
  pie(i,level){
    const values=counts(i,level).slice(0,3),sum=total(values),index=i%3,other=(index+1)%3
    const both=level===2,n=values[index]+(both?values[other]:0), factor=2+i%8
    return exercise('Le diagramme répartit '+(sum*factor)+' badges entre trois boîtes. Chaque petite graduation marque une part égale. Combien de badges sont dans la boîte '+names[index]+
      (both?' et la boîte '+names[other]+' réunies':'')+' ?',n*factor,
      'Le disque comporte '+sum+' parts égales. Chaque part vaut '+(sum*factor)+' ÷ '+sum+' = '+factor+
      ' badges. Les boîtes demandées représentent '+n+' part(s).',[values,index,both?other:null,sum*factor],
      'number',['c3data-pie',values,names.slice(0,3)])
  },
  median(i,level){
    const values=series(i,level),ordered=values.toSorted((a,b)=>a-b),mid=Math.floor(values.length/2)
    const pair=values.length%2===0, answer=pair?(ordered[mid-1]+ordered[mid])/2:ordered[mid]
    return exercise(introduction+values.join(', ')+'. Calcule la médiane de ces résultats.',answer,
      'Série triée : '+ordered.join(', ')+'. '+(pair?'On fait la moyenne des deux valeurs centrales.':'On prend la valeur centrale.'),[values])
  },
  range(i,level){
    const values=series(i,level),max=Math.max(...values),min=Math.min(...values)
    return exercise(introduction+values.join(', ')+'. Quelle est l’étendue de la série ?',max-min,
      'On enlève le minimum au maximum : '+max+' − '+min+' = '+(max-min)+'.',[values])
  },
  histogram(i,level){
    const step=[1,2,4][level],width=2+(i%3)*2,start=i%(level+2)*width
    const values=counts(i,level).map(n=>n*step),bounds=Array.from({length:5},(_,j)=>start+j*width)
    const index=i%4,combine=level===2&&index<3,right=index+(combine?2:1)
    const expected=total(values.slice(index,right))
    return exercise('Le graphique représente des durées de lecture. Combien de durées sont supérieures ou égales à '+
      bounds[index]+' min et strictement inférieures à '+bounds[right]+' min ?',expected,
      'Lis l’effectif '+(combine?'des deux intervalles contigus, puis additionne.':'de l’intervalle demandé.'),[bounds,values,step,index,right],
      'number',['c4data-histogram',bounds,values,step])
  },
  chance(i,level){
    const size=[4,5,6,8,10,12,20][i%7],wanted=(i+level)% (size+1)
    return exercise('On tire au hasard un jeton parmi '+size+' jetons numérotés de 1 à '+size+
      ', identiques au toucher. Quelle est la probabilité d’obtenir un numéro inférieur ou égal à '+wanted+
      ' ? Donne une valeur exacte.',fractions(wanted,size),
      'On compte '+wanted+' numéros qui conviennent parmi '+size+' jetons équiprobables.',[size,wanted],'probability')
  },
  wordChance(i,level){
    const denominator=3+i%11+level*3
    return exercise('Une règle de jeu dit : « une chance sur '+denominator+' de gagner ». Écris cette probabilité sous l’une de ses formes exactes.',
      '1/'+denominator,'Une chance sur '+denominator+' signifie une issue favorable parmi '+denominator+' issues de même chance.',
      [denominator],'probability')
  },
  event(i,level){
    const size=5+i%9, wanted=1+(i+level)%(size-1),sort=(i+level)%3
    const kind=['une expérience aléatoire','une issue unique','un événement formé de plusieurs issues'][sort]
    const options=['tirer un billet et lire son numéro','obtenir le numéro '+wanted,'obtenir un numéro inférieur ou égal à '+(wanted+1)]
    const shift=i%2,choices=[...options.slice(shift),...options.slice(0,shift)]
    return exercise('Une boîte contient des billets numérotés de 1 à '+size+'. On tire un billet au hasard. Quel choix désigne '+kind+
      ' dans la liste ? A. '+choices[0]+'. B. '+choices[1]+'. C. '+choices[2]+'. Réponds par la lettre.',
      'ABC'[(sort-shift+3)%3],['L’expérience est l’action effectuée avec un résultat incertain.','Une issue est un résultat précis parmi les possibles.','Cet événement regroupe plusieurs résultats possibles.'][sort],
      [sort,shift],'text')
  },
  scale(i,level){
    const size=4+i%9, low=1+(i+level)%(size-2),high=low+1
    const labels=['impossible','rare','fréquent','certain'], shift=i%4
    const order=[...labels.slice(shift),...labels.slice(0,shift)]
    const meanings={impossible:'tirer un numéro supérieur à '+size,rare:'tirer un numéro inférieur ou égal à '+low,
      'fréquent':'tirer un numéro inférieur ou égal à '+high,certain:'tirer un numéro inférieur ou égal à '+size}
    const answer=labels.map(name=>'ABCD'[order.indexOf(name)]).join(' ; ')
    return exercise('On tire un jeton au hasard parmi '+size+' jetons équiprobables numérotés de 1 à '+size+
      '. Classe les événements du moins probable au plus probable. Écris les lettres séparées par des points-virgules. '+
      order.map((name,j)=>'ABCD'[j]+'. '+meanings[name]).join(' ; ')+'.',answer,
      'Dans l’ordre, les nombres d’issues favorables sont 0, '+low+', '+high+' et '+size+'.',
      [size,low,high,shift],'text-list')
  },
  opposite(i,level){
    const size=[8,10,12,20,25][i%5],count=(i+level)%(size+1)
    return exercise('Dans un jeu, la probabilité de gagner vaut '+fractions(count,size)+
      '. Le seul autre résultat est de perdre. Quelle est la probabilité de perdre ?',fractions(size-count,size),
      'Gagner et perdre sont deux événements contraires. On calcule 1 − '+fractions(count,size)+'.',[size,count],'probability')
  },
  doubleDraw(i,level){
    const blue=1+i%4,yellow=1+(i+level)%3+level,size=blue+yellow
    const withReplacement=level<2||i%2===0, ask=(i+level)%3
    const n=ask===0?blue*(blue-(withReplacement?0:1)):ask===1?2*blue*yellow:yellow*(yellow-(withReplacement?0:1))
    const d=size*(size-(withReplacement?0:1))
    const goal=['deux jetons bleus','deux jetons de couleurs différentes','deux jetons jaunes'][ask]
    return exercise('Un sac contient '+blue+' jeton(s) bleu(s) et '+yellow+' jeton(s) jaune(s), identiques au toucher. On tire un jeton au hasard, '+
      (withReplacement?'on le remet dans le sac':'on le garde hors du sac')+', on mélange puis on tire à nouveau. Quelle est la probabilité d’obtenir '+goal+' ?',fractions(n,d),
      'On compte '+n+' couples de jetons favorables parmi '+d+' couples ordonnés équiprobables. '+(withReplacement?'Au deuxième tirage, tous les jetons sont à nouveau possibles.':'Au deuxième tirage, le premier jeton est exclu.'),
      [blue,yellow,withReplacement,ask],'probability')
  },
  observed(i,level){
    const size=[4,6,8,10][i%4], trials=size*(10+i+level*12),target=trials/size, result=target+(i+level)%7-3
    return exercise('Un dé équilibré possède '+size+' faces numérotées. Sur '+trials+' lancers simulés, la face 1 est apparue '+result+
      ' fois. Compare la fréquence observée à la probabilité théorique en écrivant <, = ou >.',equalitySign(result,target),
      'On compare '+fractions(result,trials)+' à 1/'+size+', soit '+fractions(target,trials)+
      '. Une fréquence observée peut différer de la probabilité théorique.',[size,trials,result],'text')
  },
  fourth(i,level){
    const a=2+i%7,b=2+(i+level)%8,c=11+i%11
    return exercise('Chaque boîte contient le même nombre de feutres. '+a+' boîtes contiennent '+a*b+' feutres. Combien de feutres contiennent '+c+
      ' boîtes ?',c*b,'Une boîte contient '+a*b+' ÷ '+a+' = '+b+' feutres. On multiplie par '+c+'.',[a,a*b,c],
      'number',table(['Boîtes','Feutres'],[[a,a*b],[c,null]]))
  },
  classify(i,level,grade){
    const data=linearData(i,level,grade),{points,xStep,yStep,slope,offset}=data
    const visual=i%2===0, study=visual?points:points.slice(0,4)
    return exercise('Les valeurs représentent le prix payé selon le nombre de places achetées. Pour ce tarif, le prix est-il proportionnel au nombre de places ? Réponds oui ou non.',
      yes(offset===0),offset===0?'On multiplie chaque nombre de places par '+slope+' pour obtenir le prix en euros.':
        'Pour zéro place, le prix indiqué est '+offset+' €. Un prix proportionnel serait nul.',[study],
      'text',visual?['c4data-graph',points,false,'Places','Prix (€)',xStep,yStep]:table(['Places','Prix (€)'],study))
  },
  table(i,level,grade){
    const {points,slope,offset}=linearData(i,level,grade)
    const k=1+(i+level)%5,[x,y]=points[k], reverse=level>0&&i%2===1
    const rows=points.filter((_,index)=>index%2===0||index===k)
      .map(([a,b])=>a!==x||reverse?[a,b]:[a,null])
    const prompt=reverse?'Combien de sachets correspondent à '+y+' billes ?':
      'Pour '+x+' '+(x===1?'sachet':'sachets')+', calcule le nombre de billes. Il y a '+slope+' billes dans chaque sachet et '+offset+' billes hors des sachets.'
    return exercise('Le tableau indique le nombre total de billes. '+prompt,reverse?x:y,reverse?
      'On recherche '+y+' dans la colonne Billes, puis on lit '+x+' dans la même ligne.':
      'La formule donne '+slope+' × '+x+' + '+offset+' = '+y+'.',[points,k,reverse],
      'number',table(['Sachets','Billes'],rows))
  },
  graph(i,level,grade){
    const {points,discrete,xStep,yStep}=linearData(i,level,grade)
    const p=(i+level)%points.length,[x,y]=points[p], reverse=level>0&&i%2===0
    const graphSpec=['c4data-graph',points,!discrete,discrete?'Lots':'Temps (min)',discrete?'Masse (kg)':'Distance (m)',xStep,yStep]
    const prompt=discrete?(reverse?'Combien de lots correspondent à une masse de '+y+' kg ?':'Quelle masse, en kg, est indiquée pour '+x+' '+(x===1?'lot':'lots')+' ?'):
      (reverse?'À quel instant, en minutes, la distance vaut-elle '+y+' m sur la portion représentée ?':
        'Quelle est la distance à la balise de référence, en mètres, après '+x+' min ?')
    return exercise(prompt,reverse?x:y,'Le graphique donne le point ('+x+' ; '+y+'). '+(reverse?'Lis son abscisse.':'Lis son ordonnée.'),
      [points,p,reverse],'number',graphSpec)
  },
  formula(i,level,grade){
    const coefficient=2+i%8, offset=grade==='3e'&&i%2?0:(i+level)%6
    const choices=[coefficient+' × x + '+offset,coefficient+' + x × '+offset,coefficient+' × x + '+(offset+1)]
    if(coefficient===offset) choices[1]=coefficient+' + x × '+(offset+2)
    const shift=(i+level)%3,ordered=[...choices.slice(shift),...choices.slice(0,shift)]
    const display=ordered.map((value,j)=>'ABC'[j]+'. '+value).join(' ; ')
    return exercise('Un trajet coûte '+offset+' € de prise en charge puis '+coefficient+' € par kilomètre. La lettre x désigne la distance parcourue, en km. Quelle formule donne le prix ? Réponds par la lettre. '+display+'.',
      'ABC'[(3-shift)%3],'On multiplie la distance par '+coefficient+' puis on ajoute le prix fixe de '+offset+' €.',
      [coefficient,offset,shift],'text')
  },
  affine(i,level){
    const a=([1,2,3,4][i%4])*(level>0&&i%2===0?-1:1),b=i%3===0?0:(i%7-3)||1
    const x=(i+level)%11-5,y=a*x+b
    const equation='f(x) = '+a+' × x'+(b<0?' − '+(-b):' + '+b)
    const ask=i%3===1?'antecedent':i%3===2&&level>0?'coefficient':'image'
    const prompt={image:'Quelle est l’image de '+x+' par f ?',antecedent:'Quel est l’antécédent de '+y+' par f ?',
      coefficient:'Quelle est l’ordonnée à l’origine de sa droite représentative ?'}[ask]
    return exercise(equation+'. '+prompt,{image:y,antecedent:x,coefficient:b}[ask],
      ask==='coefficient'?'L’ordonnée à l’origine vaut f(0) = '+b+'.':'Pour x = '+x+', le calcul '+a+' × ('+x+') + ('+b+') donne '+y+'.',
      [a,b,x,y,ask],'signed-ratio')
  },
  change(i,level){
    const percent=1+(i+level*9)%47, increase=i%2===0,value=100+(increase?percent:-percent)
    const reverse=level===2&&i%3===0
    return exercise(reverse?
      'Un prix est multiplié par '+(value/100).toLocaleString('fr-FR')+'. Quel est le pourcentage '+(increase?'d’augmentation':'de diminution')+' ? Écris le signe %.':
      'Quel coefficient multiplicateur permet de '+(increase?'augmenter':'diminuer')+' un prix de '+percent+' % ?',
      reverse?fractions(percent,100):fractions(value,100),
      'Le coefficient vaut 1 '+(increase?'+':'−')+' '+percent+'/100, soit '+(value/100).toLocaleString('fr-FR')+'.',
      [percent,increase,reverse],reverse?'probability':'signed-ratio')
  },
  program(i,level){
    const start=1+i%12, add=2+(i+level)%7, factor=2+(i+level)%4
    const first=(i+level)%2===0, askInput=i%5===0,answer=first?(start+add)*factor:start*factor+add
    return exercise('Un programme lit le nombre '+start+' puis affiche '+(first?'(nombre + '+add+') × '+factor:'nombre × '+factor+' + '+add)+
      '. Quel est le nombre '+(askInput?'donné en entrée':'affiché en sortie')+' ?',askInput?start:answer,
      askInput?'L’entrée est le nombre lu avant le calcul.':'Le calcul donne '+answer+'.',[start,add,factor,first,askInput])
  },
  blocks(i,level){
    const a=2+i%6,b=2+(i+level)%7,shift=i%3
    const variants=['produit(somme(x, '+a+'), '+b+')','somme(produit(x, '+b+'), '+a+')',
      'somme(x, produit('+a+', '+b+'))']
    const options=[...variants.slice(shift),...variants.slice(0,shift)]
    return exercise('Un bloc somme(u, v) ajoute ses deux entrées. Un bloc produit(u, v) les multiplie. Quel bloc calcule (x + '+a+
      ') × '+b+' pour toute entrée x ? A. '+options[0]+' ; B. '+options[1]+' ; C. '+options[2]+'. Réponds par la lettre.',
      'ABC'[(3-shift)%3],'Le bloc somme est à l’intérieur du bloc produit. Il calcule la parenthèse en premier.',[a,b,shift],'text')
  },
  route(i,level){
    const starts=[2,3,14,15,5,8,9,12], start=starts[i%starts.length], direction=start%4<=2&&start%4!==0?'E':'O'
    const vertical=start<9?'S':'N', times=start<5||start>12?1+(i+level)%3:1+(i+level)%2
    const steps=level===0?1:2
    const row=((start-1)>>2)+(vertical==='S'?times:-times),column=(start-1)%4+(direction==='E'?steps:-steps)
    const target=4*row+column+1, fixed=level<2
    const canonical=[...Array(steps).fill(direction),...Array(times).fill(vertical)].join(' ; ')
    const blocked=fixed||i%2===0?[]:[start+(vertical==='S'?4:-4)]
    const description='N, E, S et O font avancer d’une case vers le nord, l’est, le sud ou l’ouest. '
    if(fixed) return exercise(description+'Depuis '+start+', avance '+steps+' fois vers '+direction+', puis répète l’instruction '+vertical+' '+times+
      ' fois. Dans quelle case arrives-tu ?',target,'On exécute '+canonical+'. On atteint la case '+target+'.',
      [start,direction,steps,vertical,times],'number',['c3data-grid',start,null,[]])
    return exercise(description+'Va de '+start+' à '+target+' en '+(steps+times)+' déplacements'+(blocked.length?', sans passer par la case '+blocked[0]:'')+
      '. Sépare les instructions par des points-virgules.',canonical,
      'Un trajet possible est '+canonical+'. Tout trajet de la longueur demandée qui respecte les mêmes contraintes convient.',
      [start,target,steps+times,blocked],'path',['c3data-grid',start,target,blocked])
  },
  branch(i,level){
    const limit=2+(i+level)%11,x=limit+(i%5-2),a=2+i%6,b=1+(i+level)%7, include=i%2===0
    const accepted=include?x>=limit:x>limit
    return exercise('Au clic, le programme lit '+x+' dans la variable x. Si x est '+(include?'supérieur ou égal':'strictement supérieur')+' à '+limit+
      ', il affiche x + '+a+'. Sinon, il affiche x − '+b+'. Que montre l’écran ?',accepted?x+a:x-b,
      'La condition est '+(accepted?'vraie : on ajoute '+a+'.':'fausse : on soustrait '+b+'.'),[limit,x,a,b,include])
  },
  stop(i,level){
    const start=2+i%15, step=1+(i+level)%6,limit=start+(i%7-1)*(level+2)
    const repeats=Math.max(0,Math.ceil((limit-start)/step)),askCount=i%2===0
    return exercise('La variable x vaut '+start+'. Tant que x est strictement inférieur à '+limit+
      ', le programme ajoute '+step+' à x. '+(askCount?'Combien de fois l’addition est-elle exécutée ?':'Quelle est la valeur finale de x ?'),
      askCount?repeats:start+repeats*step,
      repeats===0?'Le test est faux dès le départ. La boucle ne s’exécute pas.':
        'Après '+repeats+' ajout(s), x vaut '+(start+repeats*step)+'. Le test devient faux et la boucle s’arrête.',
      [start,limit,step,askCount])
  },
}
export function dataBank4(id,grade,level){
  const topic=dataTopic4(id),seen=new Set(),rows=[]
  const families=dataModels4(topic,grade)
  for(let tier=0;tier<=level;tier++) for(const [model] of families) for(let i=0;i<14;i++){
    const q=models[model](i+tier*17,tier,grade)
    const signature=JSON.stringify(q.key??q.prompt)
    if(seen.has(signature)) continue
    seen.add(signature)
    if(tier===level) rows.push({...q,data:{...q.data,model}})
  }
  return rows
}
