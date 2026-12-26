// Prueba las interacciones principales con teclado y ratón reales.
// Uso: node herramientas/probar-interacciones.mjs <url-base>
import { chromium } from 'playwright-core'

const base = process.argv[2] ?? 'http://localhost:4173/iso-duelos'
const navegador = await chromium.launch({ channel: 'chrome', headless: true })
const contexto = await navegador.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' })
await contexto.grantPermissions(['clipboard-read', 'clipboard-write'], { origin: new URL(base).origin })
const pagina = await contexto.newPage()
const resultados = []
function anotar(nombre, ok, detalle = '') {
  resultados.push(ok)
  console.log(`${ok ? 'OK   ' : 'FALLO'} ${nombre}${detalle ? ' — ' + detalle : ''}`)
}

// 1. Buscador del inicio solo con teclado
await pagina.goto(`${base}/`, { waitUntil: 'networkidle' })
await pagina.getByRole('combobox', { name: 'Busca un jugador' }).focus()
await pagina.keyboard.type('joki')
const opciones = await pagina.getByRole('option').allInnerTexts()
await pagina.keyboard.press('Enter')
await pagina.waitForURL(/jugador\/nikola-jokic/)
anotar('Buscador: «joki» + Enter abre la ficha de Jokić', pagina.url().endsWith('/jugador/nikola-jokic'), `opciones: ${opciones.length}`)

// 2. Buscador sin tildes y por equipo; flechas y Escape
await pagina.goto(`${base}/`, { waitUntil: 'networkidle' })
const campo = pagina.getByRole('combobox', { name: 'Busca un jugador' })
await campo.fill('schroder')
const sinTilde = await pagina.getByRole('option').allInnerTexts()
anotar('Buscador: «schroder» encuentra a Schröder', sinTilde.some((t) => t.includes('Schröder')))
await campo.fill('BOS')
const porEquipo = await pagina.getByRole('option').count()
anotar('Buscador: «BOS» encuentra jugadores de Boston', porEquipo > 0, `${porEquipo} resultados`)
await pagina.keyboard.press('ArrowDown')
const activa = await campo.getAttribute('aria-activedescendant')
anotar('Buscador: la flecha mueve la opción activa (aria-activedescendant)', Boolean(activa))
await pagina.keyboard.press('Escape')
anotar('Buscador: Escape cierra la lista', (await campo.getAttribute('aria-expanded')) === 'false')
await campo.fill('zzzz')
anotar('Buscador: sin resultados muestra un mensaje', (await pagina.locator('.sin-resultados').count()) === 1)

// 3. Elegir duelo en /comparar
await pagina.goto(`${base}/comparar`, { waitUntil: 'networkidle' })
await pagina.getByRole('combobox', { name: 'Esquina naranja' }).fill('maxey')
await pagina.keyboard.press('Enter')
await pagina.getByRole('combobox', { name: 'Esquina verde' }).fill('brunson')
await pagina.keyboard.press('Enter')
await pagina.waitForURL(/comparar\/tyrese-maxey\/jalen-brunson/)
anotar('Elige a dos: naranja + verde abre el duelo', pagina.url().endsWith('/comparar/tyrese-maxey/jalen-brunson'))

// 4. Copiar enlace del duelo
await pagina.getByRole('button', { name: 'Copiar enlace del duelo' }).click()
const copiado = await pagina.evaluate(() => navigator.clipboard.readText())
anotar('Copiar enlace: el portapapeles tiene la URL del duelo', copiado === pagina.url(), copiado)
anotar('Copiar enlace: el botón confirma', (await pagina.getByRole('button', { name: 'Enlace copiado' }).count()) === 1)

// 5. Cambiar un jugador del duelo
await pagina.getByRole('button', { name: 'Cambiar jugadores' }).click()
await pagina.getByRole('combobox', { name: 'En lugar de Brunson' }).fill('curry')
const curry = await pagina.getByRole('option').count()
await pagina.getByRole('combobox', { name: 'En lugar de Brunson' }).fill('edwards')
await pagina.keyboard.press('Enter')
await pagina.waitForURL(/comparar\/tyrese-maxey\/anthony-edwards/)
anotar('Cambiar jugadores: sustituye al de la derecha', pagina.url().endsWith('/tyrese-maxey/anthony-edwards'), `(Curry no está entre los 150: ${curry} resultados)`)

// 6. Vista de los mapas
await pagina.getByRole('button', { name: 'Tiro a tiro' }).click()
const tiros = await pagina.locator('.mapa-tiros .tiro-anotado, .mapa-tiros .tiro-fallado').count()
anotar('Mapas: «Tiro a tiro» dibuja cada tiro', tiros > 1000, `${tiros} marcas`)

// 7. Filtros de la ficha
await pagina.goto(`${base}/jugador/stephon-castle`, { waitUntil: 'networkidle' })
const total = await pagina.locator('.recuento strong').innerText()
await pagina.getByRole('button', { name: 'Triples' }).click()
const triples = await pagina.locator('.recuento strong').innerText()
await pagina.getByRole('button', { name: 'Anotados' }).click()
const triplesAnotados = await pagina.locator('.recuento strong').innerText()
anotar('Filtros: tipo y resultado reducen el recuento', Number(triplesAnotados) < Number(triples) && Number(triples) < Number(total), `${total} → ${triples} triples → ${triplesAnotados} anotados`)
await pagina.getByRole('button', { name: 'Rebotes' }).click()
anotar('Partido a partido: el selector cambia a rebotes', (await pagina.locator('.evolucion .nota').innerText()).startsWith('Rebotes'))

// 8. Tema recordado al recargar
await pagina.getByRole('button', { name: 'Cartel de noche (tema oscuro)' }).click()
await pagina.reload({ waitUntil: 'networkidle' })
const tema = await pagina.evaluate(() => document.documentElement.dataset.tema)
anotar('Tema: la elección se recuerda al recargar', tema === 'oscuro')

// 9. Teclado: el primer Tab lleva a «Saltar al contenido» y el foco se ve
await pagina.goto(`${base}/`, { waitUntil: 'networkidle' })
await pagina.keyboard.press('Tab')
const primero = await pagina.evaluate(() => ({ texto: document.activeElement.textContent, foco: getComputedStyle(document.activeElement).top }))
anotar('Teclado: el primer Tab muestra «Saltar al contenido»', primero.texto.includes('Saltar al contenido') && primero.foco === '12px')
await pagina.keyboard.press('Tab')
const contorno = await pagina.evaluate(() => getComputedStyle(document.activeElement).outlineStyle)
anotar('Teclado: el foco tiene contorno visible', contorno !== 'none', contorno)

await navegador.close()
const fallos = resultados.filter((r) => !r).length
console.log(`\n${resultados.length - fallos} de ${resultados.length} comprobaciones correctas.`)
process.exit(fallos ? 1 : 0)
