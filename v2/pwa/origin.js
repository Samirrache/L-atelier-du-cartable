// Une seule origine dédiée à la V2. Jamais déduite de la requête reçue.
export function originForBuild(value) {
  if (value === undefined) return 'http://127.0.0.1:4174'
  const url = new URL(value)
  if (url.protocol !== 'https:' || url.origin !== value || url.hostname.includes('*')) {
    throw new TypeError('LUMELAN_ORIGIN doit être une origine HTTPS exacte, sans chemin')
  }
  return value
}

export function originDefinition() {
  return { __LUMELAN_ORIGIN__: JSON.stringify(originForBuild(process.env.LUMELAN_ORIGIN)) }
}
