// Auditoría de accesibilidad con axe-core (WCAG 2.1 AA) en cada pantalla y tema.
// Uso: node herramientas/auditar-accesibilidad.mjs <url-base>
import { chromium } from 'playwright-core'
import { createRequire } from 'node:module'
import { readFileSync } from 'node:fs'

const base = process.argv[2] ?? 'http://localhost:4173/iso-duelos'
const axe = readFileSync(createRequire(import.meta.url).resolve('axe-core/axe.min.js'), 'utf8')
const RUTAS = ['/', '/comparar', '/comparar/shai-gilgeous-alexander/nikola-jokic', '/jugador/victor-wembanyama', '/acerca', '/no/existe']
const navegador = await chromium.launch({ channel: 'chrome', headless: true })
let total = 0
for (const ruta of RUTAS) {
  for (const tema of ['claro', 'oscuro']) {
    for (const viewport of [{ width: 1440, height: 900 }, { width: 375, height: 812 }]) {
      const pagina = await navegador.newPage({ viewport, reducedMotion: 'reduce' })
      await pagina.goto(`${base}${ruta}?tema=${tema}`, { waitUntil: 'networkidle' })
      await pagina.evaluate(() => document.fonts.ready)
      await pagina.addScriptTag({ content: axe })
      const resultado = await pagina.evaluate(async () => {
        // @ts-ignore
        const r = await window.axe.run(document, { runOnly: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'best-practice'] })
        return r.violations.map((v) => ({ id: v.id, impacto: v.impact, nodos: v.nodes.length, ejemplo: v.nodes[0]?.target.join(' '), resumen: v.nodes[0]?.failureSummary?.split('\n').slice(0, 2).join(' ') }))
      })
      total += resultado.length
      for (const v of resultado) console.log(`${ruta} ${tema} ${viewport.width}px: [${v.impacto}] ${v.id} ×${v.nodos} — ${v.ejemplo} — ${v.resumen}`)
      await pagina.close()
    }
  }
}
await navegador.close()
console.log(`\n${RUTAS.length * 4} auditorías; ${total} incidencias.`)
