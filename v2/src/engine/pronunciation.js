// Lecture littérale des expressions. Ne jamais calculer ni compléter un énoncé.
const small=['zéro','un','deux','trois','quatre','cinq','six','sept','huit','neuf','dix',
  'onze','douze','treize','quatorze','quinze','seize']
const tens=['','','vingt','trente','quarante','cinquante','soixante']

export function number(n) {
  if (n<17) return small[n]
  if (n<20) return 'dix-'+small[n-10]
  if (n<100) {
    const d=n>=80?8:Math.min(6,Math.floor(n/10))
    const rest=n-10*d
    if (!rest) return d===8?'quatre-vingts':tens[d]
    return (d===8?'quatre-vingt':tens[d])+
      (d!==8 && (rest===1 || rest===11)?' et ':'-')+number(rest)
  }
  if (n>=1e9) return String(n)
  const scale=n>=1e6?1e6:n>=1000?1000:100
  const amount=Math.floor(n/scale), rest=n%scale
  const name=scale===1e6?'million'+(amount>1?'s':''):scale===1000?'mille':'cent'+(!rest && amount>1?'s':'')
  let prefix=amount===1 && scale!==1e6?'':number(amount)+' '
  if (scale===1000) prefix=prefix.replace(/(cent|vingt)s $/,'$1 ')
  return prefix+name+(rest?' '+number(rest):'')
}

const fractions=['','','demi','tiers','quart','cinquième','sixième','septième','huitième','neuvième','dixième','onzième','douzième']
const signs={'+':'plus','−':'moins','×':'fois','*':'fois','÷':'divisé par','/':'sur','=':'égale',
  '<':'inférieur à','>':'supérieur à','%':'pour cent','^':'puissance','²':'au carré','³':'au cube',
  '°':'degrés','…':'à compléter','→':'donne','↔':'équivaut à'}
const units={km:'kilomètre',cm:'centimètre',mm:'millimètre',m:'mètre',kg:'kilogramme',g:'gramme',
  min:'minute',h:'heure',s:'seconde',ml:'millilitre',cl:'centilitre',L:'litre','€':'euro','°':'degré'}
const superscripts='⁰¹²³⁴⁵⁶⁷⁸⁹'
const school={CP:'C P',CE1:'C E un',CE2:'C E deux',CM1:'C M un',CM2:'C M deux'}
const digits=text=>[...text].map(d=>small[Number(d)]).join(' ')

export function pronounce(text) {
  return text.normalize('NFC')
    .replace(/-(?=\d)/g,' moins ')
    .replace(/\b(H2O|CO2|H2|O2)\b/g,s=>({H2O:'H deux O',CO2:'C O deux',H2:'H deux',O2:'O deux'})[s])
    .replace(/\b(Ier|IV|XIV|XVI)\b/g,s=>({Ier:'premier',IV:'quatre',XIV:'quatorze',XVI:'seize'})[s])
    .replace(/\b(VIII|XV|XVI|XVIII|XIX|XX|XXI)e siècle/g,(_,r)=>
      ({VIII:'huitième',XV:'quinzième',XVI:'seizième',XVIII:'dix-huitième',XIX:'dix-neuvième',XX:'vingtième',XXI:'vingt et unième'})[r]+' siècle')
    .replace(/\b(CP|CE[12]|CM[12])\b/g,k=>school[k])
    .replace(/\b([1-9])(?:re|er|e)\b/g,(word,n)=>word==='1re'?'première':word==='1er'?'premier':
      ['','premier','deuxième','troisième','quatrième','cinquième','sixième','septième','huitième','neuvième'][n])
    .replace(/\b(\d{1,3}(?:[ \u202f\u00a0]\d{3})+)\b/g,s=>s.replace(/\s/g,''))
    .replace(/\b(\d{1,2})\s*h\s*(\d{1,2})\b(?:\s*min\b)?/g,(_,h,m)=>
      (+h===1?'une heure':number(+h)+' heures')+(+m===0?' pile':+m===1?' une minute':' '+number(+m)+' minutes'))
    .replace(/(\d+)\/(\d+)/g,(_,a,b)=>fractions[+b]?
      number(+a)+' '+fractions[+b]+(+a>1 && +b!==3?'s':''):number(+a)+' sur '+number(+b))
    .replace(/(\d+(?:,\d+)?)\s*(°C|°|€|(?:km|cm|mm|m|kg|g|min|h|s|ml|cl|L)\b)([²³]?)/g,(_,value,u,p)=>{
      const plural=Number(value.replace(',','.'))>=2?'s':''
      const unit=u==='°C'?'degré'+plural+' Celsius':units[u]+plural
      const count=value==='1' && ['h','min','s'].includes(u)?'une':value
      return count+' '+unit+(p?(p==='²'?' carré':' cube')+plural:'')
    })
    .replace(/\ben (cm|mm|km|kg|g|m)\b(²?)/g,(_,u,p)=>'en '+units[u]+'s'+(p?' carrés':''))
    .replace(/(\d)x\b/g,'$1 ixe')
    .replace(/(\d)(?=\()/g,'$1 fois ')
    .replace(/\b([A-C]{2,3})\b/g,s=>s.split('').join(' '))
    .replace(/\b(\d+),([0-9]+)/g,(_,a,b)=>number(+a)+' virgule '+digits(b))
    .replace(/10([⁻⁰¹²³⁴⁵⁶⁷⁸⁹]+)/g,(_,exp)=>'dix puissance '+[...exp].map(c=>c==='⁻'?'moins':small[superscripts.indexOf(c)]).join(' '))
    .replace(/\b\d+\b/g,s=>number(+s))
    .replace(/\bx\b/g,'ixe')
    .replace(/[+−×*÷/=<>%^²³°…→↔]/g,s=>' '+signs[s]+' ')
    .replace(/\(/g,' ouvre la parenthèse ')
    .replace(/\)/g,' ferme la parenthèse ')
    .replace(/\s+/g,' ').replace(/ +([,.?!])/g,'$1').trim()
}

// Petits passages pour les moteurs mobiles qui coupent les longues phrases.
export function fragments(text) {
  const parts=[]
  let rest=pronounce(text)
  while (rest.length>145) {
    const start=rest.slice(0,145)
    const end=Math.max(start.lastIndexOf('. '),start.lastIndexOf('? '),start.lastIndexOf('! '))
    const cut=end>=30?end+1:start.lastIndexOf(' ')>0?start.lastIndexOf(' '):145
    parts.push(rest.slice(0,cut))
    rest=rest.slice(cut).trimStart()
  }
  if (rest) parts.push(rest)
  return parts
}
