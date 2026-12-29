import { models4, numberTopic4 } from '../content/numbers4.js'

const dec = n=>String(n/10).replace('.',',')
const frac = (n,d)=>n+'/'+d
const gcd = (a,b)=>b?gcd(b,a%b):Math.abs(a)
const rational = (n,d)=>{
  const div=gcd(n,d)
  return frac((d<0?-n:n)/div,Math.abs(d)/div)
}
const power = (a,n)=>a===10?'10^'+n:a+'^'+n
const sign = n=>n<0?'− '+Math.abs(n):'+ '+n
function item(prompt,answer,explanation,values,{format='number',type='free',figure}={}) {
  return {prompt,answer:String(answer),explanation,type,...(figure && {key:[prompt,figure]}),
    data:{format,values,...(figure && {figure})}}
}

const models={
  decimal(i,level,grade) {
    const a=-(12+i), b=(level===0?1:-1)*(5+i%8)
    if (grade!=='5e' && level>0) {
      if (level===2 && i%2) {
        const d=2+i%4, n=a*d
        return item(`Calcule (${dec(n)}) ÷ ${d}.`,dec(a),
          `${dec(a)} × ${d} = ${dec(n)}. Le quotient d’un négatif par un positif est négatif.`,[n,d,'div'])
      }
      return item(`Calcule (${dec(a)}) × (${dec(b)}).`,String(a*b/100).replace('.',','),
        `Les deux facteurs sont négatifs. ${Math.abs(a)} × ${Math.abs(b)} = ${a*b}. Le produit des deux dixièmes se lit en centièmes.`,[a,b,'mul'])
    }
    const op=['+','−','+'][level], c=level===2?10+i%6:0
    const total=op==='−'?a-b:a+b+c
    return item(`Calcule (${dec(a)}) ${op} (${dec(b)})${c?' + '+dec(c):''}.`,dec(total),
      op==='−'?`Soustraire ${dec(b)} revient à ajouter ${dec(-b)}. Le résultat est ${dec(total)}.`:
        `Convertis mentalement en dixièmes. Le résultat est ${total} dixièmes, soit ${dec(total)}.`,[a,b,c,op])
  },
  fractionOps(i,level,grade) {
    const a=(grade==='5e'?1:-1)*(2+i), b=3+i%5, c=1+i%4, d=level===0?b:9+i%4
    if(grade!=='5e' && level===2) {
      const divide=i%2===0
      return item(`Calcule (${frac(a,b)}) ${divide?'÷':'×'} (${frac(c,d)}). Donne la valeur exacte.`,
        divide?rational(a*d,b*c):rational(a*c,b*d),
        divide?`Diviser par ${frac(c,d)} revient à multiplier par ${frac(d,c)}.`:
          'Multiplie les numérateurs et les dénominateurs. Le produit est négatif.',
        [a,b,c,d,divide?'div':'mul'],{format:'signed-ratio',type:'fraction'})
    }
    const subtract=level>0 || i%2===1, n=a*d+(subtract?-1:1)*b*c
    return item(`Calcule (${frac(a,b)}) ${subtract?'−':'+'} (${frac(c,d)}). Donne la valeur exacte.`,
      rational(n,b*d),`Sur le dénominateur commun ${b*d}, combine ${a*d} et ${b*c} par ${subtract?'soustraction':'addition'}.`,
      [a,b,c,d,subtract?'sub':'add'],{format:'signed-ratio',type:'fraction'})
  },
  axis(i,level) {
    const d=[2,4,3][level], start=i, position=1+i%3, end=start+4
    const figure=['graduations',frac(start,d),frac(end,d),position], letter='ABCDE'[position]
    return item(`Lis l’abscisse de ${letter} sur la demi-droite. Écris une fraction ou une valeur décimale exacte.`,
      rational(start+position,d),`Chaque pas vaut 1/${d}. Depuis A, avance de ${position} pas pour atteindre ${frac(start+position,d)}.`,
      [start,end,position,d],{format:'signed-ratio',type:'line',figure})
  },
  opposite(i,level) {
    const n=(level===0?-1:1)*(11+i)
    const absolute=level===2
    return item(`Donne ${absolute?'la valeur absolue':'l’opposé'} de ${dec(n)}.`,dec(absolute?Math.abs(n):-n),
      absolute?'La valeur absolue est la distance à zéro.':'Deux nombres opposés ont pour somme zéro.',
      [n,absolute])
  },
  equivalence(i,level,grade) {
    const d=2+i%8,n=i+1
    if(grade==='5e' && level===0) {
      return item(`Complète ${d} × □ = ${n}. Donne la valeur exacte du nombre qui manque.`,
        rational(n,d),`Le quotient ${frac(n,d)} est le nombre qui donne ${n} quand on le multiplie par ${d}.`,
        [n,d,0,0,'quotient'],{format:'signed-ratio'})
    }
    const a=grade==='5e'?n:-n, k=2+i%3, e=d*k, b=a*k+(i%2===0?0:1)
    return item(`Les fractions ${frac(a,d)} et ${frac(b,e)} sont-elles égales ? Réponds oui ou non.`,
      a*e===b*d?'oui':'non',`Compare les produits ${a} × ${e} et ${b} × ${d} : ${a*e} et ${b*d}.`,
      [a,d,b,e,'égalité'],{format:'text'})
  },
  decimalBasics(i,level) {
    const a=12+i, b=2+i%5
    if (level===0 && i%2) {
      return item(`Calcule ${dec(a)} × ${b}.`,dec(a*b),
        `${a} dixièmes multipliés par ${b} donnent ${a*b} dixièmes.`,[a,b,'produit'])
    }
    if (level===0) {
      return item(`Calcule ${dec(a)} + ${dec(b)}.`,dec(a+b),
        `Additionne les dixièmes : ${a} + ${b} = ${a+b}.`,[a,b,'somme'])
    }
    if(level===1){
      const k=[10,100,1000][i%3]
      const value=(a*10+3)/100
      const divide=i%2===0
      return item(`Calcule ${String(value).replace('.',',')} ${divide?'÷':'×'} ${k}.`,
        String(divide?(a*10+3)/(k*100):(a*10+3)*k/100).replace('.',','),
        `Chaque chiffre prend une valeur ${k} fois plus ${divide?'petite':'grande'}.`,
        [a*10+3,k,divide?'centième divisé':'centième multiplié'])
    }
    return item(`Calcule ${dec(a*b)} ÷ ${dec(b)}.`,a,
      `Multiplie les deux nombres par 10. Le quotient reste le même : ${a*b} ÷ ${b} = ${a}.`,[a*b,b,'quotient'])
  },
  compare(i,level,grade) {
    const a=i+2, d=3+i%4, b=i%3===0?2*a:a+1, e=i%3===0?2*d:d+1+level
    const n=grade==='5e'||level===0?a:-a, m=grade==='5e'||level===0?b:-b
    return item(`Compare ${frac(n,d)} et ${frac(m,e)} avec <, > ou =.`,n*e<m*d?'<':n*e>m*d?'>':'=',
      `Au dénominateur commun ${d*e}, compare ${n*e} et ${m*d}.`,[n,d,m,e],{format:'text'})
  },
  powers(i,level,grade) {
    if(grade==='5e') {
      const base=1+i, exponent=level===0?2:3, add=level===2?5:0
      return item(`Calcule ${base}${exponent===2?'²':'³'}${add?' + '+add:''}.`,base**exponent+add,
        `La puissance vaut ${base**exponent} car la base ${base} apparaît ${exponent} fois comme facteur.${add?' Ajoute ensuite '+add+'.':''}`,[base,exponent,add])
    }
    if(level===0) {
      const base=2+i, exponent=2+i%3
      return item(`Calcule ${power(base,exponent)}.`,base**exponent,
        `Multiplie ${exponent} facteurs égaux à ${base}.`,[base,exponent,0])
    }
    const base=grade==='4e'?10:2+i, exponent=grade==='4e'?i:2+i%3
    return item(`Écris 1/${power(base,exponent)} sous la forme ${base}^n. Donne seulement n.`,-exponent,
      `L’inverse de ${power(base,exponent)} est ${power(base,-exponent)}.`,[base,exponent,1])
  },
  roots(i,level) {
    const a=1+i, n=level===0?a*a:level===1?a*a+1:(a+2)**2-1
    if (level===0) return item(`Calcule √${n}.`,a,`${a}² = ${n} et ${a} est positif.`,[n,0])
    const lower=level===1?a:a+1
    return item(`Entre quels entiers consécutifs se trouve √${n} ? Écris le plus petit puis le plus grand, séparés par un point-virgule.`,
      lower+' ; '+(lower+1),`${lower}² < ${n} < ${lower+1}², donc la racine est entre ces deux entiers.`,[n,1],{format:'list'})
  },
  scientific(i,level) {
    const digits=21+i, exponent=[2,4,-3][level]
    const value=(digits * 10**(exponent-1)).toFixed(Math.max(0,1-exponent)).replace('.',',')
    return item(`Dans l’écriture scientifique de ${value}, quel est l’exposant de 10 ?`,exponent,
      `L’écriture scientifique est ${dec(digits)} × 10^${exponent}. Le premier facteur est dans [1 ; 10[.`,[digits,exponent])
  },
  divisibles(i,level) {
    const d=[2,5,10,3,9][(i+2*level)%5], n=d*(22+i)+i%2
    return item(`${n} est-il divisible par ${d} ? Réponds oui ou non.`,n%d===0?'oui':'non',
      `Dans la division par ${d}, le reste vaut ${n%d}. La divisibilité exige un reste nul.`,[n,d],{format:'text'})
  },
  euclid(i,level) {
    const d=3+i%5+3*level, n=d*(7+i)+i%d
    return item(`Donne le quotient entier puis le reste de ${n} divisé par ${d}, séparés par un point-virgule.`,
      Math.floor(n/d)+' ; '+n%d,`${n} = ${d} × ${Math.floor(n/d)} + ${n%d} et le reste est inférieur à ${d}.`,[n,d],{format:'list'})
  },
  prime(i,level) {
    const n=2+i
    const divisor=Array.from({length:Math.max(0,Math.floor(Math.sqrt(n))-1)},(_,k)=>k+2).find(p=>n%p===0)
    return item(`${n} est-il premier ? Réponds oui ou non.`,divisor?'non':'oui',
      divisor?`${n} est divisible par ${divisor}, donc il a plus de deux diviseurs.`:
        `Aucun entier de 2 à la partie entière de √${n} ne le divise. Ses seuls diviseurs positifs sont 1 et ${n}.`,
      [n],{format:'text'})
  },
  factors(i,level) {
    const a=[2,3,5][level], b=[7,11,13,17,19,23,29,31,37,41,43,47][i%12], n=a*a*b
    return item(`Donne, dans l’ordre croissant et séparés par des points-virgules, les trois facteurs premiers de ${n}, répétitions comprises.`,
      [a,a,b].join(' ; '),`${n} = ${a} × ${a*b} et ${a*b} = ${a} × ${b}. Les trois facteurs sont premiers.`,[n],{format:'list'})
  },
  irreducible(i,level) {
    const a=2+i, b=a+1, k=3+level
    return item(`Simplifie ${frac(k*a,k*b)}. Donne la fraction irréductible.`,frac(a,b),
      `Divise le numérateur et le dénominateur par ${k}. ${a} et ${b} sont consécutifs, donc premiers entre eux.`,
      [k*a,k*b],{format:'denominator',type:'fraction'})
  },
  substitute(i,level) {
    const x=(level===2?-1:1)*(i+1), a=2+i%4, c=level+1
    return item(`Pour x = ${x}, calcule ${a}x² − ${c}.`,a*x*x-c,
      `Le carré de (${x}) vaut ${x*x}. Multiplie par ${a}, puis retranche ${c}.`,[x,a,c])
  },
  equation(i,level,grade) {
    const x=(i%2?-1:1)*(2+i), a=2+i%4, b=level+i%5+1
    if(grade==='5e') {
      const multiply=level>0
      return item(`Résous par opération inverse : ${multiply?`${a}x = ${a*x}`:`x + ${b} = ${x+b}`}. Donne la valeur de x.`,x,
        multiply?`On divise ${a*x} par ${a}.`:`On soustrait ${b} à ${x+b}.`,[multiply?a:1,multiply?0:b,0,multiply?a*x:x+b])
    }
    const c=level===0?0:1, d=(a-c)*x+b
    return item(`Résous : ${a}x + ${b} = ${c?'x '+sign(d):d}. Donne la valeur de x.`,x,
      `Ramène les termes en x à gauche et le nombre connu à droite : ${a-c}x = ${d-b}. Divise par ${a-c}.`,[a,b,c,d])
  },
  equality(i,level) {
    const a=2+level, b=1+i, x=1+i%5, offset=i%2
    const expected=a*(x+b)+offset
    return item(`Pour x = ${x}, l’égalité ${a}(x + ${b}) = ${expected} est-elle vraie ? Réponds oui ou non.`,
      offset?'non':'oui',`Avec x = ${x}, le membre gauche vaut ${a*(x+b)}. Le membre droit vaut ${expected}.`,
      [a,b,x,expected],{format:'text'})
  },
  expand(i,level,grade) {
    const a=2+i, b=level+2, c=i%4+1, d=level===2?-2:1
    if (grade==='3e' && level>0) {
      return item(`Développe (${a}x + ${b})(${c}x ${sign(d)}). Donne les coefficients de x², de x puis le terme constant, séparés par des points-virgules.`,
        [a*c,a*d+b*c,b*d].join(' ; '),
        `Les quatre produits donnent ${a*c}x², ${a*d}x, ${b*c}x et ${b*d}. Regroupe les deux termes en x.`,
        [a,b,c,d],{format:'list'})
    }
    return item(`Développe ${a}(${b}x ${sign(d*c)}). Donne le coefficient de x puis le terme constant, séparés par un point-virgule.`,
      [a*b,a*d*c].join(' ; '),`Distribue ${a} à chacun des deux termes du groupe.`,[a,b,d*c],{format:'list'})
  },
  product(i,level) {
    const a=2+i, b=level===0?-(i+3):level===1?a+1:a
    return item(`Résous dans les réels : (x ${sign(-a)})(x ${sign(-b)}) = 0. Donne chaque solution une fois, séparée par un point-virgule.`,
      [...new Set([a,b])].join(' ; '),`Un produit est nul si au moins un facteur est nul. ${a===b
        ? 'Les deux facteurs sont identiques et s’annulent pour x = '+a+'.'
        : 'Les facteurs s’annulent pour x = '+a+' et x = '+b+'.'}`,
      [a,b],{format:'solution-set'})
  },
  squares(i,level) {
    const n=level===0?(2+i)**2:level===1?-(2+i):0
    return item(`Résous dans les réels : x² = ${n}. Donne les solutions distinctes séparées par un point-virgule, ou écris « aucune ».`,
      n<0?'aucune':n===0?'0':[-Math.sqrt(n),Math.sqrt(n)].join(' ; '),
      n<0?'Un carré réel est toujours positif ou nul.':n===0?'Seul 0 a un carré égal à 0.':'Deux nombres opposés ont ce même carré.',
      [n],{format:'solution-set'})
  },
  estimate(i,level) {
    const a=5+i, offset=[-2,3,-4][level]
    const spent=a*10+offset+(i%2===0?0:1), count=2+level*2
    return item(`${count} places coûtent chacune ${spent} €. Arrondis un prix à la dizaine d’euros la plus proche, puis estime le total.`,
      a*10*count,`Le prix est à moins de 5 € de ${a*10} €. Multiplie ${a*10} par ${count} pour l’estimation.`,
      [spent,count],{type:'problem'})
  },
  story(i,level) {
    if(level>0) {
      const a=i%3+1, b=5+i, c=1, d=b+level
      return item(`Inès lit ${frac(a,b)} du livre lundi et ${frac(c,d)} mardi. Quelle fraction du livre lui reste-t-il à lire ?`,
        rational(b*d-a*d-b*c,b*d),
        `Calcule d’abord ${frac(a,b)} + ${frac(c,d)}. Retire cette somme de 1, qui représente le livre entier.`,
        [a,b,c,d,'livre'],{type:'problem',format:'signed-ratio'})
    }
    const start=-(i+3), rise=5+i%4
    return item(`Une chambre froide est à ${dec(start)} °C. La température augmente de ${dec(rise)} °C. Quelle est la nouvelle température, en °C ?`,
      dec(start+rise),`Ajoute ${rise} dixièmes à ${start} dixièmes : tu obtiens ${start+rise} dixièmes de degré.`,
      [start,rise,'temperature'],{type:'problem'})
  },
  pattern(i,level) {
    const start=3+i, step=2+level+i%3, rank=4+level
    return item(`Le premier motif a ${start} carreaux. À chaque nouveau motif on ajoute ${step} carreaux. Combien de carreaux a le motif numéro ${rank} ?`,
      start+(rank-1)*step,`Pour atteindre le motif ${rank} depuis le motif 1, on ajoute ${step} carreaux ${rank-1} fois.`,
      [start,step,rank],{type:'problem'})
  },
  model(i,level,grade) {
    const count=3+i, a=2+level+i%3, fee=grade==='5e'?0:4+level
    return item(`${a} lots contiennent chacun le même nombre de cartes.${fee?' Il y a aussi '+fee+' cartes isolées.':''} Il y a ${a*count+fee} cartes en tout. Si x est le nombre de cartes d’un lot, écris les nombres a, b et c de l’équation ax + b = c, dans cet ordre et séparés par des points-virgules.`,
      [a,fee,a*count+fee].join(' ; '),
      `Il y a ${a} lots de x cartes${fee?' et '+fee+' cartes isolées':''}. On obtient ${a}x + ${fee} = ${a*count+fee}.`,
      [a,count,fee],{type:'problem',format:'list'})
  },
}

export function questions4(id,grade,level) {
  const topic=numberTopic4(id)
  const seen=new Set(), result=[]
  for(let tier=0;tier<=level;tier++) for(const [model] of models4(topic,grade)) {
    for(let i=0;i<12;i++){
      const index=['roots','factors'].includes(model) || (model==='powers' && grade==='5e')?i:i+tier*12
      const question=models[model](index,tier,grade)
      const key=JSON.stringify(question.key??question.prompt)
      if(seen.has(key)) continue
      seen.add(key)
      if(tier===level) result.push({...question,data:{...question.data,model}})
    }
  }
  return result
}
