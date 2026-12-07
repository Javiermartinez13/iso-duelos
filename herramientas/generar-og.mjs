// Genera public/og.png (imagen de vista previa al compartir) a partir de herramientas/og.html.
// Uso: node herramientas/generar-og.mjs
import { chromium } from 'playwright-core'
import { pathToFileURL } from 'node:url'
import path from 'node:path'

const navegador = await chromium.launch({ channel: 'chrome', headless: true })
const pagina = await navegador.newPage({ viewport: { width: 1200, height: 630 } })
await pagina.goto(pathToFileURL(path.resolve('herramientas/og.html')).href)
await pagina.evaluate(() => document.fonts.ready)
await pagina.screenshot({ path: 'public/og.png' })
await navegador.close()
console.log('public/og.png generada')
