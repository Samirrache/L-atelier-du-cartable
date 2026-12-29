import { numberTopic4 } from '../content/numbers4.js'
import { questions4 } from './numbers4.js'
import { modelRefs, numberTopic } from '../content/numbers3.js'
import { number } from './pronunciation.js'

const groupDigits = new Intl.NumberFormat('fr-FR', { useGrouping: 'always' })
const whole = n => groupDigits.format(n).replaceAll('\u202f', ' ')
const ord = ['unités', 'dizaines', 'centaines', 'milliers', 'dizaines de milliers', 'centaines de milliers',
  'millions', 'dizaines de millions', 'centaines de millions']
const names = ['unité', 'dixième', 'centième', 'millième']
const sign = (a, b) => a < b ? '<' : a > b ? '>' : '='
const gcd = (a, b) => b ? gcd(b, a % b) : a
const f = (a, b) => a + '/' + b
const exact = (a, b) => f(a / gcd(a, b), b / gcd(a, b))
const cap = (grade, level) => (grade === 'CM1' ? [4, 5, 6] : [6, 8, 9])[level]
const precision = (grade, level) => Math.min(level + 1, grade === 'CM1' ? 2 : 3)
const values = (n, l, g) => 10 ** (cap(g, l) - 1) + (n * 71591 + 907) % (9 * 10 ** (cap(g, l) - 1)-111)
const parts = (g, l) => (g === 'CM1' ? [4, 8, 20] : [4, 12, 60])[l]
const letters = 'ABCDE'
const yes = value => value ? 'oui' : 'non'

function dec(n, places) {
  const s = String(n).padStart(places + 1, '0')
  if (!places) return s
  const tail = s.slice(-places).replace(/0+$/, '')
  return s.slice(0, -places) + (tail ? ',' + tail : '')
}
function row(prompt, answer, explanation, values, options = {}) {
  const { type = 'free', ...data } = options
  return { prompt, answer: String(answer), explanation, key: data.figure ? [prompt,data.figure] : undefined,
    data: { values, format: 'number', ...data }, type }
}
const models = {
  ranks(i, level, grade) {
    const n = values(i, level, grade)
    const pos = i % cap(grade, level)
    const scale = 10 ** pos
    const groups = Math.floor(n / scale)
    const digit = groups % 10
    const variant = i % 3
    const requests = ['le chiffre', 'la valeur du chiffre', 'le nombre de groupes complets']
    const term = variant === 2 ? ' de ' + whole(scale) : ' des ' + ord[pos]
    return row(`Dans ${whole(n)}, indique ${requests[variant]}${term}.`, [digit, digit * scale, groups][variant],
      `Le rang correspond à des groupes de ${whole(scale)}. Il y en a ${whole(groups)} en tout. Le chiffre de ce rang est ${digit} et vaut ${whole(digit * scale)}.`,
      [n, scale, variant])
  },
  words(i, level, grade) {
    const n = i % 6 === 0 ? 10 ** cap(grade, level) - 1 : values(i, level, grade)
    const name = number(n)
    const read = i % 2 === 0
    return row(read ? `Écris « ${name} » en chiffres.` : `Écris ${whole(n)} en lettres.`, read ? n : name,
      `${whole(n)} s’écrit « ${name} ». Lis chaque classe de nombres séparément, des plus grands groupes aux unités.`,
      [n, read], { format: read ? 'number' : 'words' })
  },
  packs(i, level, grade) {
    const p = 11 + i * (level + 1), u = 13 + i % 8, scale = 10 ** (level + 1)
    const n = p * scale + u
    return i % 2 === 0
      ? row(`Une collection contient ${p} paquets de ${scale} jetons et ${u} jetons isolés. Combien de jetons contient-elle ?`, n,
        `${p} × ${scale} + ${u} = ${whole(n)} jetons.`, [p, scale, u, false])
      : row(`Tu dois réunir ${whole(n)} jetons. Tu as déjà ${p} paquets de ${scale} jetons. Combien de jetons isolés faut-il ajouter ?`, u,
        `${p} × ${scale} = ${whole(n-u)}. Il manque ${whole(n)} − ${whole(n-u)} = ${u} jetons.`, [p, scale, u, true])
  },
  compareWhole(i, level, grade) {
    const a = values(i, level, grade), b = a + [0, 1, -1][i % 3] * (2 + level)
    if (i % 4 === 3) {
      const step=10**(level+1), lower=Math.floor(a/step)*step
      const n=a===lower?a+1:a
      return row(`Entre quels multiples consécutifs de ${step} se trouve ${whole(n)} ? Écris les deux multiples séparés par un point-virgule.`,
        whole(lower)+' ; '+whole(lower+step),
        `${whole(lower)} < ${whole(n)} < ${whole(lower+step)}. Les deux bornes diffèrent de ${step}.`,
        [n,step,'bounds'],{format:'list'})
    }
    if (i % 3 === 0) return row(`Donne un nombre entier strictement compris entre ${whole(a-1)} et ${whole(a+1)}.`,
      a, `Le seul entier qui est supérieur à ${whole(a-1)} et inférieur à ${whole(a+1)} est ${whole(a)}.`, [a, b, true])
    return row(`Complète avec <, = ou > : ${whole(a)} … ${whole(i % 4 ? b : a)}.`, sign(a, i % 4 ? b : a),
      `Compare les chiffres à partir du rang le plus élevé. ${whole(a)} ${sign(a, i % 4 ? b : a)} ${whole(i % 4 ? b : a)}.`,
      [a, i % 4 ? b : a, false], { format: 'text' })
  },
  orderWhole(i, level, grade) {
    const n = values(i, level, grade)
    const order = [n, n + 11, n + 110]
    const down = i % 2 === 1
    if (down) order.reverse()
    return row(`Range ${whole(n+11)}, ${whole(n+110)} et ${whole(n)} du plus ${down ? 'grand au plus petit' : 'petit au plus grand'}. Sépare-les par des points-virgules.`,
      order.map(whole).join(' ; '), `En comparant les chiffres à partir de la gauche, on obtient ${order.map(whole).join(down ? ' > ' : ' < ')}.`,
      [n, down], { format: 'list', type: 'ordering' })
  },
  lineWhole(i, level) {
    const step = 10 ** (level + 1)
    const start = (5 + i) * step
    return lineTask(start, step, i, String, 'numération')
  },
  multiples(i, level) {
    const d = 2 + (i + level * 2) % 9
    const n = (2 + i + level) * d + (i % 3 === 0 ? 1 : 0)
    const truth = n % d === 0
    const askDivisor = i % 2 === 0
    const text = askDivisor ? `${d} est-il un diviseur de ${n}` : `${n} est-il un multiple de ${d}`
    return row(`${text} ? Réponds par oui ou non.`, yes(truth), truth ? `${d} × ${n/d} = ${n}. Le partage est exact.`
      : `${n} = ${d} × ${Math.floor(n/d)} + ${n%d}. Le reste est non nul.`, [n, d], { format: 'text' })
  },
  divisorList(i, level) {
    if (level === 2 && i % 2) {
      const a = 2 + i % 8, b = a + 3
      const lcm = a * b / gcd(a, b)
      return row(`Quel est le plus petit multiple commun non nul de ${a} et ${b} ?`, lcm,
        `Écris les multiples positifs des deux nombres. Le premier nombre présent dans les deux listes est ${lcm}.`, [a, b, 'multiple'])
    }
    const a = 8 + i % 17, b = level === 2 ? 12 + i % 17 : 0
    const limit = level === 0 ? 2 : 1
    const ds = Array.from({ length: a }, (_, k) => k + 1).filter(d => a % d === 0 && b % d === 0)
    if (level === 0) {
      const n = 44 + 2 * i
      return row(`Quel est le plus petit diviseur de ${n} qui soit supérieur à 1 ?`, limit,
        `${n} = 2 × ${n/2}. Deux est le premier entier supérieur à un.`, [n, 0, 'smallest'])
    }
    return row(`Liste tous les diviseurs ${b ? 'communs à ' + a + ' et ' + b : 'de ' + a} dans l’ordre croissant. Sépare-les par des points-virgules.`, ds.join(' ; '),
      `Un diviseur donne un reste nul. En essayant les facteurs possibles dans l’ordre, on obtient : ${ds.join(', ')}.`,
      [a, b, 'list'], { format: 'list' })
  },
  share(i, level, grade) {
    const d = grade === '6e' && level === 0 ? 4 : [4, 6, 10][level]
    const n = 1 + i % (d - 1)
    if (i % 3 === 2) return row(`Complète en parts de même taille : ${n}/${d} + …/${d} = 1. Donne le numérateur manquant.`,
      d - n, `L’unité contient ${d} parts. Il manque ${d} − ${n} = ${d-n} parts.`, [n, d, true])
    return row('Quelle fraction de l’unité est marquée sur cette bande ? Écris une fraction.', f(n, d),
      `La bande entière représente une unité partagée en ${d} parts égales. ${n===1?'Une part est marquée':n+' parts sont marquées'}, soit ${f(n,d)}.`,
      [n, d, false], { format: 'fraction', type: 'visual', figure: ['numberstrip', n, d] })
  },
  mixed(i, level, grade) {
    const d = parts(grade, level), w = 1 + i % 5, r = 1 + Math.floor(i/5) % (d-1)
    const n = w * d + r, kind = i % 3
    const ask = [`Écris ${f(n,d)} comme un entier plus une fraction inférieure à 1.`,
      `Écris ${w} + ${f(r,d)} sous la forme d’une seule fraction.`,
      `Entre quels entiers consécutifs se trouve ${f(n,d)} ? Sépare-les par un point-virgule.`][kind]
    return row(ask, [w+' + '+f(r,d), f(n,d), w+' ; '+(w+1)][kind],
      `${n} = ${w} × ${d} + ${r}, donc ${f(n,d)} = ${w} + ${f(r,d)}. Cette fraction est supérieure à ${w} et inférieure à ${w+1}.`,
      [n, d, kind], { format: ['mixed', 'fraction', 'list'][kind], type: 'fraction' })
  },
  lineFraction(i, level, grade) {
    const d = parts(grade, level)
    return lineTask(grade === '6e' ? 0 : i % 5 * d, 1, i, n => n ? f(n,d) : '0', 'fraction', d)
  },
  compareFraction(i, level, grade) {
    const d = grade === '6e' ? [4, 6, 12][level] : parts(grade, level)
    const a = 1 + i % (d*2)
    const e = i % 2 ? d : d/2
    const b = i % 4 === 0 ? (e === d ? a : Math.max(1, Math.floor(a/2))) : 1 + (i+level+1) % (e*2)
    if (grade === '6e' && i % 4 === 3) {
      const items = [f(a,d), '2 + 1/2', f(a+1,d)]
      return row(`Range ${items.join(' ; ')} dans l’ordre croissant et sépare tes réponses par des points-virgules.`,
        [items[0],items[2],items[1]].join(' ; '), `Les deux fractions sont inférieures à 2,5. À dénominateur identique, le numérateur le plus petit donne la fraction la plus petite.`,
        [a, d, 'list'], { format: 'fraction-list', type: 'ordering' })
    }
    // Les comparaisons utilisent un dénominateur commun, ici d.
    const right = b * (d/e)
    const result = sign(a, right)
    return row(`Complète avec <, = ou > : ${f(a,d)} … ${f(b,e)}.`, result,
      `${f(b,e)} = ${f(right,d)}. Les deux fractions sont en parts de même taille. On compare ${a} et ${right}.`, [a, d, b, e], { format: 'text', type: 'fraction' })
  },
  quotientFraction(i, level) {
    const b = [2, 4, 3][level], a = b * (i+1) + i % b
    if (i % 3 === level) return row(`Complète : ${b} × … = ${a}. Donne une valeur exacte, sous forme de fraction si nécessaire.`,
      f(a,b), `Le nombre qui, multiplié par ${b}, donne ${a} est ${a} ÷ ${b}, soit ${f(a,b)}.`, [a, b, 'quotient'], { format: 'ratio' })
    const form = a % b === 0 ? 'entier' : b === 3 ? 'non décimal' : 'décimal non entier'
    return row(`Classe ${f(a,b)} : entier, décimal non entier ou non décimal ?`, form,
      a % b === 0 ? `${a} est un multiple de ${b} : le quotient est ${a/b}.`
        : b === 3 ? `Après simplification, le dénominateur est 3. Aucun produit par une puissance de dix ne rend ce quotient entier.`
          : `${f(a,b)} = ${f(a*(100/b),100)}. Il a une écriture à virgule finie et n’est pas entier.`, [a, b, 'class'], { format: 'text' })
  },
  fractionSum(i, level, grade) {
    const d = parts(grade, level), e = level === 0 ? d : d/2
    const b = 1 + i % (e-1), a = 1 + b * (d/e) + Math.floor(i/2)
    const subtraction = i % 2 === 0, c = b * (d/e), n = subtraction ? a-c : a+c
    return row(`Calcule ${f(a,d)} ${subtraction ? '−' : '+'} ${f(b,e)}. Donne une fraction.`, f(n,d),
      `${f(b,e)} = ${f(c,d)}. On ${subtraction ? 'soustrait' : 'additionne'} les numérateurs, d’où ${f(n,d)}.`,
      [a, d, b, e, subtraction], { format: 'fraction', type: 'fraction' })
  },
  fractionOf(i, level) {
    const d = [3, 4, 8][level], n = 1 + i % (d-1), group = 3 + i
    const length = i % 2 === 0, unit = length ? 'cm' : ''
    return row(length ? `Un ruban mesure ${group*d} cm. Combien de centimètres mesurent ses ${f(n,d)} ?`
      : `Dans une boîte de ${group*d} crayons, combien de crayons représentent les ${f(n,d)} de la boîte ?`,
      n * group, `Une part vaut ${group*d} ÷ ${d} = ${group}${unit ? ' '+unit : ' crayons'}. On prend ${n===1?'une part':n+' parts'} : ${group} × ${n} = ${group*n}.`,
      [n, d, group*d], { unit, type: 'problem' })
  },
  fractionProduct(i, level) {
    const d = [4, 5, 7][level], b = 1 + i % (d-1), a = 2 + i
    return row(`Calcule ${a} × ${f(b,d)} et donne le résultat sous forme de fraction.`, exact(a*b,d),
      `On réunit ${a} groupes de ${f(b,d)}. Le numérateur devient ${a*b} et le dénominateur reste ${d}.`, [a,b,d],
      { format: 'fraction', type: 'fraction' })
  },
  decimalSwitch(i, level, grade) {
    const places = precision(grade, level), base = 10 ** places
    if (grade === '6e' && i % 3 === 2) {
      const [a, b] = [[1,4],[1,2],[3,4],[3,2],[4,2],[5,2]][Math.floor(i/3)%6]
      const back = (i+level) % 2 === 0
      const d = dec(a*100/b, 2)
      return row(back ? `Écris ${d} sous forme de fraction.` : `Écris ${f(a,b)} avec une virgule si nécessaire.`,
        back ? f(a,b) : d, `${f(a,b)} = ${f(a*100/b,100)} = ${d}.`, [a,b,back,'usual'], { format: back ? 'fraction' : 'number' })
    }
    if (grade !== '6e' && i % 4 === 2) {
      const [a,b] = [[1,2],[1,4],[3,4],[3,2]][(Math.floor(i/4) + level)%4]
      return row(`Écris ${f(a,b)} en écriture à virgule.`, dec(a*100/b,2),
        `${f(a,b)} = ${f(a*100/b,100)}. Cette fraction s’écrit ${dec(a*100/b,2)}.`, [a,b,false,'usual'])
    }
    const n = (i + 1) * (base + 1) + 2, kind = i % 3
    if (kind === 1) return row(`Écris ${dec(n,places)} en fraction de dénominateur ${base}.`, f(n,base),
      `On lit ${n} ${names[places]}s. Le dénominateur est ${base}.`, [n,base,kind],
      { format: 'denominator' })
    const integer = Math.floor(n/base), r = n % base
    const text = kind === 2 ? integer+' + '+f(r,base) : f(n,base)
    return row(`Donne l’écriture à virgule de ${text}.`, dec(n,places),
      `${f(n,base)} = ${integer} + ${f(r,base)}. Écris la partie entière puis les chiffres des parts après la virgule.`, [n,base,kind])
  },
  decimalRanks(i, level, grade) {
    const places = precision(grade, level), base = 10 ** places
    const n = (i+1) * base + (17*i+3) % (base-1) + 1
    const kind = i % 4
    const integer = Math.floor(n / base), r = n % base
    if (kind === 0) {
      const count = grade === '6e' ? 1 : 1 + i/4
      const smaller = names[places], bigger = names[places-1]
      return row(`Combien de ${smaller}s y a-t-il dans ${count} ${bigger}${count > 1 ? 's' : ''} ?`, count * 10,
        `Il y a dix ${smaller}s pour ${bigger==='unité'?'une':'un'} ${bigger}. On calcule ${count} × 10.`, [count,places,kind])
    }
    if (kind === 1) {
      return row(`Écris ${f(n,base)} sous la forme d’un entier plus une fraction inférieure à 1.`, integer+' + '+f(r,base),
        `${n} = ${integer} × ${base} + ${r}. On garde ${integer} unité(s) et ${r} ${names[places]}s.`,
        [n,base,kind], { format: 'mixed' })
    }
    if (kind === 2) {
      const tail = String(r).padStart(places,'0')
      const pieces = [...tail].map((digit,j) => f(digit,10**(j+1)))
      return row(`Décompose ${f(n,base)} en un entier et ${places === 1 ? 'une fraction de dénominateur 10' : 'des fractions de dénominateurs '+(places === 2 ? '10 et 100' : '10, 100 et 1 000')}. Garde tous les rangs, même les zéros.`,
        [integer,...pieces].join(' + '), `Écris d’abord ${integer} pour les unités, puis ${pieces.join(' + ')} pour les parts.`, [n,base,kind],
        { format: 'ranksum' })
    }
    const rank = 1 + i % places
    const digit = Math.floor(n / 10 ** (places-rank)) % 10
    return row(`Dans ${dec(n,places)}, quel est le chiffre des ${names[rank]}s ?`, digit,
      `Les rangs après la virgule sont les dixièmes, puis les centièmes et les millièmes. Le chiffre cherché est ${digit}.`, [n,base,kind,rank])
  },
  decimalLine(i, level, grade) {
    const p = precision(grade, level), base = 10 ** p
    const asFraction = grade !== '6e' && i % 4 < 2
    const step = [1, 2, 5][level]
    const start = base * (1 + i % 5) + (i % 3) * step
    return lineTask(start, step, Math.floor(i/2), asFraction ? n => f(n,base) : n => dec(n,p),
      asFraction ? 'fraction' : 'décimaux', base)
  },
  decimalCompare(i, level, grade) {
    const p = precision(grade, level), base = 10 ** p, n = 3 + i * (base + 11)
    const asFraction = grade !== '6e' && i % 4 < 2
    const write = v => asFraction ? f(v, base) : dec(v,p)
    const kind = Math.floor(i/2)%4
    const tail = grade === 'CM1' ? 'centièmes' : 'millièmes'
    if (kind === 0) {
      const other = i % 3 ? n+1 : n
      const rhs = asFraction && ! (other % 10) && base>10 ? f(other/10,base/10)
        : !asFraction && other===n ? write(other)+(write(other).includes(',') ? '0' : ',0') : write(other)
      return row(`Complète avec <, = ou > : ${write(n)} … ${rhs}.`, sign(n,other),
        `En écrivant les valeurs avec une même unité de rang, on compare ${n} et ${other} ${names[p]}s.`,
        [n,base,other,asFraction,kind], { format:'text' })
    }
    if (kind === 1) {
      const low = Math.floor(n/base)
      if (!(n % base)) return row(`Entre quels entiers consécutifs se trouve strictement ${write(n+1)} ? Sépare-les par un point-virgule.`,
        low+' ; '+(low+1), `${write(n+1)} dépasse ${low} sans atteindre ${low+1}.`,
        [n+1,base,low,asFraction,kind], { format:'list' })
      return row(`Entre quels entiers consécutifs se trouve strictement ${write(n)} ? Sépare-les par un point-virgule.`,
        low+' ; '+(low+1), `${write(n)} dépasse ${low} sans atteindre ${low+1}.`, [n,base,low,asFraction,kind], { format:'list' })
    }
    if (kind === 2) return row(`Intercale un nombre entre ${write(n-1)} et ${write(n+1)}. Utilise un nombre entier de ${names[p]}s. Écris-le ${asFraction ? 'sous forme de fraction' : 'avec une virgule si nécessaire'}.`,
      write(n), `Au rang des ${names[p]}s, il y a exactement ${n} parts entre ${n-1} et ${n+1}.`,
      [n,base,0,asFraction,kind], { format:asFraction?'fraction':'number' })
    const steps = [n,n+3,n+11]
    const down = i % 2 === 1
    if (down) steps.reverse()
    return row(`Range ${[n+3,n,n+11].map(write).join(' ; ')} dans l’ordre ${down ? 'décroissant' : 'croissant'}. Sépare les nombres par des points-virgules.`,
      steps.map(write).join(' ; '), `Utilise la même unité jusqu’aux ${tail} si nécessaire. On obtient ${steps.map(write).join(down?' > ':' < ')}.`,
      [n,base,down,asFraction,kind], { format:asFraction?'fraction-list':'list',type:'ordering' })
  },
  rounding(i, level, grade) {
    const places = grade === '6e' ? level : 0
    const label = ['à l’unité','au dixième','au centième'][places]
    if (grade==='6e') {
      const n=1+3*Math.floor(i/2)+i%2, scale=10**places
      const lower=Math.floor(n*scale/3), rounded=Math.floor((2*n*scale+3)/6)
      return row(`Donne l’arrondi de ${f(n,3)} ${label}.`, dec(rounded,places),
        `La division de ${n} par 3 se poursuit après la virgule. Les deux valeurs voisines au rang demandé sont ${dec(lower,places)} et ${dec(lower+1,places)}. La plus proche est ${dec(rounded,places)}.`,
        [n,3,places,'nondecimal'])
    }
    const n = 15000+17*(i+2)+level, factor = 10 ** precision(grade, level)
    const power = places + Math.log10(factor)
    const exactValue = dec(n,power)
    if (grade !== '6e' && i % 2) return row(`Quelle est la partie entière de ${exactValue} ?`,
      Math.floor(n/factor), `La partie entière se lit avant la virgule de ${exactValue}.`, [n,power,places,'int'])
    const rounded = Math.floor((n+factor/2)/factor)
    return row(`Arrondis ${exactValue} ${label}. En cas d’égalité, choisis la valeur supérieure.`,
      dec(rounded,places), `Au rang demandé, le chiffre suivant est ${Math.floor(n/(factor/10))%10}. L’arrondi vaut ${dec(rounded,places)}.`, [n,power,places,'round'])
  },
  facts(i, level) {
    const a = 2 + i % 8, b = 2 + (i + level) % 8, p = a*b
    const kind = i % 4
    return row(`Calcule ${[a+' + '+b, a+' × '+b, a+b+' − '+a, p+' ÷ '+b][kind]} de tête.`,
      [a+b,p,b,a][kind], `Rappelle-toi : ${a} + ${b} = ${a+b} et ${a} × ${b} = ${p}. Les opérations inverses permettent de vérifier.`, [a,b,kind])
  },
  compensation(i, level, grade) {
    const p = precision(grade,level), base = 10**p
    const plus = i % 2 === 0
    if (i % 3 === 0) {
      const step = 10*(grade === 'CM1' ? 1+i%4 : 1+i%10), b = step - (i%2+1), a = 200 + i*13, answer=plus?a+b:a-b
      return row(`Calcule ${a} ${plus?'+':'−'} ${b} de tête.`, answer,
        `${b} est à ${step-b} de ${step}. ${plus?'Ajoute':'Soustrais'} d’abord ${step}, puis ${plus?'retire':'ajoute'} ${step-b}. Tu trouves ${answer}.`, [a,b,0,plus])
    }
    const useCarry = grade === 'CM2' && level > 0 && plus
    const a = useCarry ? (10*i+8)*base + 3 : (444+1000*i)*base + Math.floor(base/2)
    const places = grade==='CM1' ? [base,10*base,100*base,base/10,1] : [base,10*base,100*base]
    const b = useCarry ? 5*base : (1+i%3) * places[i%places.length]
    return row(`Calcule ${dec(a,p)} ${plus?'+':'−'} ${dec(b,p)} de tête.`,
      dec(plus?a+b:a-b,p), `Repère le rang modifié. En ${names[p]}s : ${a} ${plus?'+':'−'} ${b} = ${plus?a+b:a-b}, ce qui donne ${dec(plus?a+b:a-b,p)}.`,
      [a,b,p,plus])
  },
  mentalProducts(i, level, grade) {
    const a = 2 + i, multiplex = [4,5,8,10][i % 4]
    if (grade === '6e') {
      const times = [2,4,2,3,4,5,4,5][i%8], divide = [2,3,4,5].includes(i%8)
      const word = ['le double de','le quadruple de','la moitié de','le tiers de','le quart de',
        '5 fois moins que','4 fois plus que','5 fois plus que'][i%8]
      const basic=103+2*i, n = divide ? times*basic : basic, value=divide?basic:n*times
      return row(`Quel nombre est ${word} ${n} ?`, value,
        `On ${divide?'divise':'multiplie'} par ${times} : ${n} ${divide?'÷':'×'} ${times} = ${value}.`, [n,times,divide,'ratio'])
    }
    if (level === 0 && grade === 'CM1') {
      const place = [10,100][i%2], digit = 2 + i % 7, times = 2 + i % 6
      return row(`Calcule ${times} × ${place*digit} de tête.`, times * place * digit,
        `${times} × ${digit} = ${times*digit}. Multiplie ensuite par ${place}.`, [times, place*digit, 'product'])
    }
    if (grade === 'CM1') {
      const n = 10 + a
      return row(`Calcule ${n} × ${multiplex} de tête.`, n*multiplex,
        `Décompose ${n} en 10 + ${a}. Calcule ${10*multiplex} + ${a*multiplex} = ${n*multiplex}.`, [n,multiplex,'product'])
    }
    const caseId = i % 9
    if (caseId === 8) {
      const x=20+10*level, y=3+i%6, m=2+i%5
      return row(`Calcule ${x+y} × ${m} de tête en décomposant le premier facteur.`, (x+y)*m,
        `On calcule ${x} × ${m} et ${y} × ${m}, puis on additionne ${x*m} + ${y*m} = ${(x+y)*m}.`,
        [x+y,m,'product'])
    }
    if (caseId === 0) {
      const x = i % 7 + 1, n = 2*x+1
      return row(`Quelle est la moitié de ${n} ?`, dec(n*5,1), `${n} = ${2*x} + 1. La moitié vaut ${x} + 0,5.`, [n,2,'divide'])
    }
    if (caseId === 1) {
      const n = 13 + i, b = 22 + i
      return row(`Calcule ${dec(n,1)} + ${dec(b,1)} de tête.`, dec(n+b,1),
        `En dixièmes, ${n} + ${b} = ${n+b}.`, [n,b,'add-tenths'])
    }
    if (caseId === 2) {
      const x = (2+i%6)*10**(level+1), y = (3+i%5)*100
      return row(`Calcule ${whole(x)} × ${whole(y)} de tête.`, x*y,
        `Multiplie d’abord les nombres de groupes, puis rétablis les facteurs 10, 100 ou 1 000.`, [x,y,'product'])
    }
    if (caseId === 3) {
      const d = level === 0 ? 4 : 8
      return row(`Calcule ${d*a} ÷ ${d} de tête.`, a, `Deux divisions successives par 2 donnent une division par 4. Une troisième donne une division par 8. Ici, ${d} × ${a} = ${d*a}.`, [d*a,d,'divide'])
    }
    const times = [2,2,5,50][caseId-4], n = 21 + 2*i
    const half = caseId === 5
    return row(half ? `Quelle est la moitié de ${dec(n,1)} ?` : `Calcule ${dec(n,1)} × ${times} de tête.`,
      half ? dec(n*5,2) : dec(n*times,1), half
        ? `Exprime le nombre en centièmes : ${n*10} centièmes. La moitié vaut ${n*5} centièmes, soit ${dec(n*5,2)}.`
        : `Travaille en dixièmes : ${n} × ${times} = ${n*times}.`,
      [n,times,half?'half-tenths':'times-tenths'])
  },
  powerTen(i, level, grade) {
    const shift = grade === '6e' ? Math.floor(i/2)%4 : grade === 'CM1' ? 1+i%3 : 1+level
    const integer = grade === 'CM1' && shift > 1
    const divide = !integer && i%2 === 1
    const p = integer ? 0 : 1
    const n = divide ? (i+7)*10**Math.max(0, shift-1) : i+7
    const reciprocal = grade === '6e' && divide && (i+level)%3 !== 0 && shift !== 0
    const factor = 10 ** shift
    return row(`Calcule ${dec(n,p)} ${reciprocal?'×':divide?'÷':'×'} ${reciprocal?dec(1,shift):whole(factor)}.`,
      dec(divide?n:n*factor,p+(divide?shift:0)), divide
        ? `Diviser par ${whole(factor)} réduit chaque valeur de rang par ce facteur. ${reciprocal?'Multiplier par '+dec(1,shift)+' revient à faire cette division.':''}`.trim()
        : `Multiplie la valeur de chaque chiffre par ${whole(factor)}. Chaque chiffre se décale de ${shift} rang(s) vers la gauche.`,
      [n,p,shift,divide])
  },
  estimate(i, level) {
    const unit = 10**(level+1), a = (i+3)*unit+2, b = (i%5+2)*unit+1, plus = i%2===0
    const op = plus ? '+' : '−'
    const x = Math.round(a/unit)*unit, y = Math.round(b/unit)*unit
    const n = plus ? x+y : x-y
    return row(`Estime ${whole(a)} ${op} ${whole(b)} en arrondissant d’abord chaque terme à la ${['dizaine','centaine','millier'][level]} la plus proche.`,
      n, `${whole(a)} s’arrondit à ${whole(x)} et ${whole(b)} à ${whole(y)}. L’estimation est ${whole(x)} ${op} ${whole(y)} = ${whole(n)}.`,
      [a,b,unit,plus])
  },
  parentheses(i, level, grade) {
    const a=2+i, b=3+i%4, c=2+level
    if (grade==='CM2' && level>0) return row(`Calcule (${a} + ${b}) × (${c} + 1).`, (a+b)*(c+1),
      `Calcule séparément les deux parenthèses. Multiplie ensuite ${a+b} par ${c+1}.`, [a,b,c,'two'])
    return row(`Calcule (${a} + ${b}) × ${c}.`, (a+b)*c, `La parenthèse donne ${a+b}. Le résultat est ${a+b} × ${c} = ${(a+b)*c}.`, [a,b,c,'one'])
  },
  decimalAdd(i, level, grade) {
    const p = precision(grade,level), base=10**p
    const a=(12+i)*base+1+i%(base-1), b=(2+i%5)*base+base-1, plus=i%2===0
    const result = plus?a+b:a-b
    const op = plus?'+':'−', inverse = plus?'−':'+'
    const instruction = grade==='6e' ? 'Calcule' : 'Pose en colonnes sur une feuille, puis donne le résultat de'
    return row(`${instruction} ${dec(a,p)} ${op} ${dec(b,p)}.`, dec(result,p),
      `Aligne les chiffres de même rang. En ${names[p]}s : ${a} ${op} ${b} = ${result}. Vérifie : ${dec(result,p)} ${inverse} ${dec(b,p)} = ${dec(a,p)}.`,
      [a,b,p,plus], { type:'column' })
  },
  writtenProduct(i, level, grade) {
    const p = grade==='CM1' && i%2===0 ? 0 : precision(grade,level)
    const q = grade==='6e' ? 1+level%2 : 0
    const a=(3+i)*10**p+level+i%3
    const b=grade==='CM1' && p ? 2+i%8 : grade==='6e' ? 12+2*i : 12+i%13
    const answer = dec(a*b,p+q)
    const text = grade==='6e' ? 'Calcule' : 'Pose la multiplication sur une feuille, puis donne le résultat de'
    return row(`${text} ${dec(a,p)} × ${dec(b,q)}.`, answer,
      `Multiplie d’abord les entiers ${a} et ${b}. Le produit vaut ${a*b}. Rétablis les ${p+q} rang(s) après la virgule : ${answer}.`,
      [a,b,p,q], {type:'column'})
  },
  writtenDivision(i, level, grade) {
    const euclid=grade==='CM1' || grade==='6e' && i%3===0
    if (euclid) {
      const d=grade==='6e' ? 2+(11*i+17*level)%98 : 2+i%8
      const q=2+i*(level+1), r=(i+level)%d, n=d*q+r
      return row(`${grade==='CM1'?'Pose sur une feuille, puis indique':'Indique'} le quotient et le reste de la division euclidienne de ${n} par ${d}. Sépare-les par un point-virgule.`,
        q+' ; '+r, `${n} = ${d} × ${q} + ${r}, avec ${r} < ${d}. Le quotient est ${q} et le reste ${r}.`, [n,d,0,'euclid'],
        {format:'list',type:'column'})
    }
    const d=2+i%8, p=precision(grade,level)
    const integer=grade==='CM2' && i%2===0
    const q=integer ? (i+1)*10**p+10**p/gcd(d,10**p) : (i+2)*10**p+1+i%3
    const a=dec(q*d,p)
    return row(`${grade==='CM2'?'Pose la division sur une feuille, puis donne':'Donne'} le quotient décimal exact de ${a} par ${d}.`,
      dec(q,p), `Partage ${a} par ${d}. Poursuis dans les rangs décimaux si nécessaire. Vérification : ${dec(q,p)} × ${d} = ${a}.`,
      [q*d,d,p,'decimal'], {type:'column'})
  },
  additiveStory(i, level) {
    const a=31+i*2, b=9+i%8, c=12+i%3, d=4+i%5
    if (!level && i%2) return row(`Jade a ${a} images et Yanis en a ${b}. Combien d’images Jade a-t-elle de plus ?`,
      a-b, `On calcule l’écart : ${a} − ${b} = ${a-b} images.`, [a,b,'gap'], {type:'problem'})
    if (!level) return row(`Un album contient ${a} photos. On ajoute ${b} photos. Combien l’album contient-il maintenant de photos ?`,
      a+b, `Les deux parties réunies donnent ${a} + ${b} = ${a+b} photos.`, [a,b,'sum'], {type:'problem'})
    const extra = level===2 ? ' Le lendemain, on remet '+d+' livres.' : ''
    return row(`Une étagère contient ${a} livres. On en ajoute ${b}, puis on en retire ${c}.${extra} Combien reste-t-il de livres ?`,
      a+b-c+(level===2?d:0), `${a} + ${b} = ${a+b}, puis ${a+b} − ${c} = ${a+b-c}.${extra?' Enfin, '+(a+b-c)+' + '+d+' = '+(a+b-c+d)+'.':''}`,
      [a,b,c,level===2?d:0,'steps'], {type:'problem'})
  },
  groupsStory(i, level, grade) {
    const a=3+i%5,b=8+i,c=2+i%4
    if (grade==='6e') {
      if (!level) {
        const w=11+i, price=20+2*i
        return row(`Un kg de pommes coûte ${dec(price,1)} €. Léa en prend ${dec(w,1)} kg. Quel est le prix en euros ?`,
          dec(w*price,2), `${dec(w,1)} × ${dec(price,1)} = ${dec(w*price,2)} €. On calcule le prix d’un nombre décimal de kilogrammes.`,
          [w,price,'decimal-product'], {type:'problem',unit:'€'})
      }
      if (level===1) return row(`On partage ${dec(a*b,1)} litres d’eau dans ${a} gourdes contenant toutes la même quantité. Combien de litres d’eau contient chaque gourde ?`,
        dec(b,1), `${dec(a*b,1)} ÷ ${a} = ${dec(b,1)} L. Vérifie en multipliant ce volume par ${a}.`, [a*b,a,'decimal-quotient'], {type:'problem'})
      return row(`On range ${a*b+c} livres par lots complets de ${a}. Donne le nombre de lots complets puis le nombre de livres restants, séparés par un point-virgule.`,
        Math.floor((a*b+c)/a)+' ; '+(a*b+c)%a, `${a*b+c} = ${a} × ${Math.floor((a*b+c)/a)} + ${(a*b+c)%a}. Le reste est inférieur à ${a}.`,
        [a*b+c,a,'lots'], {format:'list',type:'problem'})
    }
    if (level===0) return row(`Il y a ${a} boîtes qui contiennent chacune ${b} feutres. Combien y a-t-il de feutres ?`,
      a*b, `${a} groupes de ${b} donnent ${a} × ${b} = ${a*b} feutres.`, [a,b,'equal-groups'], {type:'problem'})
    if (level===1) return row(`Zoé a ${b} images. Noé en a ${a} fois autant que Zoé. Combien d’images Noé possède-t-il ?`,
      a*b, `Noé a ${a} groupes de ${b} images. Il a ${a*b} images.`, [a,b,'comparison'], {type:'problem'})
    return row(`Le maître apporte ${a} sachets de ${b} graines et ${c} graines isolées. Après le semis de ${b} graines, combien de graines reste-t-il ?`,
      a*b+c-b, `${a} × ${b} = ${a*b}. On ajoute ${c}, puis on enlève ${b}. Il reste ${a*b+c-b} graines.`, [a,b,c,'mixed'], {type:'problem'})
  },
  enumerate(i, level) {
    const a=2+i%5+level, b=2+(i+level)%4
    return row(`Un carnet peut avoir ${a} couleurs de couverture et ${b} formats de pages. Combien de carnets différents peut-on composer avec une couleur et un format ?`,
      a*b, `Pour chacune des ${a} couleurs, il y a ${b} formats. Fais la liste ou un arbre : ${a} × ${b} = ${a*b}.`, [a,b], {type:'problem'})
  },
  optimize(i, level) {
    const a=7+i%5,b=3+level,c=(14+i)*a+1
    if (i%2) {
      const target=a*b+1
      return row(`L’atelier doit acheter au moins ${target} pinceaux. Un lot de ${a} coûte ${a-1} €. Un lot de ${a+1} coûte ${a} €. Pour chaque offre, on peut acheter autant de lots identiques que nécessaire. Quel est le prix minimal en euros ?`,
        b*a, `Avec des lots de ${a}, il faut ${b+1} lots, qui coûtent ${(b+1)*(a-1)} €. Avec des lots de ${a+1}, il faut ${b} lots, qui coûtent ${b*a} €. Le second prix est le plus bas.`,
        [target,a,b,'price'], {type:'problem',unit:'€'})
    }
    return row(`Chaque caisse peut contenir au plus ${a} livres. Combien faut-il de caisses au minimum pour emporter les ${c} livres ?`,
      Math.ceil(c/a), `${Math.floor(c/a)} caisses pleines emportent ${c-1} livres. Il reste un livre qui nécessite une caisse de plus.`, [c,a,'crate'], {type:'problem'})
  },
  fractionStory(i, level) {
    const d=[4,6,8][level], a=1+i%(d-2), b=1+(d-1-a)%2
    return row(`Inès lit ${f(a,d)} d’un livre lundi puis ${f(b,d)} du même livre mardi. Quelle fraction lui reste-t-il à lire ?`,
      exact(d-a-b,d), `Elle a lu ${f(a+b,d)} du livre. L’unité contient ${d} parts, il en reste ${d-a-b}.`, [a,b,d], {type:'problem',format:'fraction'})
  },
  unknown(i, level, grade) {
    const x=3+i, a=4+level, b=2+i%9, total=a*x+b
    if (grade==='CM1' && level===1) return row(`Le symbole □ représente un nombre : ${a} × □ = ${a*x}. Quel nombre représente □ ?`,
      x, `Les ${a} parts égales font ${a*x} en tout. On calcule ${a*x} ÷ ${a} = ${x}.`, [x,a,'symbol'])
    if (level===0 && grade!=='6e') return row(`Quel nombre manque : … + ${b} = ${x+b} ?`, x, `${x+b} − ${b} = ${x}.`, [x,b,'gap'])
    return row(`Léa remplit ${a} boîtes de jetons en mettant autant de jetons dans chacune. Avec ${b} jetons isolés, elle a ${total} jetons en tout. Dessine une barre pour les boîtes et les jetons isolés. Combien y a-t-il de jetons dans une boîte ?`,
      x, `Les boîtes contiennent ${total} − ${b} = ${a*x} jetons. Partage cette quantité en ${a} parts égales : ${x} jetons par boîte.`, [total,b,a,'bar'],
      {type:'problem'})
  },
  program(i, level, grade) {
    const a=3+i, b=2+level, c=2+i%4, d=grade==='CM2' && level>0 ? i%4+1 : 0
    return row(`Pars de ${a}. Ajoute ${b}. Multiplie le résultat par ${c}.${d?' Retire ensuite '+d+'.':''} Quel résultat obtiens-tu ?`,
      (a+b)*c-d, `${a} + ${b} = ${a+b}, puis ${a+b} × ${c} = ${(a+b)*c}.${d?' On retire '+d+' : '+((a+b)*c-d)+'.':''}`, [a,b,c,d])
  },
  sequence(i, level, grade) {
    const start=2+i, step=2+(i+level)%5
    if (level===2 && grade==='CM2') {
      const stage=6+i%8
      return row(`Un motif utilise ${start} carreaux à l’étape 1. À chaque nouvelle étape, on ajoute ${step} carreaux. Combien faut-il de carreaux à l’étape ${stage} ?`,
        start+(stage-1)*step, `De l’étape 1 à l’étape ${stage}, il y a ${stage-1} ajouts. On calcule ${start} + ${stage-1} × ${step}.`, [start,step,stage,'stage'], {type:'problem'})
    }
    if (!level && grade!=='6e') {
      const down=i%2===1, initial=start+(down?4*step:0), delta=down?-step:step
      return row(`Complète cette suite à écart constant : ${initial} ; ${initial+delta} ; ${initial+2*delta} ; …`,
        initial+3*delta, `On ${down?'soustrait':'ajoute'} ${step} à chaque fois.`, [initial,delta,'constant'])
    }
    const groups = 2+level
    return row(`Un motif a toujours ${start} carreaux au centre. À chaque étape, on prolonge chacun de ses ${groups} bras d’une rangée de ${step} carreaux. Combien de carreaux sont ajoutés à chaque étape ?`,
      groups*step, `Le centre reste identique. On ajoute ${groups} groupes de ${step} carreaux : ${groups*step} carreaux à chaque étape.`,
      [groups,step,start,'arms'], {type:'problem'})
  },
  recognizeRatio(i, level, grade) {
    const a=2+i%6, b=3+level, shift=i%2===0?0:2+Math.floor(i/2)
    if (i%5===0) return row('Un même prix est facturé pour chaque kilogramme de riz. Le prix total est-il proportionnel à la masse achetée ? Réponds par oui ou non.',
      'oui', 'Si on double la masse, on double le prix. Le prix par kilogramme reste constant.', ['price'], {format:'text'})
    return row(`Pour ${a} entrées, un groupe paie ${a*b} €. Pour ${2*a} entrées, il paie ${2*a*b+shift} €. Est-ce compatible avec un tarif proportionnel au nombre d’entrées ? Réponds par oui ou non.`,
      yes(!shift), `Il y a deux fois plus d’entrées. Avec un tarif proportionnel, le prix devrait être de ${2*a*b} €.${shift?' Or ce prix est différent.':' C’est bien le prix indiqué.'}`,
      [a,b,shift], {format:'text',type:grade==='6e'?'problem':'free'})
  },
  scaleLots(i, level, grade) {
    const a=3+i%7,b=9+2*i,k=2+level
    if (grade==='6e' && level===2) {
      const price=2+i, count=a+k
      return row(`Au même prix par cahier, ${a} cahiers coûtent ${a*price} €. Combien coûtent ${count} cahiers ?`, count*price,
        `Calcule le prix d’un cahier : ${a*price} ÷ ${a} = ${price} €. Pour ${count} cahiers, multiplie par ${count}.`,
        [a,price,count,'unit'], {unit:'€',type:'problem'})
    }
    if (grade!=='CM1' && level===1) {
      const c=2*a
      return row(`Au même prix par carnet, ${a} carnets coûtent ${b} € et ${c} carnets coûtent ${2*b} €. Quel prix paie-t-on pour ${a+c} carnets ?`,
        3*b, `${a+c} carnets, c’est ${a} carnets et ${c} autres carnets. On additionne leurs prix : ${b} + ${2*b} = ${3*b} €.`,
        [a,b,c,'add'], {unit:'€',type:'problem'})
    }
    const divide=grade==='CM1' && i%2===1
    return row(divide ? `${a*k} feuilles de même papier forment une pile de ${b*k} mm. Combien de millimètres mesure une pile de ${a} feuilles ?`
      : `Au même prix par carnet, ${a} carnets coûtent ${b} €. Combien coûtent ${a*k} carnets ?`, divide?b:b*k,
      divide ? `Il y a ${k} fois moins de feuilles. Divise l’épaisseur par ${k} : ${b*k} ÷ ${k} = ${b} mm.`
        : `Il y a ${k} fois plus de carnets. Multiplie le prix par ${k} : ${b} × ${k} = ${b*k} €.`,
      [a,b,k,divide?'reduce':'multiply'], {unit:divide?'mm':'€',type:'problem'})
  },
  ratioTable(i, level) {
    const a=2+i%7, p=3+i, b=level===0 ? a*2 : a+level+1
    return row('Complète le prix manquant dans le tableau. Le prix par kilogramme de pommes est constant.',
      b*p, `${a} kg coûtent ${a*p} €, soit ${p} € pour 1 kg. Pour ${b} kg, on calcule ${b} × ${p} = ${b*p} €.`,
      [a,p,b], {figure:['priceTable',a,a*p,b],unit:'€',type:'problem'})
  },
  mapScale(i, level) {
    const scale=[500,2000,25000][level], cm=2+i, meters=cm*scale/100, reverse=i%2===1
    return row(reverse ? `Un plan est à l’échelle 1 : ${whole(scale)}. Une distance réelle est de ${meters} m. Combien mesure-t-elle en centimètres sur le plan ?`
      : `Un plan est à l’échelle 1 : ${whole(scale)}. Sur le plan, une distance mesure ${cm} cm. Quelle est la distance réelle en mètres ?`, reverse?cm:meters,
      `1 cm sur le plan représente ${whole(scale)} cm en réalité, soit ${dec(scale,2)} m. ${cm} cm représentent donc ${meters} m.`,
      [scale,cm,reverse], {unit:reverse?'cm':'m',type:'problem'})
  },
  percent(i, level) {
    const rate=[25,50,75,10,20,15,35,40][(level+i)%8], q=100+20*i, kind=i%3
    if (kind===0) return row(`Écris ${rate} % en fraction de dénominateur 100.`, f(rate,100),
      `Pour cent signifie « sur 100 ». ${rate} % correspond à ${f(rate,100)}.`, [rate,q,kind], {format:'denominator'})
    if (kind===1) return row(`Dans une bibliothèque de 200 livres, ${2*rate} sont des bandes dessinées. Quel pourcentage les bandes dessinées représentent-elles ?`,
      rate, `La proportion s’écrit ${f(2*rate,200)} = ${f(rate,100)}. Cela donne ${rate} %.`, [rate,q,kind], {unit:'%',type:'problem'})
    return row(`Trouve ${rate} % de ${q} élèves.`, q*rate/100, `On calcule ${q} × ${f(rate,100)} = ${q*rate/100} élèves.`,
      [rate,q,kind], {type:'problem'})
  },
}

function lineTask(start, step, i, display, kind, base=1) {
  const pos=1+i%3, read=i%2===0
  const end=start+4*step, target=start+pos*step
  const figure=['graduations',display(start),display(end),read?pos:null]
  const format=read ? kind==='fraction'?'fraction':'number' : 'text'
  const prompt=read
    ? `Quel nombre repère le point ${letters[pos]} sur la demi-droite ?${format==='fraction'?' Écris une fraction.':''}`
    : `Quel point repère ${display(target)} sur la demi-droite ? Donne sa lettre.`
  const explanation=`Les quatre intervalles sont égaux. Chaque pas vaut ${display(step)}. Compte ${pos} pas à partir de ${display(start)} : ${letters[pos]} repère ${display(target)}.`
  return row(prompt,read ? display(target) : letters[pos],explanation,[start,step,pos,read,base,kind],
    {format,figure,type:'line'})
}

export function numbers3(id, grade, level) {
  if (numberTopic4(id)?.classes.includes(grade)) return questions4(id,grade,level)
  const topic=numberTopic(id)
  if (!topic?.classes.includes(grade)) throw new RangeError('Notion indisponible pour cette classe')
  const seen=new Set(), result=[]
  for (let tier=0;tier<=level;tier++) {
    for (const [model] of modelRefs(topic,grade)) {
      for (let offset=0;offset<18;offset++) {
        const question=models[model](offset+24*tier,tier,grade)
        const key=JSON.stringify(question.key??question.prompt)
        if (seen.has(key)) continue
        seen.add(key)
        if (tier===level) result.push({...question,data:{...question.data,model}})
      }
    }
  }
  return result
}
