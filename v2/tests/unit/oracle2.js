// Oracle de lecture indépendant de la synthèse vocale de l’application.
const words='zéro un deux trois quatre cinq six sept huit neuf dix onze douze treize quatorze quinze seize'.split(' ')
function spell(n) {
  if (n<17) return words[n]
  if (n<20) return 'dix-'+words[n-10]
  if (n>=1000) return (n<2000?'':spell(Math.trunc(n/1000))+'-')+'mille'+(n%1000?'-'+spell(n%1000):'')
  if (n>=100) return (n<200?'':words[Math.trunc(n/100)]+'-')+'cent'+(n%100?'-'+spell(n%100):n>=200?'s':'')
  if (n===80) return 'quatre-vingts'
  const prefix=['','','vingt','trente','quarante','cinquante','soixante','soixante','quatre-vingt','quatre-vingt'][Math.trunc(n/10)]
  const tail=n%10+((n>=70 && n<80) || n>=90?10:0)
  return prefix+(tail?(n<80 && n%10===1?'-et-':'-')+spell(tail):'')
}

const relation=(a,b)=>['<','=','>'][1+Math.sign(a-b)]
export function verify2({data:q,answer,prompt,notion}) {
  const {a,b,c,d,n,k,m,kind}=q
  const value=Number(answer.split(' ')[0])
  if (typeof q.unit==='string' && q.unit!=='€' && answer!==value+' '+q.unit+(value>1?'s':'')) return false
  if (q.unit==='€') {
    const cents=Number(answer.replace(',','').split(' ')[0])
    return answer.endsWith(' €') && (q.op==='−'?cents+b:cents-b)===a
  }
  switch (notion) {
    case 'collections':
      if (kind==='count') return Number(q.groups.slice().reverse().join(''))===value
      if (kind==='compare') return answer===(q.total>b?'Lina':'Malo') && q.total!==b
      return value>=0 && value<q.unit && value+q.extra*q.unit===q.total
    case 'numeration': return q.spell?answer===spell(n):value===n && prompt.includes('« '+spell(n)+' »')
    case 'rangs': {
      if (kind==='split') return value+q.rest===n && value%q.unit===0
      const prefix=Number(String(n).slice(0,String(n).length-k))
      return q.full?value===prefix:q.value?value/10**k===prefix%10:value===prefix%10
    }
    case 'file': return q.point?(value-q.first)/q.tick===q.point:value-2*q.delta===a+q.delta
    case 'bornes':
      if (kind==='sign') return answer===relation(a,b)
      if (kind==='between') return value+1===n
      return value===q.low && answer.endsWith(' ; '+q.upper) && q.low<q.t && q.t<q.upper &&
        (q.upper-q.low===2 || q.low%(q.upper-q.low)===0)
    case 'inverse': return answer===q.items.slice().sort((a,b)=>b-a).join(' ; ')
    case 'ordinal':
      if (kind==='pattern') return answer===q.motif.join('').repeat(q.rank)[q.rank-1]
      return value+(kind==='before'?1:0)===q.rank
    case 'lirepart':
      if (kind==='equiv') return value/q.times===q.numerator
      if (kind==='top' || kind==='bottom') return value===(kind==='top'?a:d)
      return answer===a+'/'+d
    case 'comparerpart': return answer===relation(n/d,m/b)
    case 'calculpart': return answer.endsWith('/'+d) && Math.abs(parseInt(answer)/d+(q.minus?1:-1)*m/b-q.left/d)<1e-12
    case 'balance':
      if (q.blank==='sign') return answer===(n===a+b?'+':'−') && Math.abs(n-a)===b && b>0
      return q.blank==='result'?value-a===b:value+a===n
    case 'facteurs': return q.blank==='result'?value===a*b:a>0 && value===n/a
    case 'partagerdeux':
      if (kind==='parity') return answer===('02468'.includes(String(n).at(-1))?'pair':'impair')
      if (kind==='fact') return value*q.known===n
      return kind==='double'?value-a===a:value*2===(kind==='half'?2*a:a)
    case 'lexical':
      if (kind==='sum') return value-a===b
      if (kind==='difference') return value+b===a+b
      return kind==='times'?value/b===a:value*a===a*b
    case 'distribuer': case 'echelons': case 'multipose': return value/b===a
    case 'dizaine': case 'pas':
      if (kind==='next') return value>0 && value<10 && (a+value)%10===0
      return q.minus?value+b===a:value-b===a
    case 'colonne': return value-b-c===a
    case 'retrait': return value+b===a
    case 'tout':
      return [1,3].includes(kind)?value+b===a+b:value-a===b
    case 'etapes': return kind==='gap'?value-b===2*a: value+(q.remove?c:-c)-b===a
    case 'lots': return [value/q.groups===q.size,value*q.groups===q.groups*q.size,value*q.size===q.groups*q.size][kind]
    case 'mixte': return (value+(kind==='remove'?c:-c*(d||1)))/b===a
    case 'combinaisons': return kind===1?value*a===a*b:value/a===b*(c||1)
    default: return false
  }
}
