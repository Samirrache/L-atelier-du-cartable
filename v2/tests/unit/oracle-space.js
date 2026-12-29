// Contrôle à partir des données du tirage et des quantités exposées à l'élève.
export function verifySpace(q,l) {
  const {data:d,answer,prompt,grade:g}=q
  const [kind,a,b,c,e]=d.figure??[]
  const n=Number(answer.split(' ')[0].replace(',','.'))
  const numbers=prompt.match(/\d+/g)?.map(Number)??[]
  if (!Number.isFinite(n) || n<0 || /undefined|NaN/.test(prompt+q.explanation)) return false
  const options=prompt.split('Écris le numéro. ')[1]?.split(' · ').map(x=>x.slice(3))
  if (options && (!options[n-1] || new Set(options).size!==options.length || !q.explanation.startsWith(options[n-1]+'.'))) return false
  switch(q.notion) {
    case 'regle': return d.end<=16 && n===(b===null?numbers[0]+numbers[1]:b-a-Number(l===2)) && answer.endsWith(' '+c)
    case 'longueurs': {
      const [unit,small]=[...new Set(prompt.match(/\b(?:km|cm|mm|dm|m)\b/g))]
      const scale={km:1000000,m:1000,dm:100,cm:10,mm:1}
      return scale[l===1?small:unit]/scale[l===1?unit:small]===d.k &&
        (l===2?n+numbers[2]+numbers[1]===d.a*d.k:n+(l?numbers[0]:d.r)===d.a*d.k)
    }
    case 'repereslong': return n>=1 && n<=3 && / (km|m|dm|cm|mm)$/.test(options[n-1])
    case 'balancepoids': {
      if (g==='CP') {
        const first=prompt.split('Quel objet')[0].split(' : ').at(-1)
        const light=l===0?!first.startsWith(options[n-1]):first.includes(options[n-1])
        return light===prompt.includes('le plus léger ?')
      }
      if (!l) return n===(numbers[1]>=3 && /chat|vélo|cartable|enfant/.test(prompt)?2:1)
      return n+d.b+(l===2?numbers[2]:0)===d.a*1000
    }
    case 'contenance': return n===[d.a*10,100*d.a-10*d.b,100*d.a+10*d.b-d.used][l]
    case 'tour': return n+(l===1?4*b:l===2?2:0)===2*(a+b)
    case 'achats': return Math.round(n*100)===(d.paid?d.paid-d.cost-d.extra:d.cost+d.extra)
    case 'caisse': {
      if (d.compare) return n+3===2*d.coins
      if (l===2) return 2*n===2*d.coins
      const total=100*(d.bill+2*d.coins)+d.cents
      return (l?(d.bill+1)*100:0)+Math.round(n*(answer.endsWith('€')?100:1))===total
    }
    case 'cadran': {
      if (options) return [8,12,4][n-1]===a
      if (d.time) return b<60 && n%12===a%12 && Number(answer.slice(-2))===b && (g!=='CE1'||b%15===0)
      if (g==='CP') return n===(a??(l===1?numbers[0]:numbers[0]%12+1))
      return n===numbers[1]
    }
    case 'intervalles': return d.start+n+d.pause===d.stop && d.stop<1440 && (g!=='CE1'||(d.start%15===0 && d.stop%15===0))
    case 'volumes': {
      if (kind==='net') return n+a===6
      if (options) return options[n-1]===['cube','pavé non cubique','boule','cylindre','cône','pyramide à base carrée'][a??['six faces carrées','rectangulaires','toute ronde','disques','pointe','triangulaires'].findIndex(x=>prompt.split('?')[0].includes(x))]
      if (!d.count) return n+numbers[0]===6
      const pyramid=prompt.includes('pyramide'),vertices=pyramid?5:8,faces=pyramid?5:6
      return n===numbers[0]*(prompt.includes('arêtes')?vertices+faces-2:prompt.includes('sommets')?vertices:faces)
    }
    case 'empiler': return a.reduce((x,y)=>x+y)+(l===2?n:-n)===(l===2?a.length*5:0)
    case 'contours': return n===(!l?a+1:l===2 && g!=='CP'?[4,4,0,0,1,0][a]:[4,4,0,3,3,4][a])
    case 'aligner': return n===(kind==='corner'?2:!l?(a?2:1):a===0?3:a<0?2:1)
    case 'planclasse': return options?n===(numbers[0]>numbers[1]?2:1):
      n===numbers[0]+d.dx+4*d.dy-(l===2?Math.sign(d.dx):0) && n>=1 && n<=16
    case 'miroir': return (n+b-Number(l===2))/2===a && n<=12
    case 'tableau': return l===2?n+c===numbers[0]:n===(l?a+c:prompt.includes('BD')?b:c) && Number.isInteger(e)
    case 'barres': return kind==='bars'?n===(l===2?Math.abs(b-a):l?a+b:prompt.includes('jeu A')?a:b):
      n===(prompt.split(' : ')[prompt.includes('pour A')?1:2].split('.')[0].split(' ').length)
    default: return false
  }
}
