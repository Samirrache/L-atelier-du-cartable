import { number } from './pronunciation.js'
import { cycleTopic } from '../content/numbers2.js'

const range=n=>Array.from({length:n},(_,i)=>i)
const words=n=>number(n).replaceAll(' ','-')
const names=['unité','dizaine','centaine','millier']
const ranks=['unités','dizaines','centaines','milliers']
const qty=(n,label)=>n+' '+label+(n>1?'s':'')
const sign=(a,b)=>a===b?'=':a>b?'>':'<'
const row=(data,prompt,answer,explanation,type='free')=>({data,prompt,answer:String(answer),explanation,type})
const price=v=>Math.floor(v/100)+','+String(v%100).padStart(2,'0')
const digits=n=>[...String(n)].reverse().map(Number)
const split=n=>n===10000?'10 milliers':digits(n).map((v,i)=>qty(v,names[i])).reverse().join(' et ')
function ordinal(n) {
  if (n===1) return 'premier'
  return words(n).replace(/e$/,'').replace(/cinq$/,'cinqu').replace(/neuf$/,'neuv').replace(/vingts$/,'vingt')+'ième'
}

function integers(id,g,l,i) {
  const high=[[19,59,100],[99,499,1000],[999,4999,10000]][g]
  const lo=l?high[l-1]+1:[2,20,200][g]
  const max=high[l]
  const n=id==='numeration' && !g?max-Math.floor(i/2)%(1+max-(l?lo:0)):
    id==='numeration' && !l && i===70?0:max-(i*37)%(max-lo+1)
  switch (id) {
    case 'collections': {
      const total=n===max && l===2?n-1:n
      const groups=digits(total)
      const pack=10**g
      if (i%3===0) return row({groups,kind:'count'},
        `Une boîte contient ${split(total)}. Combien d’objets en tout ?`,total,
        `Compte les grands paquets puis les unités. ${groups.map((v,k)=>v*10**k).reverse().join(' + ')} = ${total}.`,'visual')
      if (i%3===1) {
        const unit=10**Math.max(1,Math.min(String(total).length-1,g+1))
        const extra=Math.floor(total/unit)
        const rest=total%unit
        return row({total,unit,extra,rest,kind:'make'},`Constitue ${total} jetons. Tu as ${qty(extra,'paquet')} de ${unit}. Combien de jetons isolés faut-il ajouter ?`,rest,
          `Les paquets contiennent ${total-rest} jetons. Il en manque ${total} − ${total-rest} = ${rest}.`,'visual')
      }
      const other=total+(i%2 && total>pack?-1:1)*pack
      const b=other>high[2]?total-pack:other
      return row({total,b,kind:'compare'},`Lina a ${split(total)}. Malo a ${b} unités. Qui en a le plus, Lina ou Malo ?`,
        total>b?'Lina':'Malo',`Regroupe par dix. ${split(total)}, c’est ${total}. On compare ${total} ${sign(total,b)} ${b}.`)
    }
    case 'numeration': {
      const spell=i%2===1 && (g>0 || n<=50)
      const name=words(n)
      return row({n,spell},spell?`Écris ${n} en lettres.`:`Écris « ${name} » en chiffres.`,spell?name:n,
        `${n} se lit « ${name} ». ${n} = ${digits(n).map((v,k)=>v*10**k).reverse().join(' + ')}.`)
    }
    case 'rangs': {
      if (i%5===3 && n>=10) {
        const unit=10**(1+Math.floor(i/5)%Math.min(g+1,String(n).length-1))
        const rest=n%unit, whole=n-rest
        return row({n,rest,unit,kind:'split'},`Décompose ${n} : ${n} = … + ${rest}. Quel nombre manque ?`,whole,
          `Compte ${qty(Math.floor(n/unit),'paquet')} de ${unit}. Cela donne ${whole} unités. Vérifie : ${whole} + ${rest} = ${n}.`)
      }
      const k=i%Math.min(g+2,String(n).length), base=10**k
      const digit=digits(n)[k]
      const full=g>0 && i%5===1
      const value=!full && i%3!==0
      return row({n,k,full,value},full?`Combien de ${ranks[k]} ${k===3?'entiers':'entières'} contient ${n} ?`:
        value?`Dans ${n}, quelle est la valeur du chiffre des ${ranks[k]} ?`:`Dans ${n}, quel est le chiffre des ${ranks[k]} ?`,
        full?Math.floor(n/base):value?digit*base:digit,full?
          `${n} = ${Math.floor(n/base)} groupes de ${base} et ${n%base} unités isolées.`:
          `En partant de la droite, le chiffre des ${ranks[k]} est ${digit}. Il vaut ${digit*base}.`)
    }
    case 'file': {
      const step=g===0?[1,2,10][l]:10**(l+(g===2 && i%2?1:0))
      const top=Math.max(4,Math.floor(max/step))
      const start=(i%(top-3))*step
      const down=i%3===0
      const point=1+Math.floor(i/3)%3
      if (down || g===0 && l>0 && i%2) {
        const a=down?start+4*step:start
        const delta=down?-step:step
        return row({a,delta},`Compte ${down?'à rebours':'en avançant'} de ${step} en ${step} : ${a}, ${a+delta}, ${a+2*delta}, … Quel nombre vient ensuite ?`,a+3*delta,
          `Après ${a+2*delta}, ${down?'recule':'avance'} encore de ${step}. Tu arrives à ${a+3*delta}.`)
      }
      const first=g===0?i%(max-3):start
      const tick=g===0?1:step
      return row({first,tick,point},`De ${first} à ${first+4*tick}, cinq traits A, B, C, D, E sont régulièrement espacés. Quel nombre est en ${'ABCDE'[point]} ?`,
        first+point*tick,`Quatre pas de ${tick} relient A à E. Depuis ${first}, avance de ${point} pas de ${tick} pour atteindre ${first+point*tick}.`,'line')
    }
    case 'bornes': {
      if (i%3===0) {
        const b=Math.min(max,Math.max(0,n+2-i%5))
        return row({a:n,b,kind:'sign'},`Compare avec <, > ou = : ${n} … ${split(b)}.`,sign(n,b),
          `${split(b)}, c’est ${b}. ${n} est ${n<b?"inférieur à":n>b?"supérieur à":"égal à"} ${b}. Donc ${n} ${sign(n,b)} ${b}.`)
      }
      if (i%3===1) return row({n,kind:'between'},`Quel entier est strictement compris entre ${n-2} et ${n} ?`,n-1,
        `Le nombre suivant ${n-2} est ${n-1}. On a ${n-2} < ${n-1} < ${n}.`)
      const step=l===0?1:10**Math.min(g+1,l)
      const t=step>1 && n%step===0?n-1:n
      const low=step===1?t-1:Math.floor(t/step)*step
      const upper=step===1?t+1:low+step
      const unit=step===1?'les deux entiers voisins':'les deux '+ranks[Math.log10(step)]+' consécutives'
      return row({t,low,upper,kind:'bounds'},`Encadre ${t} entre ${unit}. Écris les deux bornes dans l’ordre, séparées par un point-virgule.`,
        low+' ; '+upper,`${low} est inférieur à ${t} et ${upper} lui est supérieur. ${low} < ${t} < ${upper}.`)
    }
    case 'inverse': {
      const size=3+l, stride=1+i%(g+1)
      const top=Math.max(n,(size-1)*stride)
      const sorted=range(size).map(k=>String(top-k*stride))
      const items=sorted.slice(1).reverse()
      items.splice(1+i%(size-1),0,sorted[0])
      return row({items},'Range du plus grand au plus petit : '+items.join(' ; ')+'.',sorted.join(' ; '),
        'Compare à partir de la gauche. Chaque voisin est plus petit que le précédent. '+sorted.join(' > ')+'.','ordering')
    }
    case 'ordinal': {
      const stop=(g?[30,65,100]:[7,14,20])[l]
      const first=(g?[1,31,66]:[1,8,15])[l]
      const rank=first+i%(stop-first+1)
      const name=ordinal(rank)
      if (i<stop-first+1) return row({rank,kind:'read'},`Dans la file, Sami est ${name}. Quel est son rang en chiffres ?`,rank,
        `« ${name} » désigne le rang ${rank}. Le premier a le rang 1.`)
      if (i%2) return row({rank,kind:'before'},`La file avance vers la gauche. Nino occupe le rang ${rank} en partant de la gauche. Combien d’enfants sont devant lui ?`,rank-1,
        `Nino compte dans le rang, mais pas parmi ceux qui le précèdent. ${rank} − 1 = ${rank-1}.`)
      const motif=['A','B','C','D'].slice(0,2+l)
      return row({rank,motif,kind:'pattern'},`On répète ${motif.join(' ')} de gauche à droite. Quelle lettre est au rang ${rank} ?`,motif[(rank-1)%motif.length],
        `Recommence après chaque groupe de ${motif.length}. Le rang ${rank} correspond à la position ${(rank-1)%motif.length+1} dans le motif.`)
    }
  }
}

const denominators=['','','demi','tiers','quart','cinquième','sixième','septième','huitième','neuvième','dixième','onzième','douzième']
const fractionName=(a,d)=>words(a)+' '+denominators[d]+(a>1 && d!==3?'s':'')
function fractions(id,g,l,i) {
  const ce1=g===1
  const allowed=(ce1?[[2,3,4],[5,6],[8,10]]:[[2,3,4,5],[6,7,8,9],[10,11,12]])[l]
  const d=allowed[i%allowed.length]
  const k=Math.floor(i/allowed.length)
  const a=1+(id==='lirepart' && !ce1?Math.floor(3*k/4):k)%d
  const f=a+'/'+d
  if (id==='lirepart') {
    if (!ce1 && k%4===0) {
      const small=[2,3,4][l]
      const numerator=1+i%(small-1)
      const times=2+Math.floor(i/(small-1))%Math.min(3,Math.floor(12/small)-1)
      return row({small,numerator,times,kind:'equiv'},`Complète ${numerator}/${small} = …/${small*times}. Écris le numérateur manquant.`,numerator*times,
        `Chaque part est recoupée en ${times}. On passe de ${qty(numerator,"part")} à ${numerator*times} parts. ${numerator}/${small} = ${numerator*times}/${small*times}.`,'fraction')
    }
    const kind=ce1?(k<d?'paint':k%2?'top':'bottom'):'length'
    const title={paint:`Représente ${fractionName(a,d)} sur une bande de ${d} parts égales. Écris la fraction avec une barre /.`,
      top:`Dans ${f}, quel est le numérateur ?`,bottom:`Dans ${f}, quel est le dénominateur ?`,
      length:`Une bande-unité a ${d} intervalles égaux. Un segment part de zéro et couvre ${qty(a,'intervalle')}. Écris sa longueur en fraction de cette unité.`}
    return row({a,d,kind},title[kind],kind==='top'?a:kind==='bottom'?d:f,
      `Dans ${f}, le dénominateur ${d} indique le partage. Le numérateur ${a} indique combien de parts sont prises. On lit « ${fractionName(a,d)} ».`,'fraction')
  }
  if (id==='comparerpart') {
    let n=a===d?1:a, m=1+(a+Math.floor(k/d))%(d-1), b=d
    if (ce1 && i%2===0) {
      n=m=1
      b=[2,3,4,5,6,8,10][k%7]
    } else if (!ce1 && i%3===0) {
      b=Math.floor(d/2)
      if (b<2 || d%b!==0) return
      m=1+k%(b-1)
    } else if (!ce1 && i%3===1) {
      b=2+(k*3+i)%([4,8,11][l])
      m=n=Math.min(n,b-1)
    }
    if (n===m && b===d) return
    const result=sign(n*b,m*d)
    const reason=b===d?'Les parts sont de même taille. Compare leurs nombres.':
      n===m?'Pour un même nombre de parts, plus on découpe l’unité, plus les parts sont petites.':
        `Redécoupe chaque part de droite en ${d/b}. Ainsi ${m}/${b} = ${m*(d/b)}/${d}.`
    return row({n,d,m,b},`Même unité. Complète avec <, > ou = : ${n}/${d} … ${m}/${b}.`,result,
      reason+` Donc ${n}/${d} ${result} ${m}/${b}.`,'fraction')
  }
  const b=!ce1 && l>0 && d%2===0 && k%2===0?d/2:d
  const m=1+(k*7+1)%(b-1)
  const converted=m*(d/b)
  const n=1+(k+Math.floor(k/3))%(d-converted)
  const minus=k%3===1
  const left=minus?n+converted:n
  const res=minus?n:n+converted
  const op=minus?'−':'+'
  const context=(g===2 && k%5===3) || (ce1 && minus && left===d)
  const prompt=context?(minus?`Une tarte est entière au départ. Il en reste ${left}/${d}, puis on mange ${m}/${b} de la tarte initiale. Quelle fraction reste-t-il ?`:
    `On colorie ${left}/${d} d’une feuille puis ${m}/${b} de la feuille sans chevauchement. Quelle fraction est coloriée ?`):
    `Calcule en fraction : ${left}/${d} ${op} ${m}/${b}.`
  return row({left,d,m,b,minus},prompt,res+'/'+d,
    (b===d?'Les parts ont la même taille. ':`Une part de droite en vaut deux de gauche. ${m}/${b} = ${converted}/${d}. `)+
    `Compte les parts : ${left} ${op} ${converted} = ${res}. On obtient ${res}/${d} de l’unité.`,'fraction')
}

const tablePairs=range(11).flatMap(a=>range(11).map(b=>[a,b]))
function table(product,l,i) {
  const [a,b]=tablePairs[i%121]
  // Les recherches à gauche et à droite portent sur des couples différents.
  if (l>0 && (l===1)!==(product ? a<=5 : a+b<=10)) return
  const op=product?'×':'+'
  const n=product?a*b:a+b
  if (l===0) return row({a,b,n,blank:'result'},`Complète l’égalité : ${a} ${op} ${b} = …`,n,
    product?`${a} fois ${b} donne ${n}. On retrouve le même total avec ${b} × ${a}.`:
    `Réunis ${a} et ${b}. La somme est ${n}. On vérifie avec ${n} − ${a} = ${b}.`)
  if (product && !a) return // Aucun facteur unique dans 0 × … = 0.
  const blank=l===1?'right':'left'
  return row({a,b,n,blank},'Retrouve le nombre caché : '+(l===1?`${a} ${op} … = ${n}.`:`${n} = … ${op} ${a}.`),b,
    product?`Dans la table de ${a}, retrouve ${n}. ${b} × ${a} = ${n}, donc ${a} × ${b} = ${n}.`:
      `Enlève la partie connue. ${n} − ${a} = ${b}. Vérifie que ${b} + ${a} = ${n}.`)
}

function facts(g,l,i) {
  const facts=[
    [range(5).map(k=>k+1),range(5).map(k=>k+6),[20,30,40,50]],
    [range(15).map(k=>k+1),[20,25,30,35,40,45,50],[100,150,200,250,300,500]],
    [range(20).map(k=>k+1),[25,30,35,40,45,50,60,75],[100,150,200,250,300,400,500,600]],
  ][g][l]
  const index=i-2*facts.length
  if (index<0) {
    const a=facts[Math.floor(i/2)]
    return row({a,kind:i%2?'half':'double'},i%2?`Partage ${2*a} en deux parts égales. Combien par part ?`:`Trouve le double de ${a}.`,i%2?a:2*a,`Deux groupes identiques donnent ${a} + ${a} = ${2*a}.`)
  }
  if ((g && l===1 && index<4) || (g===2 && l===2 && index<6)) {
    const n=l===1?25*(index+1):60
    const known=l===1?25:index+1
    return row({n,known,kind:'fact'},`Décompose ${n} : ${known} × … = ${n}.`,n/known,
      `${known} × ${n/known} = ${n}. On retrouve aussi ${n/known} × ${known} = ${n}.`)
  }
  if (g===2) return
  if (g===1 && i%3===0) {
    const n=[10,100,500][l]+i
    return row({n,kind:'parity'},`${n} est-il pair ou impair ?`,n%2?'impair':'pair',`Le chiffre des unités est ${n%10}. En formant des paires, il reste ${n%2} objet.`)
  }
  const half=(g?[6,25,100]:[1,11,26])[l]+(i*7)%(g?[19,75,400]:[10,15,25])[l]
  const a=half*2
  const splitAt=Math.floor(half/10)*20
  return row({a,kind:'split'},`Calcule la moitié de ${a}.`,half,splitAt && splitAt<a?
    `Sépare ${a} en ${splitAt} et ${a-splitAt}. Les moitiés donnent ${splitAt/2} + ${(a-splitAt)/2} = ${half}.`:
    `Partage en deux parts identiques. ${half} + ${half} = ${a}.`)
}

function columns(id,g,l,i) {
  const scale=10**g
  if (id==='multipose') {
    const a=[12+i%85,102+i*11%740,103+i*17%297][l]
    const b=l===2?11+i%14:2+i%8
    const u=b%10, tens=b-u
    const details=digits(a).map((v,k)=>v*10**k).reverse()
    const first=details.map(v=>v*u).join(' + ')
    const next=tens?` Puis ${a} × ${tens} = ${a*tens}. Ajoute les deux lignes, ${a*u} + ${a*tens} = ${a*b}.`:''
    return row({a,b,op:'×'},`Pose et calcule ${a} × ${b}.`,a*b,
      `Multiplie par les unités. ${a} × ${u} = ${first} = ${a*u}.`+next,'column')
  }
  const sub=id==='retrait'
  const a=([2,4,6][l]*10*scale)+(i*13+Math.floor(i/10))%(10*scale)
  const b=1+i*17%([9,10*scale,20*scale][l])
  const op=sub?'−':'+'
  if (g===2 && l===2 && i%4===0) {
    const value=sub?a-b:a+b
    const task=sub?`Tu paies ${price(b)} € avec ${price(a)} €. Combien te reste-t-il ?`:
      `Deux achats coûtent ${price(a)} € et ${price(b)} €. Quel est le prix total ?`
    return row({a,b,op,unit:'€',terms:[price(a),price(b)]},task+(sub?' Pose la soustraction':' Pose l’addition')+' et réponds en euros.',price(value)+' €',
      `Aligne les virgules. En centimes, ${a} ${op} ${b} = ${value}. Comme 100 centimes font 1 €, cela donne ${price(value)} €.`,'column')
  }
  const c=!sub && l===2 && i%2?1+i%(10*scale):0
  const result=sub?a-b:a+b+c
  const steps=[]
  let carry=0
  for (let k=0;k<digits(a).length;k++) {
    const x=digits(a)[k], y=digits(b)[k] ?? 0
    const col=ranks[k]
    if (sub) {
      const current=x-carry
      const exchange=current<y
      const usable=current+(exchange?10:0)
      const detail=current<0?'Sur les dix reçues, il en reste neuf après le premier échange. ':exchange?'Prends dix au rang de gauche, en échangeant plus loin si nécessaire. ':''
      steps.push(`${col} : ${detail}${usable} − ${y} = ${usable-y}.`)
      carry=Number(exchange)
    } else {
      const z=digits(c)[k] ?? 0
      const sum=x+y+z+carry
      steps.push(`${col} : ${x} + ${y}${c?' + '+z:''}${carry?' + '+carry:''} = ${sum}${sum>9?', écris '+sum%10+' et retiens '+Math.floor(sum/10):''}.`)
      carry=Math.floor(sum/10)
    }
  }
  const terms=c?[a,b,c]:[a,b]
  return row({a,b,c,op,terms},`Pose et calcule ${terms.join(' '+op+' ')}.`,result,
    `Aligne les unités et commence à droite. ${steps.join(' ')} Résultat : ${result}.`,'column')
}

function arithmetic(id,g,l,i) {
  const max=100*10**g
  const pos=i%2===0
  const small=1+(Math.floor(i/2)*3)%8
  if (id==='colonne' || id==='retrait' || id==='multipose') return columns(id,g,l,i)
  if (id==='balance' || id==='facteurs') {
    if (i<121) return table(id==='facteurs',l,i)
    const a=2+i%8, b=1+i%a
    const add=i%2===0, n=add?a+b:a-b
    const op=add?'+':'−'
    return row({a,b,n,blank:'sign'},`Choisis + ou − pour que les deux côtés soient égaux : ${a} … ${b} = ${n}.`,op,
      `Le résultat est ${add?'supérieur':'inférieur'} à ${a}. On ${add?'ajoute':'retire'} ${b}. ${a} ${op} ${b} = ${n}.`)
  }
  if (id==='partagerdeux') return facts(g,l,i)
  if (id==='lexical') {
    const a=2+i%9,b=2+Math.floor(i/9)
    const [prompt,answer,explanation]=[
      i%2?[`Calcule la différence entre ${a+b} et ${b}.`,a,`Les deux termes sont ${a+b} et ${b}. Leur différence vaut ${a+b} − ${b} = ${a}.`]:
        [`Quelle est la somme des termes ${a} et ${b} ?`,a+b,`Réunis les deux termes. ${a} + ${b} = ${a+b}.`],
      i%2?[`Quel est le produit des facteurs ${a} et ${b} ?`,a*b,`${a} × ${b} = ${a*b}. Ce produit est un multiple de ${a}.`]:
        [`Quel multiple de ${a} obtient-on avec ${b} groupes de ${a} ?`,a*b,`Le produit ${b} × ${a} vaut ${a*b}.`],
      [`Calcule le quotient exact ${a*b} ÷ ${a}.`,b,`Cherche le facteur manquant. ${a} × ${b} = ${a*b}, donc ${a*b} ÷ ${a} = ${b}.`],
    ][l]
    return row({a,b,kind:l===0?i%2?'difference':'sum':l===1?'times':'divide'},prompt,answer,explanation)
  }
  if (id==='echelons') {
    const a=g===1?[1+i%9,10+i%40,50+i%50][l]:[11+i*23%989,1+i%100,2+i%8][l]
    const b=g===1 || l===0?10:l===1?100:10*(2+Math.floor(i/8))
    return row({a,b},`Multiplie ${a} par ${b}.`,a*b,b===10 || b===100?
      `Décale chaque chiffre de ${b===10?'un rang':'deux rangs'} vers la gauche. ${a} × ${b} = ${a*b}.`:
      `Calcule ${a} × ${b/10} = ${a*b/10}, puis prends dix fois ce résultat, soit ${a*b}.`)
  }
  if (id==='distribuer') {
    const repeated=g===2 && l<2
    const a=repeated?11+i*(l+1):g===1?11+i%9:11+i*17%89
    const b=repeated?[4,8][l]:g===1?[2,5,7][l]+Math.floor(i/9)%(l===0?3:l===1?2:3):2+i%8
    const u=a%10,t=a-u
    return row({a,b},`Calcule de tête ${a} × ${b}.`,a*b,repeated?
      `Double ${a} par étapes. ${a} → ${2*a} → ${4*a}${b===8?' → '+8*a:''}.`:
      `Décompose ${a} en ${t} + ${u}. ${t} × ${b} + ${u} × ${b} = ${t*b} + ${u*b} = ${a*b}.`)
  }
  if (id==='dizaine' && !g && l===0) {
    const a=1+i*17%99
    if (a%10===0) return
    return row({a,kind:'next'},`Combien manque-t-il à ${a} pour atteindre la dizaine suivante ?`,10-a%10,
      `Complète les unités. Il manque 10 − ${a%10} = ${10-a%10} pour atteindre ${a+10-a%10}.`)
  }
  if (id==='pas') {
    const b=g?[1+i%8,(1+i%9)*10,(1+i%9)*100][l]:[1+Math.floor(i/2)%2,10,20+10*(i%8)][l]
    const minus=g && !l?true:Math.floor(i/9)%2===1
    const base=1+(13*i)%(max-b)
    const a=minus?base+b:base
    const result=minus?base:base+b
    const op=minus?'−':'+'
    const k=b<10?0:b<100?1:2
    const explain=minus && !k && a%10<b?
      `Recule de ${a%10} jusqu’à ${a-a%10}, puis encore de ${b-a%10}.`:
      `${minus?'Recule':'Avance'} de ${qty(b/10**k,names[k])} à partir de ${a}.`
    return row({a,b,minus},`Fais un saut : ${a} ${op} ${b}.`,result,explain+` Tu arrives à ${result}.`)
  }
  if (g===0 && l===1) {
    const b=pos?small:1+Math.floor(i/2)%9
    const a=pos?1+i*11%90:10*(1+i%10)
    const left=10-a%10
    return row({a,b,minus:!pos},`Calcule par étapes ${a} ${pos?'+':'−'} ${b}.`,pos?a+b:a-b,
      pos?(b>left?`Ajoute ${left} pour arriver à ${a+left}, puis encore ${b-left} pour arriver à ${a+b}.`:
        `Avance de ${b} unités à partir de ${a}. Tu arrives à ${a+b}.`):
        `Casse une dizaine. ${a} − ${b} = ${a-10} + (10 − ${b}) = ${a-b}.`)
  }
  if (!g && i%2) {
    const a=11+i*13%65, b=10+i*17%(91-a)
    const t=b-b%10, u=b%10
    return row({a,b,minus:false},`Additionne de tête ${a} et ${b}.`,a+b,
      `Ajoute les dizaines puis les unités. ${a} + ${t} = ${a+t}, puis ${a+t} + ${u} = ${a+b}.`)
  }
  const minus=g===2?!pos:g===1 && i%4===3
  const b=g===2?(10*(1+(l===0?0:l===1?1:2+Math.floor(i/4)%2))-(minus || i%4===0?1:2)):
    g===1 && !minus?9+10*l:9
  const step=Math.ceil(b/10)*10, gap=step-b
  const cap=g===0?max:g===1?[100,500,1000][l]:[500,2000,10000][l]
  const a=step+(i*29+7)%(cap-2*step+1)
  const mid=minus?a-step:a+step
  const end=minus?a-b:a+b
  return row({a,b,minus},`Passe par une dizaine pour calculer ${a} ${minus?'−':'+'} ${b}.`,end,
    `${minus?'Retire':'Ajoute'} ${step} pour arriver à ${mid}. Puis ${minus?'ajoute':'retire'} ${gap} pour compenser. Tu trouves ${end}.`)
}

function problems(id,g,l,i) {
  function ask(data,prompt,value,unit,why) {
    return row({...data,unit},prompt,qty(value,unit),why+' On trouve '+qty(value,unit)+'.','problem')
  }
  const places=['classe','bibliothèque','librairie']
  const small=2+i%4
  const factor=2+Math.floor(i/4)%4
  if (id==='tout') {
    if (g && i%6===5) {
      // Tous les calculs monétaires se font en centimes entiers.
      const a=115+l*200+i*3, b=30+i%7*10
      const other=g===1?b+' centimes':price(b)+' €'
      return row({a,b,kind:'price',unit:'€'},`Un carnet coûte ${price(a)} € et un crayon coûte ${other}. Combien coûtent-ils ensemble en euros ?`,price(a+b)+' €',
        `Un euro vaut 100 centimes. Additionne en centimes, ${a} + ${b} = ${a+b}. Cela donne ${price(a+b)} €.`,'problem')
    }
    const max=[[20,50,100],[100,500,1000],[600,3000,10000]][g][l]
    const total=max-i*47%Math.floor(max/2)
    const b=2+(i*13)%(total-5)
    const a=total-b, kind=i%(g?5:3)
    const data={a,b,kind}
    switch (kind) {
      case 0: return ask(data,`La ${places[l]} reçoit ${a} livres le matin et ${b} livres le soir. Combien de livres reçoit-elle en tout ?`,
        total,'livre',`Réunis les deux arrivages. ${a} + ${b} = ${total}.`)
      case 1: return ask(data,`Il y a ${total} livres dans deux caisses. La première contient ${b} livres. Combien y en a-t-il dans la seconde ?`,
        a,'livre',`Enlève la partie connue du total. ${total} − ${b} = ${a}.`)
      case 2: return ask(data,`On donne ${b} livres. Il en reste ${a}. Combien de livres avait-on au début ?`,
        total,'livre',`Remets les livres donnés avec ceux qui restent. ${a} + ${b} = ${total}.`)
      case 3: return ask(data,`Un club a ${total} livres et un autre en a ${b}. Combien de livres de plus le premier club a-t-il ?`,
        a,'livre',`Compare les deux collections. L’écart vaut ${total} − ${b} = ${a}.`)
      case 4: return ask(data,`La première école possède ${a} livres. Elle en a ${b} de moins que la seconde. Combien de livres a la seconde ?`,
        total,'livre',`La seconde école en a plus. Ajoute l’écart. ${a} + ${b} = ${total}.`)
    }
  }
  if (id==='etapes') {
    const scale=10**g
    const a=([5,12,19][l]+i%5)*scale
    const b=1+Math.floor(i/5)%(4*scale)
    if (g===2 && i%3===1) return ask({a,b,kind:'gap'},
      `Mia a ${a} cartes. Lou en a ${b} de plus que Mia. Combien de cartes ont-elles en tout ?`,a+a+b,'carte',
      `Lou a ${a} + ${b} = ${a+b} cartes. Réunis les deux collections, ${a} + ${a+b} = ${a+a+b}.`)
    const c=2+Math.floor(i/3)%(3*scale)
    const remove=i%2===0
    const end=remove?a+b-c:a+b+c
    if (!g && Math.max(a+b,end)>30) return
    return ask({a,b,c,remove},`Mia a ${a} cartes. Elle reçoit ${qty(b,'carte')} puis ${remove?'donne':'reçoit'} ${c} cartes. Combien de cartes a-t-elle à la fin ?`,end,'carte',
      `Après le premier don, ${a} + ${b} = ${a+b}. Ensuite, ${a+b} ${remove?'−':'+'} ${c} = ${end}.`)
  }
  if (id==='lots') {
    const groups=g?2+i%8:small
    const kind=g===2 && l===2 && i%3===0?0:l
    const size=g===2 && l===2 && !kind?12+i*13%230:g===0?2+Math.floor(i/4)%5:g===1?2+Math.floor(i/8)%8:2+Math.floor(i/8)%9
    const total=groups*size
    const sum=Array(groups).fill(size).join(' + ')
    const check=g?`${groups} × ${size} = ${total}.`:`${sum} = ${total}.`
    const data={groups,size,kind}
    if (kind===0) return ask(data,`Il y a ${groups} sacs de ${size} billes chacun. Combien de billes en tout ?`,
      total,'bille',`Prends ${groups} fois ${size} billes. ${check}`)
    if (kind===1) return ask(data,`On répartit ${total} billes également entre ${groups} enfants. Combien de billes reçoit chaque enfant ?`,
      size,'bille',`Distribue une bille à chacun à chaque tour. ${g===2?total+' ÷ '+groups+' = '+size+'. ':''}Vérifie les ${groups} parts. ${check}`)
    return ask(data,`On range ${total} billes par sacs de ${size} billes. Combien de sacs remplit-on ?`,
      groups,'sac',`Compte les groupes de ${size}. ${check} Il faut ${groups} groupes.`)
  }
  if (id==='mixte') {
    const a=small+l, b=factor+g, c=2+i%7
    const d=g===2 && l===2?2+Math.floor(i/7)%4:0
    const n=a*b, m=d?c*d:c
    if (d) return ask({a,b,c,d,kind:'both'},`Dans la salle, ${a} rangées ont chacune ${b} chaises et ${c} autres rangées ont chacune ${d} chaises. Combien de chaises y a-t-il ?`,
      n+m,'chaise',`Les premières rangées donnent ${a} × ${b} = ${n}. Les autres donnent ${c} × ${d} = ${m}. Réunis les deux groupes, ${n} + ${m} = ${n+m}.`)
    const remove=l===1
    return ask({a,b,c,d,kind:remove?'remove':'add'},`La salle contient ${a} rangées de ${b} chaises. On ${remove?'retire':'ajoute'} ${c} chaises. Combien y en a-t-il maintenant ?`,
      remove?n-c:n+c,'chaise',`Compte les places, ${a} × ${b} = ${n}. Puis ${n} ${remove?'−':'+'} ${c} = ${remove?n-c:n+c}.`)
  }
  const a=small, b=2+Math.floor(i/4)%8
  if (l===2 && i>=32) {
    const c=2+Math.floor((i-32)/16)
    if (a*b*c>=100) return
    return ask({a,b,c,kind:l},`Un badge associe une forme, une couleur et une lettre. Tu as ${a} formes, ${b} couleurs et ${c} lettres. Combien de badges différents sont possibles ?`,
      a*b*c,'badge',`Trace un arbre. Les deux premiers choix donnent ${a} × ${b} = ${a*b} couples. Ajoute ${c} branches à chacun. On obtient ${a*b} × ${c} = ${a*b*c}.`)
  }
  if (l===2) return ask({a,b,kind:l},`Pour créer un badge, tu choisis une forme parmi ${a} et une couleur parmi ${b}. Toutes les associations sont possibles. Combien de badges différents peux-tu créer ?`,
    a*b,'badge',`Dessine un tableau de ${a} lignes et ${b} colonnes. Une case par couple donne ${a} × ${b} = ${a*b}.`)
  return ask({a,b,kind:l},l===0?`Inès a ${b} perles. Éli en a ${a} fois plus. Combien de perles a Éli ?`:
    `Inès a ${a*b} perles. Éli en a ${a} fois moins. Combien de perles a Éli ?`,
    l===0?a*b:b,'perle',l===0?`Prends ${a} groupes de ${b}. ${a} × ${b} = ${a*b}.`:
      `Partage en ${a} parts. ${a*b} ÷ ${a} = ${b}. Vérifie, ${a} × ${b} = ${a*b}.`)
}

// Les énoncés identiques ont la même signature entre classes. Une question
// n'appartient qu'au premier palier où elle est rencontrée. Aucun retirage.
const builders={represent:integers,fractions,calculate:arithmetic,problems}
const cache=new Map()
export function numbers2(id,grade,level) {
  const name=grade+'/'+id
  if (!cache.has(name)) {
    const g=['CP','CE1','CE2'].indexOf(grade)
    const factory=builders[cycleTopic(id).skill]
    const seen=new Set()
    const pools=range(3).map(l=>{
      const pool=[]
      // Deux sens de lecture au CP, couples des tables et recherche de signe.
      const length={
        numeration:g?72:82,balance:l?121:165,facteurs:121,ordinal:120,
      }[id] ?? 72
      for (let i=0;i<length;i++) {
        const q=factory(id,g,l,i)
        if (!q || seen.has(q.prompt)) continue
        seen.add(q.prompt)
        pool.push(q)
      }
      return pool
    })
    cache.set(name,pools)
  }
  return cache.get(name)[level]
}
