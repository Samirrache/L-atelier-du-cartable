// Dates civiles, fin exclue. Calendrier métropolitain 2026–2027.
// Sources et limites de vérification dans docs/LOT_6C.md, A01.
const breaks={
  A:[20270213,20270301,20270410,20270426],
  B:[20270220,20270308,20270417,20270503],
  C:[20270206,20270222,20270403,20270419],
}

export function schoolPeriod({zone,period},date) {
  if (Number.isInteger(period) && period>=1 && period<=5) return period
  if (!Object.hasOwn(breaks,zone)) return null
  const day=date.getFullYear()*10000+(date.getMonth()+1)*100+date.getDate()
  const [winter,returnWinter,spring,returnSpring]=breaks[zone]
  const terms=[[20260901,20261017],[20261102,20261219],[20270104,winter],
    [returnWinter,spring],[returnSpring,20270703]]
  if (day>=20270506 && day<20270510) return null
  return terms.findIndex(([start,end])=>day>=start && day<end)+1 || null
}

export function setCalendar(child,{zone,period}) {
  if (typeof zone!=='string' || (zone!=='' && !Object.hasOwn(breaks,zone)) ||
      !Number.isInteger(period) || period<0 || period>5) throw new TypeError('Calendrier invalide')
  if (zone) child.zone=zone
  else delete child.zone
  if (period) child.period=period
  else delete child.period
}
