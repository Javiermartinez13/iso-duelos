// Recorre muchas páginas en móvil y escritorio, claro y oscuro, y comprueba:
// errores de consola, scroll horizontal, elementos fuera de la pantalla y textos
// que se salen de su caja y huecos por debajo del pie. Guarda una captura completa de cada combinación.
// Uso: node herramientas/revision-masiva.mjs <url-base> <carpeta-capturas>
import { chromium } from 'playwright-core'
import { mkdirSync } from 'node:fs'
import path from 'node:path'

const [, , base = 'http://localhost:4173/iso-duelos', carpeta = 'capturas-revision'] = process.argv
const JUGADORES = ['luka-doncic', 'nikola-jokic', 'victor-wembanyama', 'stephon-castle', 'lebron-james', 'jalen-brunson', 'cade-cunningham', 'tyrese-maxey', 'kevin-durant', 'deni-avdija', 'jabari-smith-jr', 'dennis-schroder', 'giannis-antetokounmpo']
const DUELOS = [
  ['shai-gilgeous-alexander', 'nikola-jokic'],
  ['lebron-james', 'kevin-durant'],
  ['victor-wembanyama', 'chet-holmgren'],
  ['tyrese-maxey', 'jalen-brunson'],
  ['jabari-smith-jr', 'karl-anthony-towns'],
  ['stephen-curry', 'giannis-antetokounmpo'],
]
const RUTAS = [...JUGADORES.map((j) => `/jugador/${j}`), ...DUELOS.map(([a, b]) => `/comparar/${a}/${b}`), '/', '/comparar', '/acerca']
const TAMANOS = { escritorio: { width: 1440, height: 900 }, movil: { width: 375, height: 812 } }

mkdirSync(carpeta, { recursive: true })
const navegador = await chromium.launch({ channel: 'chrome', headless: true })
let problemas = 0
const pendientes = RUTAS.flatMap((ruta) =>
  Object.entries(TAMANOS).flatMap(([nombreTamano, viewport]) => ['claro', 'oscuro'].map((tema) => ({ ruta, nombreTamano, viewport, tema }))),
)

async function revisar({ ruta, nombreTamano, viewport, tema }) {
  const contexto = await navegador.newContext({ viewport, colorScheme: tema === 'oscuro' ? 'dark' : 'light', reducedMotion: 'reduce', isMobile: nombreTamano === 'movil', hasTouch: nombreTamano === 'movil' })
  const pagina = await contexto.newPage()
  const errores = []
  pagina.on('pageerror', (e) => errores.push(String(e)))
  pagina.on('console', (m) => { if (m.type() === 'error') errores.push(m.text()) })
  await pagina.addInitScript(() => {
    window.saltos = 0
    new PerformanceObserver((lista) => {
      for (const salto of lista.getEntries()) window.saltos += salto.value
    }).observe({ type: 'layout-shift', buffered: true })
  })
  await pagina.goto(`${base}${ruta}?tema=${tema}`, { waitUntil: 'networkidle' })
  await pagina.evaluate(() => document.fonts.ready)
  await pagina.waitForTimeout(300)
  const medida = await pagina.evaluate(() => {
    const ancho = document.documentElement.clientWidth
    const fuera = []
    const cortados = []
    for (const el of document.querySelectorAll('main *, nav *')) {
      const caja = el.getBoundingClientRect()
      if (caja.width === 0 || el.closest('.solo-lector')) continue
      if (caja.right > ancho + 1 || caja.left < -1) {
        if (!el.closest('svg') && getComputedStyle(el).position !== 'fixed') fuera.push(`${el.tagName.toLowerCase()}.${String(el.className).slice(0, 30)}`)
      }
      const estilo = getComputedStyle(el)
      const recorta = ['hidden', 'clip'].includes(estilo.overflowX)
      if (recorta && el.scrollWidth > el.clientWidth + 2 && el.children.length === 0) cortados.push(el.textContent.slice(0, 30))
    }
    const pie = document.querySelector('footer')
    const hueco = pie ? Math.round(document.documentElement.scrollHeight - pie.getBoundingClientRect().bottom - scrollY) : 0
    const saltos = Number(window.saltos.toFixed(3))
    return { saltos, hueco, scroll: document.documentElement.scrollWidth > ancho, fuera: fuera.slice(0, 5), cortados: cortados.slice(0, 5), texto: document.body.innerText.length }
  })
  const nombre = `${ruta.replaceAll('/', '_') || '_inicio'}-${nombreTamano}-${tema}.png`
  await pagina.screenshot({ path: path.join(carpeta, nombre), fullPage: true })
  const erroresReales = errores.filter((e) => !e.includes('404'))
  // Más de 0,1 de CLS ya se nota al cargar.
  const mal = medida.saltos > 0.1 || medida.hueco > 2 || medida.scroll || medida.fuera.length || medida.cortados.length || erroresReales.length || medida.texto < 200
  if (mal) {
    problemas++
    console.log(`PROBLEMA ${ruta} ${nombreTamano} ${tema}:`, JSON.stringify({ ...medida, errores: erroresReales }))
  }
  await contexto.close()
}

// De cuatro en cuatro para que no tarde tanto.
await Promise.all(
  Array.from({ length: 4 }, async () => {
    while (pendientes.length > 0) await revisar(pendientes.shift())
  }),
)
await navegador.close()
console.log(`\n${RUTAS.length} rutas × 4 combinaciones = ${RUTAS.length * 4} páginas revisadas; ${problemas} con problemas.`)
