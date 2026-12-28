// Servidor que imita a GitHub Pages para probar el build en local:
// sirve dist/ bajo /<base>/, busca «ruta.html» si «ruta» no es un fichero y, si tampoco
// existe, responde 404 con dist/404.html.
// Uso: node herramientas/servidor-pages.mjs /iso-duelos/ 4173
import { createServer } from 'node:http'
import { readFile } from 'node:fs/promises'
import path from 'node:path'

const [, , base = '/', puerto = '4173'] = process.argv
const TIPOS = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.woff2': 'font/woff2', '.woff': 'font/woff' }

createServer(async (peticion, respuesta) => {
  const ruta = decodeURIComponent(new URL(peticion.url, 'http://x').pathname)
  if (!ruta.startsWith(base)) {
    respuesta.writeHead(404).end('fuera de la base')
    return
  }
  let relativa = ruta.slice(base.length)
  if (relativa === '' || relativa.endsWith('/')) relativa += 'index.html'
  const fichero = path.resolve('dist', relativa)
  // Nunca se sirve nada de fuera de dist (por ejemplo, con «..» en la ruta).
  if (!fichero.startsWith(path.resolve('dist') + path.sep)) {
    respuesta.writeHead(403).end('prohibido')
    return
  }
  for (const candidato of [fichero, `${fichero}.html`]) {
    const contenido = await readFile(candidato).catch(() => null)
    if (contenido !== null) {
      respuesta.writeHead(200, { 'Content-Type': TIPOS[path.extname(candidato)] ?? 'application/octet-stream' }).end(contenido)
      return
    }
  }
  const pagina404 = await readFile(path.join('dist', '404.html'))
  respuesta.writeHead(404, { 'Content-Type': TIPOS['.html'] }).end(pagina404)
}).listen(Number(puerto), () => console.log(`Simulando GitHub Pages en http://localhost:${puerto}${base}`))
