// Abre cada ruta directamente (como un enlace compartido), la recarga y comprueba
// que la dirección se mantiene, que se ve el contenido esperado y que no hay errores.
// Uso: node herramientas/verificar-rutas.mjs http://localhost:4173/iso-duelos
import { chromium } from 'playwright-core'

const base = process.argv[2] ?? 'http://localhost:4173/iso-duelos'
const RUTAS = [
  ['/', 'ISO'],
  ['/comparar', 'Elige a dos'],
  ['/comparar/luka-doncic/jalen-brunson', 'BRUNSON'],
  ['/comparar/victor-wembanyama/chet-holmgren', 'HOLMGREN'],
  ['/jugador/victor-wembanyama', 'WEMBANYAMA'],
  ['/acerca', 'Cómo se hizo'],
  ['/no/existe', 'Fuera de banda'],
  ['/jugador/no-existe', 'no está en el cartel'],
  ['/comparar/luka-doncic/luka-doncic', 'no está en el cartel'],
]

const navegador = await chromium.launch({ channel: 'chrome', headless: true })
let fallos = 0
for (const [ruta, esperado] of RUTAS) {
  const pagina = await navegador.newPage()
  const errores = []
  pagina.on('pageerror', (e) => errores.push(String(e)))
  pagina.on('console', (m) => { if (m.type() === 'error') errores.push(m.text()) })
  await pagina.goto(base + ruta, { waitUntil: 'networkidle' })
  const primera = await revisar(pagina, ruta, esperado)
  await pagina.reload({ waitUntil: 'networkidle' })
  const recarga = await revisar(pagina, ruta, esperado)
  // El 404 de GitHub Pages siempre registra un error de red; no es un fallo de la web.
  const erroresReales = errores.filter((e) => !e.includes('404'))
  const bien = primera.ok && recarga.ok && erroresReales.length === 0
  if (!bien) fallos++
  console.log(`${bien ? 'OK   ' : 'FALLO'} ${ruta}  -> ${primera.url}  | recarga: ${recarga.ok ? 'ok' : 'mal'}${erroresReales.length ? ' | errores: ' + erroresReales.join(' / ') : ''}`)
  await pagina.close()
}
await navegador.close()
console.log(fallos === 0 ? '\nTodas las rutas funcionan al abrirlas directamente y al recargar.' : `\n${fallos} rutas con problemas.`)
process.exit(fallos === 0 ? 0 : 1)

async function revisar(pagina, ruta, esperado) {
  await pagina.waitForFunction((texto) => document.body.innerText.toLowerCase().includes(texto.toLowerCase()), esperado, { timeout: 8000 }).catch(() => {})
  const url = new URL(pagina.url())
  const rutaFinal = url.pathname.replace(new URL(base).pathname, '') || '/'
  const texto = (await pagina.innerText('body')).toLowerCase()
  return { ok: rutaFinal === ruta && texto.includes(esperado.toLowerCase()), url: url.pathname }
}
