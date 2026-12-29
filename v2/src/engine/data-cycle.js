import { dataTopic4 } from '../content/data4.js'
import { dataBank4 } from './data4.js'
import { dataModels,dataTopic } from '../content/data-cycle.js'

const sign=(a,b)=>a<b?'<':a>b?'>':'='
const labels=['Lun.','Mar.','Mer.','Jeu.']
const dayNames=['lundi','mardi','mercredi','jeudi']
const directions=['N','E','S','O']
const moves={N:[0,-1],E:[1,0],S:[0,1],O:[-1,0]}
const yes=(value)=>value?'oui':'non'
const counters=(count,color)=>count+(count===1?' jeton ':' jetons ')+color+(count===1?'':'s')

function entry(prompt,answer,explanation,input,settings={}){
  const {type='free',...data}=settings
  return {prompt,answer:String(answer),explanation,type,
    key:data.figure?[prompt,data.figure]:undefined,data:{input,format:'number',...data}}
}
function read(prompt,answer,explanation,input,figure,type='visual'){
  return entry(prompt,answer,explanation,input,{figure,type})
}
function word(prompt,answer,explanation,input,settings={}){
  return entry(prompt,answer,explanation,input,{format:'text',...settings})
}
function values(i){
  return [2+i%4,1+i%5,1+Math.floor(i/3)%5,1+(i+3)%5]
}
function bag(i){
  return [1+i%4,1+Math.floor(i/3)%5]
}
function probability(a,b){return a+(a===1?' chance':' chances')+' sur '+b}

export function follow(start,tokens,blocked=[]){
  let x=(start-1)%4,y=Math.floor((start-1)/4)
  for(const token of tokens){
    if(!Object.hasOwn(moves,token)) return null
    const shift=moves[token]
    x+=shift[0];y+=shift[1]
    if(x<0||x>=4||y<0||y>=4||blocked.includes(4*y+x+1)) return null
  }
  return 4*y+x+1
}
export function readMoves(text){
  const aliases={n:'N',nord:'N',e:'E',est:'E',s:'S',sud:'S',o:'O',ouest:'O'}
  const tokens=text.trim().toLowerCase().split(/[\s;,]+/)
  if(tokens.length>8||tokens.some(token=>!Object.hasOwn(aliases,token))) return null
  return tokens.map(token=>aliases[token])
}

const models={
  table(i,level,grade){
    const v=values(i),two=level>0,days=['Lundi','Mardi','Mercredi','Jeudi']
    const index=i%4,second=(index+1+i%3)%4
    const quantities=v.map(n=>n*(level+2)),other=v.map((n,k)=>2*n+k+2)
    const headers=two?['Jour','Bac A','Bac B']:['Jour','Bac A']
    const rows=days.map((day,k)=>two?[day,quantities[k],other[k]]:[day,quantities[k]])
    const figure=['c3data-table',headers,rows]
    const intro='Le tableau donne le nombre de plants installés chaque jour dans chaque bac.'
    const day=days[index].toLowerCase(),next=days[second].toLowerCase()
    if(grade==='6e'||level===0&&i%2===0){
      const col=two&&i%2?2:1,answer=rows[index][col]
      return read(intro+' Combien de plants le bac '+(col===1?'A':'B')+' compte-t-il '+day+' ?',
        answer,'La ligne '+days[index]+' et la colonne '+headers[col]+' donnent '+answer+' plants.',
        [rows,index,col,'read'],figure)
    }
    if(two&&level===2){
      const sumA=quantities[index]+other[index],sumB=quantities[second]+other[second]
      return read(intro+' De combien le total des deux bacs diffère-t-il entre '+day+' et '+next+' ?',
        Math.abs(sumA-sumB),day+' : '+quantities[index]+' + '+other[index]+' = '+sumA+
        ' plants. '+next+' : '+quantities[second]+' + '+other[second]+' = '+sumB+' plants. On calcule l’écart entre ces deux totaux.',
        [rows,index,second,'gap'],figure,'problem')
    }
    return read(intro+' Combien de plants le bac A totalise-t-il pour '+day+' et '+next+' réunis ?',
      quantities[index]+quantities[second],`On additionne les deux valeurs de la colonne Bac A : ${quantities[index]} + ${quantities[second]} plants.`,
      [rows,index,second,'sum'],figure,'problem')
  },
  chart(i,level,grade){
    const form=['barres','courbe','points'][(i+level)%(grade==='6e'?2:3)],step=[1,2,5][level]
    const amounts=values(i).map(n=>n*step),index=i%4,second=(index+1+i%3)%4
    const figure=['c3data-chart',form,labels,amounts,step,'plants']
    if(grade==='6e'||i%2===0) return read(`Le graphique représente des comptages fictifs. Combien de plants ont été comptés ${dayNames[index]} ?`,
      amounts[index],`La graduation est ${step}. À la date demandée, on lit ${amounts[index]} plants.`,
      [amounts,index,second,'read'],figure)
    return read(`Quel est l’écart entre les comptages aux dates ${labels[index]} et ${labels[second]} ? Réponds en nombre de plants.`,
      Math.abs(amounts[index]-amounts[second]),
      `On relève ${amounts[index]} et ${amounts[second]} plants. On retire la plus petite valeur à la plus grande.`,
      [amounts,index,second,'gap'],figure,'problem')
  },
  pie(i,level,grade){
    const counts=[[2,2,4],[4,2,2],[3,3,2],[1,3,4]][(i+level)%4],names=['A','B','C']
    const index=i%3,other=(index+1+i%2)%3
    const multiplier=2+Math.floor(i/3)%5,total=8*multiplier
    const either=grade==='CM2'&&level===2&&i%2===1
    const answer=(counts[index]+(either?counts[other]:0))*multiplier
    return read(`Le disque représente ${total} objets répartis dans trois boîtes. Chaque graduation sépare deux parts égales. Combien y a-t-il d’objets dans la boîte ${names[index]}${either?' et la boîte '+names[other]+' réunies':''} ?`,
      answer,`Il y a 8 parts égales. Une part vaut ${total} ÷ 8 = ${multiplier}. ${either?'Les boîtes demandées occupent':'La boîte demandée occupe'} ${counts[index]+(either?counts[other]:0)} parts.`,
      [counts,index,either?other:null,total],['c3data-pie',counts,names],level===2?'problem':'visual')
  },
  tally(i,level,grade){
    const colors=['Bleu','Jaune','Rouge'],a=2+i%4,b=1+(i+level)%4,c=2+(i*3)%4
    const counts=[a,b,c],selected=i%3
    const sample=[]
    for(let count=0;count<Math.max(...counts);count++) for(let k=0;k<3;k++){
      const j=(i+k)%3
      if(count<counts[j]) sample.push(colors[j].toLowerCase())
    }
    const cells=colors.map((name,k)=>[name,level===0&&k!==selected?counts[k]:null])
    const figure=['c3data-table',['Couleur','Effectif'],cells]
    const intro='Relève les couleurs des jetons, un par un : '+sample.join(', ')+'.'
    if(level===0) return read(intro+' Complète la case manquante du tableau.',counts[selected],
      `On compte ${counts[selected]} jetons de couleur ${colors[selected].toLowerCase()}.`,
      [sample,selected,'one'],figure)
    const target=level===2&&grade!=='6e'?'pour préparer trois barres de même largeur':'pour compléter le tableau'
    return entry(intro+` Écris les trois effectifs, dans l’ordre bleu, jaune, rouge, ${target}. Sépare-les par des points-virgules.`,
      counts.join(' ; '),`En regroupant les jetons par couleur, on trouve ${a} bleus, ${b} jaunes et ${c} rouges. La somme est ${a+b+c}.`,
      [sample,selected,'all'],{figure,format:'list',type:'problem'})
  },
  filter(i,level){
    const base=5+i%6+3*level,threshold=base+1
    const rows=['A','B','C','D'].map((name,k)=>[name,base+(k+i)%4,...(level?[2+(k*2+i)%7]:[])])
    const above=i%2===0
    const leaves=level===0?0:3+level
    const answer=rows.filter(([,height,count])=>(above?height>threshold:height<=threshold)&&(!leaves||count>=leaves))
      .map(([name])=>name)
    const condition=leaves?` et dont le nombre de feuilles est au moins ${leaves}`:''
    const headers=['Plant','Hauteur (cm)',...(leaves?['Feuilles']:[])]
    return entry(`Le tableau présente un relevé fictif. Choisis les plants dont la hauteur est ${above?'strictement supérieure':'inférieure ou égale'} à ${threshold} cm${condition}. Sépare les lettres par des points-virgules. Écris « aucun » si rien ne convient.`,
      answer.join(' ; ')||'aucun',`Applique ${leaves?'les deux critères':'le critère'} à chaque ligne. ${answer.length?'Les plants retenus sont '+answer.join(', ')+'.':'Aucun plant ne satisfait la sélection.'}`,
      [rows,threshold,above,leaves],{format:'set',figure:['c3data-table',headers,rows],type:'visual'})
  },
  survey(i,level){
    if(i%2===0){
      const [object,unit]=[['tiges','cm'],['galets','g'],['rubans','mm']][(i+level)%3]
      const count=3+i%5,bad=1+i%3,good='Dans chaque lot, sélectionner '+count+' '+object+' sans regarder leur taille, puis mesurer avec la même unité.'
      const cases=[good,`Mesurer seulement les ${bad} plus grands éléments de chaque lot.`,'Changer de méthode de mesure d’un lot à l’autre.']
      const shift=(i+level)%3,choices=[...cases.slice(shift),...cases.slice(0,shift)]
      const answer='ABC'[choices.indexOf(good)]
      return word(`Pour comparer deux lots de ${object} avec des mesures en ${unit}, quel protocole choisir ? A. ${choices[0]} B. ${choices[1]} C. ${choices[2]} Réponds par la lettre.`,
        answer,'On conserve les mêmes conditions de mesure et on évite de ne sélectionner que les plus grands.',
        [choices,good,'plan'])
    }
    const n=7+i%13,other=4+i%7,unit=level===0?'cm':level===1?'mm':'g'
    const name=unit==='g'?'Masse':'Longueur',headers=['Objet',name+' ('+unit+')']
    const rows=[['A',other],['B',null],['C',other+4]]
    return read(`Le relevé indique ${n} ${unit} pour l’objet B. Quel nombre faut-il inscrire dans le tableau ?`,
      n,`Écris ${n} dans la ligne B. L’unité ${unit} est déjà indiquée dans l’en-tête.`,
      [rows,n,unit,'record'],['c3data-table',headers,rows])
  },
  random(i,level){
    const choices=[
      ['Lancer un dé équilibré et lire la face du dessus.','Lire le dernier chiffre de 249.','Le dé peut tomber sur plusieurs faces.'],
      ['Tirer à l’aveugle un jeton d’un sac contenant plusieurs couleurs.','Compter les roues d’un vélo intact.','La couleur est inconnue avant le tirage.'],
      ['Lancer une pièce équilibrée et regarder le côté du dessus.','Calculer 7 + 4.','Pile et face sont tous deux possibles.'],
      ['Choisir au hasard une carte dans un jeu mélangé.','Trouver le jour qui suit le lundi.','Plusieurs cartes peuvent être tirées.'],
      ['Faire tourner une roue équilibrée avec plusieurs secteurs.','Compter les côtés d’un carré.','La roue peut s’arrêter dans des secteurs différents.'],
      ['Prendre au hasard un billet parmi des billets numérotés de 1 à 8.','Lire le premier chiffre du nombre 82.','Le numéro tiré n’est pas fixé avant le tirage.'],
    ]
    const [uncertain,certain,reason]=choices[(i+2*level)%choices.length],swapped=i%2===0
    const order=swapped?[certain,uncertain]:[uncertain,certain]
    return word(`Dans quelle situation le résultat dépend-il du hasard ? A. ${order[0]} B. ${order[1]} Réponds A ou B.`,
      swapped?'B':'A',reason,[swapped,uncertain,certain])
  },
  outcomes(i,level,grade){
    const names=['bleu','jaune','rouge','vert']
    if(grade==='CM2'&&i%2===1){
      const size=[4,6,8][level],threshold=2+i%3
      const filter=i%4===1?'pair':'superieur'
      const faces=Array.from({length:size},(_,j)=>j+1)
      const result=faces.filter(n=>filter==='pair'?n%2===0:n>threshold)
      const clause=filter==='pair'?'est pair':'est strictement supérieur à '+threshold
      return entry(`Un dé équilibré porte les nombres de 1 à ${size}. Quels sont tous les résultats où le nombre ${clause} ? Sépare-les par des points-virgules. Écris « aucun » si rien ne convient.`,
        result.join(' ; ')||'aucun',result.length
          ? `Les ${size} faces sont possibles. En gardant celles où le nombre ${clause}, il reste : ${result.join(', ')}.`
          : `Même la plus grande face, ${size}, ne satisfait pas le critère.`,
        [faces,filter,threshold],{format:'set'})
    }
    const counts=names.map((_,k)=>((i+level)>>(k%3))%3)
    counts[(i+level)%4]=1+i%3
    const present=names.filter((_,k)=>counts[k]>0)
    const description=counts.map((n,k)=>n+' de couleur '+names[k]).join(', ')
    return entry(`Le sac contient les jetons suivants : ${description}. Quelles couleurs peuvent sortir si on tire un jeton ? Sépare-les par des points-virgules.`,
      present.join(' ; '),'Seules les couleurs présentes dans le sac peuvent sortir : '+present.join(', ')+'.',
      [names,counts],{format:'set'})
  },
  likelihood(i,level,grade){
    const [x,y]=bag(i)
    if(i%3===0){
      const tied=(i+level)%2===0,b=tied?x:x+2
      return word(`Le sac contient ${counters(x,'bleu')} et ${counters(b,'jaune')}, identiques au toucher. On tire un jeton au hasard. Les deux couleurs ont-elles la même chance de sortir ? Réponds oui ou non.`,
        yes(tied),tied?'Les deux couleurs occupent autant de jetons.':'Il y a deux couleurs mais la couleur jaune occupe plus de jetons.',
        [x,b,'equal'])
    }
    if(grade==='CM1'&&i%3===1){
      const mode=(Math.floor(i/3)+level)%5
      const count=[0,2,3,4,6][mode], names=['impossible','peu probable','une chance sur deux','probable','certain']
      return word(`Dans un sac de 6 jetons identiques au toucher, ${count} sont bleus, les autres jaunes. On tire un jeton au hasard. Pour « tirer bleu », choisis : ${names.join(', ')}.`,
        names[mode],`Sur les 6 jetons, ${count} sont bleus. La moitié des jetons correspond à 3 jetons. La meilleure description est : ${names[mode]}.`,
        [count,6,'word'])
    }
    const target=grade==='CM2'?'La chance de tirer bleu est-elle <, > ou = à celle de tirer jaune ?':'Quelle couleur a le plus de chances de sortir ? Réponds bleu, jaune ou égalité.'
    return word(`Le sac contient ${counters(x,'bleu')} et ${counters(y,'jaune')}, identiques au toucher. On tire un jeton au hasard. ${target}`,
      grade==='CM2'?sign(x,y):x>y?'bleu':x<y?'jaune':'égalité',
      `On compare ${counters(x,'bleu')} à ${counters(y,'jaune')}. Tous les jetons ont la même chance d’être tirés.`,
      [x,y,grade==='CM2'?'sign':'color'])
  },
  chances(i,level,grade){
    const size=[4,6,8,10][(i+level)%4], faces=Array.from({length:size},(_,j)=>j+1)
    const threshold=1+i%(size-1),above=i%2===0
    const count=faces.filter(v=>above?v>threshold:v<=threshold).length
    const clause=above?'strictement supérieur à ':'inférieur ou égal à '
    const expected=grade==='6e'?count+'/'+size:probability(count,size)
    return entry(`Une roue équilibrée comporte ${size} secteurs de même taille numérotés de 1 à ${size}. Quelle est ${grade==='6e'?'la probabilité':'la chance'} d’obtenir un numéro ${clause}${threshold} ? ${grade==='6e'?'Donne une valeur exacte.':'Réponds sous la forme « a chances sur b » en utilisant tous les secteurs.'}`,
      expected,`Sur ${size} secteurs équiprobables, ${count} ${count===1?'satisfait':'satisfont'} la condition. On obtient ${expected}.`,
      [faces,threshold,above,grade],{format:grade==='6e'?'probability':'chance'})
  },
  twice(i,level){
    if(i%3===0){
      const repeated=2+Math.floor(i/3)+level
      const color=level%2?'face':'pile'
      return word(`Une pièce équilibrée a donné ${color} ${repeated} fois de suite. Au lancer suivant, ${color} est-il plus probable que l’autre côté ? Réponds oui ou non.`,
        'non','Le résultat des lancers précédents ne change pas les chances du prochain lancer.',
        [repeated,color,'independence'])
    }
    const codes=level===0?['B','J']:['B','J','R']
    const legend=codes.length===2?'B pour bleu, J pour jaune':'B pour bleu, J pour jaune, R pour rouge'
    const different=i%2===0, selected=codes[i%codes.length]
    const first='1er tirage',second='2e tirage'
    const rows=codes.map(x=>[x,...codes.map(y=>x+y)])
    const figure=['c3data-table',['1er / 2e',...codes],rows]
    const ask=i%3===1?(different?'les deux couleurs sont différentes':'les deux couleurs sont identiques'):'le deuxième tirage donne '+selected
    const count=i%3===2?codes.length:different?codes.length*(codes.length-1):codes.length
    const total=codes.length**2
    return entry(`On tire deux fois dans un sac contenant un jeton de chaque couleur (${legend}). Après le premier tirage, on remet le jeton et on mélange. Le ${first} figure en ligne et le ${second} en colonne. Quelle est la chance que ${ask} ? Réponds « a chances sur b » en gardant toutes les paires au dénominateur.`,
      probability(count,total),`Le tableau énumère ${total} paires ordonnées de même chance. On trouve ${count} paires qui satisfont la condition.`,
      [codes,i%3===2?'second':different?'different':'same',selected],{format:'chance',figure,type:'visual'})
  },
  bounds(i,level){
    const denominator=3+i%7
    const a=denominator+(i%2===0?1:-1)
    const option=(i+level)%5
    const candidate=['0','1',a+'/'+denominator,'-1/'+denominator,'1,1'][option]
    return word(`Le nombre ${candidate} peut-il être une probabilité ? Réponds oui ou non.`,
      yes(option<2||option===2&&a<=denominator),
      'Une probabilité est comprise entre 0 et 1, bornes incluses. 0 signifie impossible et 1 signifie certain.',
      [candidate])
  },
  frequency(i,level){
    const total=[12,24,36][level],sides=i%2===0?2:6
    const expected=total/sides, observed=expected+[-2,-1,0,1,2][i%5]
    const material=sides===2?'une pièce équilibrée':'un dé équilibré à six faces',outcome=sides===2?'pile':'la face 1'
    const figure=['c3data-table',['Série','Essais','Résultat visé'],[['Relevé',total,observed]]]
    return word(`Le relevé fictif indique combien de fois on a obtenu ${outcome} avec ${material}. Compare la fréquence observée à la probabilité calculée. Écris <, > ou =.`,
      sign(observed,expected),
      `La fréquence est ${observed}/${total}. La probabilité est 1/${sides}, soit ${expected}/${total}. Les deux valeurs peuvent différer sur un nombre limité d’essais.`,
      [total,sides,observed],{figure,type:'visual'})
  },
  instruction(i,level){
    const target=directions[(i+level)%4]
    const all=[target,directions[(i+level+1)%4]+' puis '+target,'case '+(2+i%12)]
    const option=i%3,choices=[...all.slice(3-option),...all.slice(0,3-option)]
    return word(`Pour un personnage sur quadrillage, N signifie Nord, E Est, S Sud, O Ouest. Quel choix contient une seule instruction de déplacement ? A. ${choices[0]}. B. ${choices[1]}. C. ${choices[2]}. Réponds par la lettre.`,
      'ABC'[option],`${target} demande un déplacement d’une case. Une destination indique un résultat. Le mot « puis » sépare deux instructions.`,
      [choices,target])
  },
  trace(i,level){
    const start=[1,4,13,16][i%4],directionX=i%2?'O':'E',directionY=i%4>=2?'N':'S'
    const moveX=Array(1+Math.floor(i/4)%3).fill(directionX),moveY=Array(1+(i+level)%3).fill(directionY)
    const tokens=i%5<2?[...moveX,...moveY]:[...moveY,...moveX]
    const target=follow(start,tokens)
    return read(`Pars de la case ${start}. N signifie Nord, E Est, S Sud, O Ouest. Une lettre fait avancer d’une case. Exécute ${tokens.join(' ; ')}. Dans quelle case arrives-tu ?`,
      target,`On suit les instructions dans l’ordre et on atteint la case ${target}.`,
      [start,tokens],['c3data-grid',start,null,[]])
  },
  repeat(i,level){
    const start=[1,4,13,16][i%4],directionX=i%2?'O':'E',directionY=i%4>=2?'N':'S'
    const times=level===2?3:2
    const block=i%5<2?[directionX,directionY]:[directionY,directionX]
    const tokens=Array.from({length:times},()=>block).flat()
    const target=follow(start,tokens)
    return entry(`Depuis la case ${start}, répète ${times} fois le bloc ${block.join(' puis ')}. N signifie Nord, E Est, S Sud, O Ouest. Écris toutes les instructions dans l’ordre, séparées par des points-virgules, sans utiliser le mot « répète ».`,
      tokens.join(' ; '),`On recopie le bloc entier ${times} fois. La séquence complète donne ${tokens.join(' ; ')} et conduit à la case ${target}.`,
      [start,block,times],{format:'moves',figure:['c3data-grid',start,null,[]],type:'visual'})
  },
  path(i,level){
    const start=[1,4,13,16][i%4],directionX=i%2?'O':'E',directionY=i%4>=2?'N':'S'
    const horizontal=2+(level===2?1:0),vertical=1+Math.floor(i/3)%3
    const canonical=[...Array(horizontal).fill(directionX),...Array(vertical).fill(directionY)]
    const blocked=level>0&&vertical>=2?[follow(start,[directionX,directionY])]:[]
    const target=follow(start,canonical)
    return entry(`Pars de la case ${start} et rejoins la case ${target} en exactement ${canonical.length} instructions${blocked.length?', sans traverser la case '+blocked[0]:''}. N, E, S et O font avancer d’une case vers le nord, l’est, le sud ou l’ouest. Sépare les instructions par des points-virgules.`,
      canonical.join(' ; '),`Un chemin possible est ${canonical.join(' ; ')}. Les autres séquences de la même longueur qui atteignent la bonne case sans sortie ni traversée interdite sont acceptées.`,
      [start,target,canonical.length,blocked],{format:'path',figure:['c3data-grid',start,target,blocked],type:'visual'})
  },
}

export function dataBank(id,grade,level){
  const topic=dataTopic(id)
  if(!topic?.classes.includes(grade)) throw new RangeError('Notion indisponible pour cette classe')
  if(dataTopic4(id)) return dataBank4(id,grade,level)
  const seen=new Set(),result=[]
  for(let tier=0;tier<=level;tier++) for(const [model] of dataModels(topic,grade)){
    for(let i=0;i<16;i++){
      const q=models[model](i+tier*24,tier,grade)
      const signature=JSON.stringify(q.key??q.prompt)
      if(seen.has(signature)) continue
      seen.add(signature)
      if(tier===level) result.push({...q,data:{...q.data,model}})
    }
  }
  return result
}
