// Capturas de una maqueta HTML con el Chrome del sistema (sin descargar navegadores).
// Uso: node captura.mjs <ruta-al-html o http://...> <carpeta-salida> [--solo=escritorio-claro,movil-claro] [--animado]
// Genera, por cada combinación de tamaño y tema:
//   <combo>-pliegue.png  (lo que se ve sin hacer scroll)
//   <combo>-completa.png (página entera)
//   <combo>-<nombre>.png (un recorte por cada elemento con data-captura="nombre")
// y un informe con errores de consola y desbordes horizontales.
import { chromium } from 'playwright-core'
import { pathToFileURL } from 'node:url'
import { mkdirSync, writeFileSync } from 'node:fs'
import path from 'node:path'

const [, , rutaHtml, carpetaSalida, ...opciones] = process.argv
if (!rutaHtml || !carpetaSalida) {
  console.error('Uso: node captura.mjs <ruta-al-html> <carpeta-salida> [--solo=a,b] [--animado]')
  process.exit(1)
}
const solo = opciones.find((o) => o.startsWith('--solo='))?.slice(7).split(',')
const animado = opciones.includes('--animado')

const TAMANOS = {
  escritorio: { width: 1440, height: 900, deviceScaleFactor: 1 },
  movil: { width: 375, height: 812, deviceScaleFactor: 2 },
}
const TEMAS = ['claro', 'oscuro']

mkdirSync(carpetaSalida, { recursive: true })
const navegador = await chromium.launch({ channel: 'chrome', headless: true })
const informe = []

for (const [nombreTamano, tamano] of Object.entries(TAMANOS)) {
  for (const tema of TEMAS) {
    const combo = `${nombreTamano}-${tema}`
    if (solo && !solo.includes(combo)) continue
    const contexto = await navegador.newContext({
      viewport: { width: tamano.width, height: tamano.height },
      deviceScaleFactor: tamano.deviceScaleFactor,
      colorScheme: tema === 'oscuro' ? 'dark' : 'light',
      reducedMotion: animado ? 'no-preference' : 'reduce',
      isMobile: nombreTamano === 'movil',
      hasTouch: nombreTamano === 'movil',
    })
    const pagina = await contexto.newPage()
    const errores = []
    pagina.on('console', (m) => { if (m.type() === 'error') errores.push(m.text()) })
    pagina.on('pageerror', (e) => errores.push(String(e)))
    const base = /^https?:/.test(rutaHtml) ? rutaHtml : pathToFileURL(path.resolve(rutaHtml)).href
    const url = base + (base.includes('?') ? '&' : '?') + `tema=${tema}`
    await pagina.goto(url, { waitUntil: 'networkidle' })
    await pagina.evaluate(() => document.fonts.ready)
    await pagina.waitForTimeout(animado ? 3500 : 600)

    await pagina.screenshot({ path: path.join(carpetaSalida, `${combo}-pliegue.png`) })
    await pagina.screenshot({ path: path.join(carpetaSalida, `${combo}-completa.png`), fullPage: true })

    const recortes = await pagina.$$('[data-captura]')
    for (const elemento of recortes) {
      const nombre = await elemento.getAttribute('data-captura')
      await elemento.scrollIntoViewIfNeeded()
      await elemento.screenshot({ path: path.join(carpetaSalida, `${combo}-${nombre}.png`) })
    }

    const medidas = await pagina.evaluate(() => {
      const ancho = document.documentElement.clientWidth
      const desbordados = []
      for (const el of document.querySelectorAll('body *')) {
        const r = el.getBoundingClientRect()
        if (r.width > 0 && (r.right > ancho + 1 || r.left < -1)) {
          const fijo = getComputedStyle(el).position === 'fixed'
          if (!fijo) desbordados.push(`${el.tagName.toLowerCase()}.${String(el.className).slice(0, 40)} [${Math.round(r.left)}..${Math.round(r.right)}]`)
        }
      }
      return {
        anchoVentana: ancho,
        anchoDocumento: document.documentElement.scrollWidth,
        altoDocumento: document.documentElement.scrollHeight,
        fuentes: [...document.fonts].filter((f) => f.status === 'loaded').map((f) => `${f.family} ${f.weight} ${f.style}`),
        desbordados: desbordados.slice(0, 12),
      }
    })
    informe.push({ combo, scrollHorizontal: medidas.anchoDocumento > medidas.anchoVentana, ...medidas, erroresConsola: errores })
    await contexto.close()
  }
}
await navegador.close()
writeFileSync(path.join(carpetaSalida, 'informe.json'), JSON.stringify(informe, null, 2))
for (const fila of informe) {
  console.log(`${fila.combo}: alto ${fila.altoDocumento}px | scroll horizontal: ${fila.scrollHorizontal ? 'SÍ (MAL)' : 'no'} | errores consola: ${fila.erroresConsola.length} | fuentes cargadas: ${[...new Set(fila.fuentes.map((f) => f.split(' ')[0].replaceAll('"', '')))].join(', ')}`)
  if (fila.scrollHorizontal) console.log('   desbordan:', fila.desbordados.join(' | '))
  for (const e of fila.erroresConsola) console.log('   error:', e)
}
