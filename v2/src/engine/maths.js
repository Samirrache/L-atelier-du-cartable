import { spaceTopic } from '../content/space.js'
import { spaceBank } from './space.js'
import { cycleTopic } from '../content/numbers2.js'
import { numberTopic } from '../content/numbers3.js'
import { numbers3 } from './numbers3.js'
import { spaceTopic3 } from '../content/space3.js'
import { geometry3 } from './space3.js'
import { dataTopic } from '../content/data-cycle.js'
import { dataBank } from './data-cycle.js'
import { numbers2 } from './numbers2.js'
// Les banques sont finies et énumérables. Les montants, fractions et
// décimaux sont construits en unités entières avant mise en forme.
const decimal = (n, scale) => (n / scale).toString().replace('.', ',')
const sequence = (n, make) => Array.from({ length:n }, (_, i) => make(i))
const result = (data, prompt, answer, explanation, key = data) =>
  ({ data, prompt, answer:String(answer), explanation, key })

function pair(a, b) { return [Math.min(a,b), Math.max(a,b)] }

export function maths(id, grade, level) {
  if (spaceTopic(id)) return spaceBank(id,grade,level)
  if (cycleTopic(id)) return numbers2(id,grade,level)
  if (numberTopic(id)) return numbers3(id,grade,level)
  if (spaceTopic3(id)) return geometry3(id,grade,level)
  if (dataTopic(id)) return dataBank(id,grade,level)
  const cp = grade === 'CP'
  const small = grade === 'CE1'
  const cm = grade.startsWith('CM')
  const cm1 = grade==='CM1'
  const limit = cp ? [10,20,100] : small ? [20,100,1000] : grade === 'CE2' ? [100,1000,10000] : [100,500,1000]
  const max = limit[level]
  const min = level ? limit[level-1] + 1 : 3
  const factor = level + 1
  // Un produit et son commuté appartiennent au premier palier qui les rencontre.
  const tables = small ? [[2,10],[3,5],[4,6,7,8,9]] : [[2,5,10],[3,4,6],[7,8,9]]
  const products = id==='produit' && !cm ? tables[level].flatMap(p=>
    sequence(10,j=>[p,j+1]).filter(([,q])=>!tables.slice(0,level).some(row=>row.includes(q)))) : []
  // Décompositions positives de 2 à 5. Conserver les quatre signatures de 5.
  if (id==='complement' && level===0) return [5,4,3,2].flatMap(target=>
    sequence(target-1,i=>complement(target,i+1)))
  function complement(target,start) {
    return result({target,start}, `Complète : ${start} + … = ${target}.`, target-start,
      `On cherche ce qui manque : ${target} − ${start} = ${target-start}.`)
  }
  const make = i => {
    // Parcourir aussi le haut des grands intervalles sans figer le second terme.
    const span = max - min + 1
    const n = min + (157*i) % span
    const b = 1 + (37*i + Math.floor(i/span) + 11) % (n-1)
    const a = n - b
    const x = 2 + i % 8
    const y = 2 + Math.floor(i / 8) % 8
    switch (id) {
      case 'addition':
        return result({a,b}, `Calcule : ${a} + ${b}.`, n,
          `On part de ${a} et on avance de ${b}. On vérifie : ${n} − ${b} = ${a}.`, pair(a,b))
      case 'soustraction':
        return result({n,b}, `Calcule : ${n} − ${b}.`, a, `On vérifie par l’addition : ${a} + ${b} = ${n}.`)
      case 'billes':
        return result({a,b}, `Il y a ${a} bille${a>1?'s':''} dans un sac et ${b} bille${b>1?'s':''} dans une boîte. Combien y a-t-il de billes en tout ?`,
          n, `On réunit les deux collections : ${a} + ${b} = ${n} billes.`, pair(a,b))
      case 'complement': {
        const target = level===1 ? 10 : 20
        const start = level===2 ? 11+i%9 : 1 + i % (target-1)
        return complement(target,start)
      }
      case 'comparaison':
        return result({n,b}, `Écris < ou > : ${i%2 ? n : b} … ${i%2 ? b : n}.`, i%2 ? '>' : '<',
          `${b} vient avant ${n} dans la suite des nombres.`, [n,b])
      case 'suite': {
        const step = [1,2,10][level]
        const start = 1 + i % [7,14,70][level]
        return result({start,step}, `Ajoute ${step} à chaque fois : ${start}, ${start+step}, ${start+step*2}, …`,
          start+3*step, `Le dernier pas donne ${start+step*2} + ${step} = ${start+3*step}.`)
      }
      case 'produit': {
        const p = cm ? 12 + level*30 + i%(level===2 ? 28 : 29) : products[i%products.length][0]
        const q = cm ? 2 + Math.floor(i/(level===2 ? 28 : 29))%8 : products[i%products.length][1]
        const explanation = small
          ? `On prend ${p} fois ${q} : ${Array(p).fill(q).join(' + ')} = ${p*q}.`
          : `On vérifie par la division : ${p*q} ÷ ${q} = ${p}.`
        return result({p,q}, `Calcule : ${p} × ${q}.`, p*q, explanation, pair(p,q))
      }
      case 'decomposition': {
        const low = [10,100,500][level] * (small?1:10)
        const high = [100,500,1000][level] * (small?1:10)
        const number = low + (i*37)%(high-low)
        const ranks = ['dizaines et unités','centaines, dizaines et unités','milliers, centaines, dizaines et unités']
        const parts = [...String(number)].map((digit,j,list) => Number(digit)*10**(list.length-j-1))
        return result({number}, `Décompose ${number} en ${ranks[String(number).length-2]}.`,
          parts.join(' + '), 'Chaque chiffre prend sa valeur selon sa position, en partant des unités à droite.')
      }
      case 'double': {
        const values = level===0 ? sequence(small?15:20, j=>j+1) :
          level===1 ? (small?[20,25,30,35,40,45,50]:[25,30,35,40,45,50,60,75]) :
            (small?[100,150,200,250,300,500]:[100,150,200,250,300,400,500,600])
        const value = values[Math.floor(i/2)%values.length]
        const half = i%2 === 1
        return result({value,half}, half ? `Quelle est la moitié de ${2*value} ?` : `Quel est le double de ${value} ?`,
          half?value:2*value, `Deux parts égales : ${value} + ${value} = ${2*value}.`)
      }
      case 'monnaie': {
        const price = x
        const qty = [2,3,5][level]
        const paid = [[20,50],[50,100],[50,100]][level][Math.floor(i/8)%2]
        return result({price,qty,paid}, `On achète ${qty} cahiers à ${price} € chacun avec un billet de ${paid} €. Combien doit-on rendre ?`,
          `${paid-price*qty} €`, `Coût : ${qty} × ${price} = ${price*qty} €. Monnaie : ${paid} − ${price*qty} = ${paid-price*qty} €.`)
      }
      case 'conversion': {
        const [from,to,ratio] = [['m','cm',100],['h','min',60], small?['€','centimes',100]:i%2?['km','m',1000]:['kg','g',1000]][level]
        const amount = x + (cm?10*y:0)
        const extra = level === 2 ? 10 + y : 0
        return result({amount,from,to,extra}, `Convertis ${amount} ${from}${extra?' et '+extra+' '+to:''} en ${to}.`,
          `${amount*ratio+extra} ${to}`, `1 ${from} = ${ratio} ${to}. On calcule ${amount} × ${ratio}${extra?' + '+extra:''}.`)
      }
      case 'decimaux': {
        const precision = cm1 && level===2 ? 1 : level
        const scale = 10**(precision+1)
        const p = scale*(precision===level ? x : x*10) + 10*(Math.floor(i/9)%(scale/10)) + 1+i%9
        const q = scale*y + 1+(i*3)%(scale-1)
        return result({p,q,scale}, `Calcule : ${decimal(p,scale)} + ${decimal(q,scale)}.`, decimal(p+q,scale),
          `On aligne les virgules. En ${['dixièmes','centièmes','millièmes'][precision]} : ${p} + ${q} = ${p+q}.`, pair(p,q).concat(scale))
      }
      case 'echelle': {
        // value est exprimé en dixièmes. Au CM1, ×100 et ×1 000
        // s’appliquent uniquement aux entiers.
        const value = cm1 && level>0 ? (10+i%90)*10 : (1 + Math.floor(i/9)%9)*10 + 1 + i%9
        const power = 10**factor
        return result({value,power}, `Calcule : ${decimal(value,10)} × ${power}.`, value*power/10,
          `Chaque chiffre se décale de ${factor} rang${factor>1?'s':''} vers la gauche dans le tableau de numération.`)
      }
      case 'fraction': {
        const d = [2,4,10][level]
        const num = cm1 ? 1 : level===2 ? [3,7,9][i%3] : d-1
        const total = d*(2+Math.floor(i/(level===2?3:1))%30)
        return result({num,d,total}, `Calcule ${num}/${d} de ${total}.`, total/d*num,
          `Une part vaut ${total} ÷ ${d} = ${total/d}. On prend ${num} part${num>1?'s':''} : ${total/d} × ${num}.`)
      }
      case 'division': {
        const divisor = grade==='6e' && level===2 ? 11+i%89 :
          level===2 ? 8+i%2 : 2+level*3+i%3
        const dividend = divisor*(2+Math.floor(i/3)%30+level*10) + (level ? i%divisor : 0)
        const q = Math.floor(dividend/divisor)
        const r = dividend%divisor
        return result({dividend,divisor}, `Donne le quotient et le reste de la division euclidienne de ${dividend} par ${divisor}.`,
          `Quotient ${q}, reste ${r}`, `${dividend} = ${divisor} × ${q} + ${r} et le reste est inférieur à ${divisor}.`)
      }
      case 'proportion': {
        const quantity = 2 + Math.floor(i/8)%4
        const price = quantity*x
        const lots = [2,3,5][level]
        const target = cm ? quantity*lots : [quantity*2,quantity*3+1,quantity*5-1][level]
        const explanation = cm
          ? !cm1 && level===2
            ? `Deux lots coûtent ${2*price} € et trois lots coûtent ${3*price} €. Ensemble, cela fait ${2*price} + ${3*price} = ${5*price} €.`
            : `${target} cahiers font ${lots} lots de ${quantity}. Le prix est donc ${lots} fois celui du lot : ${lots} × ${price} € = ${lots*price} €.`
          : `Un cahier coûte ${price} ÷ ${quantity} = ${x} €. Pour ${target} cahiers : ${target} × ${x} = ${target*x} €.`
        return result({price,quantity,target}, `${quantity} cahiers coûtent ${price} €. Au même prix unitaire, combien coûtent ${target} cahiers ?`,
          `${x*target} €`, explanation)
      }
      case 'rectangle': {
        const width = x + level*8
        const length = width + y
        const area = Math.floor(i/64)%2 === 1
        if (cm1 && area) {
          return result({width,length,area}, `Un rectangle est pavé de ${width} rangées de ${length} carreaux de 1 cm². Quelle est son aire en cm² ?`,
            `${width*length} cm²`, `On compte les carreaux : ${width} × ${length} = ${width*length}. Chaque carreau couvre 1 cm².`)
        }
        return result({width,length,area}, `Un rectangle mesure ${length} cm sur ${width} cm. Calcule ${area?'son aire en cm²':'son périmètre en cm'}.`,
          area ? `${width*length} cm²` : `${2*(width+length)} cm`,
          area ? `Aire = longueur × largeur = ${length} × ${width} cm².` : `On additionne les quatre côtés : ${length} + ${width} + ${length} + ${width} = ${2*(width+length)} cm.`)
      }
      default: return college(id, level, i, x, y, grade)
    }
  }
  return sequence(240, make)
}

function college(id, level, i, x, y, grade) {
  const z = 2 + Math.floor(i/64)
  switch (id) {
    case 'priorites': {
      const implicit = [`${x} + ${y} × ${z}`, `(${x} + ${y}) × ${z}`, `${x} × (${y} + ${z}) − ${z}`][level]
      const expression = grade==='6e' ? [`${x} + (${y} × ${z})`, implicit, `(${x} × (${y} + ${z})) − ${z}`][level] : implicit
      return result({x,y,z,expression}, `Calcule : ${expression}.`,
        [x+y*z,(x+y)*z,x*(y+z)-z][level],
        [grade==='6e' ? `On calcule le produit entre parenthèses : ${x} + ${y*z}.` : `La multiplication est prioritaire : ${x} + ${y*z}.`,
          `On calcule la parenthèse : ${x+y} × ${z}.`,
          `On calcule la parenthèse puis le produit : ${x*(y+z)} − ${z}.`][level], implicit)
    }
    case 'somme': {
      const d = 2 + i%7
      const k = [1,2,4][level]
      const p = 1 + Math.floor(i/7)%(d-1)
      const q = 1 + Math.floor(i/9)%(d*k-1)
      return result({p,q,d,k}, `Calcule ${p}/${d} + ${q}/${d*k}. Écris la réponse sous forme de fraction de dénominateur ${d*k}.`,
        `${p*k+q}/${d*k}`, `${p}/${d} = ${p*k}/${d*k}. On additionne les numérateurs : ${p*k} + ${q}.`,
        k===1 ? [...pair(p,q),d,k] : [p,q,d,k])
    }
    case 'duree': {
      const h = x+level*5
      const decimalHour = level===2 && !grade.startsWith('CM')
      const m = [0,5*y,decimalHour ? [15,30,45][y%3] : 5*y+2][level]
      return result({h,m,decimalHour}, `Convertis ${h} h${m?' '+m+' min':''} en ${decimalHour?'heures décimales':'minutes'}.`,
        decimalHour ? decimal(h*60+m,60)+' h' : (h*60+m)+' min',
        decimalHour ? `On ajoute ${m}/60 d’heure à ${h} h.` : `Une heure vaut 60 minutes : ${h} × 60 + ${m}.`)
    }
    case 'remise': {
      const price = (x*10+y)*[10,4,2][level]
      const rate = [10,25,15][level]
      const discount = price*rate
      return result({price,rate}, `Un vélo coûte ${price} €. Une remise de ${rate} % est appliquée. Quel est le prix final ?`,
        decimal(price*100-discount,100)+' €', `Remise : ${price} × ${rate} ÷ 100 = ${decimal(discount,100)} €. On la soustrait au prix de départ.`)
    }
    case 'angle': {
      const p = [30+x*5,[31,32,33,34,36,37,38,39][x-2],41+x][level]
      const q = [20+y*5,20+y*3,98+y][level]
      return result({p,q}, `Deux angles d’un triangle mesurent ${p}° et ${q}°. Combien mesure le troisième ?`,
        (180-p-q)+'°', `La somme des trois angles vaut 180°. On calcule 180° − (${p}° + ${q}°).`,pair(p,q))
    }
    case 'relatifs': {
      const p = -x-level*10
      const q = level===2 ? -y : y
      if (grade!=='5e' && level===2 && i%128>=64) {
        return result({p,q,multiply:true}, `Calcule : (${p}) × (${q}).`, p*q,
          `Deux facteurs négatifs donnent un produit positif : ${-p} × ${-q}.`,pair(p,q))
      }
      const subtract = level===1
      return result({p,q,subtract}, `Calcule : (${p}) ${subtract?'−':'+'} (${q}).`, subtract?p-q:p+q,
        subtract ? `Soustraire ${q} revient à ajouter son opposé : (${p}) + (-${q}).` :
          q<0 ? 'On additionne les distances à zéro et on garde le signe négatif.' :
          `Depuis ${p}, on avance de ${q} unités vers la droite.`)
    }
    case 'equation': {
      const a = x+4
      const c = level===0 ? 0 : z-1
      const b = level===2 ? 3*y : y
      const target = level===2 ? -y : y
      const d = (a-c)*target+b
      const constant = d===0 ? '' : ` ${d<0?'−':'+'} ${Math.abs(d)}`
      const rhs = c ? `${c===1?'':c}x${constant}` : d
      return result({a,b,c,d}, `Résous : ${a}x + ${b} = ${rhs}.`, 'x = '+target,
        `On soustrait ${c ? (c===1?'x':c+'x')+' puis ' : ''}${b} aux deux membres : ${a-c}x = ${d-b}. On divise les deux membres par ${a-c}.`)
    }
    case 'developper': {
      const k = 2+level*3+i%3
      const expand = level<2
      return result({k,x,y,expand}, expand ? `Développe : ${k}(${x}x − ${y}).` :
        `Factorise ${k*x}x + ${k*y} par ${k}.`,
        expand ? `${k*x}x − ${k*y}` : `${k}(${x}x + ${y})`,
        expand ? `On multiplie chacun des deux termes par ${k}.` : `On divise chaque coefficient par le facteur commun ${k}.`)
    }
    case 'pythagore': {
      const [p,q] = [[3,4],[5,12],[8,15]][level]
      const a = p*(1+i%12)
      const b = q*(1+i%12)
      const hyp = Math.sqrt(a*a+b*b)
      return result({a,b}, `Le triangle ABC est rectangle en A. AB = ${a} cm et AC = ${b} cm. Calcule BC.`,
        hyp+' cm', `D’après Pythagore, BC² = ${a}² + ${b}² = ${hyp*hyp}. BC est positif et ${hyp}² = ${hyp*hyp}.`)
    }
    case 'puissances': {
      const expression = [`10^${x} × 10^${y}`,`10^${x} ÷ 10^${y}`,`(10^${x})^${y}`][level]
      const exponent = [x+y,x-y,x*y][level]
      return result({x,y,expression}, `Écris ${expression} sous la forme 10^n (n entier).`,
        '10^'+exponent, [`Le produit réunit ${x} puis ${y} facteurs 10, soit ${x+y} facteurs.`,
          x===y ? 'Un nombre non nul divisé par lui-même vaut 1, soit 10^0.' :
            `On simplifie ${Math.min(x,y)} facteurs 10 communs. Il en reste ${Math.abs(x-y)} au ${x>y?'numérateur':'dénominateur'}, donc l’exposant est ${x-y}.`,
          `On multiplie ${y} groupes de ${x} facteurs 10, soit ${x} × ${y} = ${x*y} facteurs.`][level],
        level===0 ? pair(x,y) : expression)
    }
    case 'scientifique': {
      const exponent = [4,7,-4][level]
      const coefficient = x*10+y
      const number = level===2 ? decimal(coefficient,100000) : String(coefficient*10**(exponent-1))
      return result({number}, `Donne l’écriture scientifique de ${number}.`, `${decimal(coefficient,10)} × 10^${exponent}`,
        `On place la virgule après le premier chiffre non nul. Le déplacement de ${Math.abs(exponent)} rangs donne l’exposant ${exponent}.`)
    }
    case 'arrondi': {
      const scale = 10**level
      const raw = (x*10+y)*10 + i%10
      const rounded = Math.floor((raw+5)/10)
      return result({raw,scale}, `Arrondis ${decimal(raw,scale*10)} ${['à l’unité','au dixième','au centième'][level]}. En cas d’égalité, choisis la valeur supérieure.`,
        decimal(rounded,scale), `Le chiffre suivant est ${raw%10}. ${raw%10>=5?'On augmente de 1 le dernier chiffre conservé.':'On conserve les chiffres jusqu’au rang demandé.'}`)
    }
    default: throw new RangeError('Notion inconnue')
  }
}
