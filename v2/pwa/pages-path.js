// Pages redirige les fichiers HTML vers leur adresse canonique.
// Les clés des autres ressources restent identiques aux chemins du build.
export function assetPath(path, origin) {
  const pages = new URL(origin).hostname.endsWith('.pages.dev')
  if (pages && (path === '/index.html' || path === '/')) return '/'
  if (pages && path === '/guide-parents.html') return '/guide-parents'
  return path === '/' ? '/index.html' : path
}
