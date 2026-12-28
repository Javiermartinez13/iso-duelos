import type { Indice, JugadorResumen } from '../datos/tipos.ts'
import { formatearNumero } from './formato.ts'

/** Lo que enseña WhatsApp o LinkedIn al compartir una dirección de la web. */
export interface PaginaConVistaPrevia {
  /** Sin barra inicial: «jugador/luka-doncic». */
  ruta: string
  titulo: string
  descripcion: string
}

/**
 * Páginas que se guardan como fichero al construir la web. No están todos los
 * duelos porque hay más de 11.000 parejas: solo los destacados de la portada.
 */
export function paginasConVistaPrevia(indice: Indice, duelos: { a: string; b: string }[]): PaginaConVistaPrevia[] {
  const { jugadores, temporada } = indice
  const fijas = [
    { ruta: 'comparar', titulo: 'Elige a dos jugadores · ISO', descripcion: `Elige a dos jugadores de la NBA y míralos cara a cara con los datos de la temporada ${temporada}.` },
    { ruta: 'acerca', titulo: 'Cómo se hizo · ISO', descripcion: 'De dónde salen los datos y cómo llega un tiro real desde la API hasta la pista dibujada.' },
  ]
  const fichas = jugadores.map((jugador) => paginaDeFicha(jugador, temporada))
  const destacados = duelos.map(({ a, b }) => ({
    ruta: `comparar/${a}/${b}`,
    titulo: `${nombreDe(a, jugadores)} contra ${nombreDe(b, jugadores)} · ISO`,
    descripcion: `Cara a cara en la temporada ${temporada}: medias, percentiles, mapas de tiros y una crónica automática.`,
  }))
  return [...fijas, ...fichas, ...destacados]
}

function paginaDeFicha({ slug, nombre, equipo_nombre, medias }: JugadorResumen, temporada: string): PaginaConVistaPrevia {
  const cifras = `${formatearNumero(medias.pts)} puntos, ${formatearNumero(medias.reb)} rebotes y ${formatearNumero(medias.ast)} asistencias por partido`
  return {
    ruta: `jugador/${slug}`,
    titulo: `${nombre} · ISO`,
    descripcion: `${cifras} con ${equipo_nombre} en la temporada ${temporada}. Su año partido a partido y su mapa de tiros.`,
  }
}

function nombreDe(slug: string, jugadores: JugadorResumen[]): string {
  const jugador = jugadores.find((j) => j.slug === slug)
  if (jugador === undefined) {
    throw new Error(`El duelo destacado usa un jugador que no está en los datos: ${slug}`)
  }
  return jugador.nombre
}

/** Copia del index.html con el título, la descripción y la dirección de una página. */
export function ponerVistaPrevia(html: string, pagina: PaginaConVistaPrevia, urlBase: string): string {
  const titulo = escapar(pagina.titulo)
  const descripcion = escapar(pagina.descripcion)
  let salida = cambiar(html, /<title>[^<]*<\/title>/, `<title>${titulo}</title>`)
  salida = cambiarMeta(salida, 'name="description"', descripcion)
  salida = cambiarMeta(salida, 'property="og:title"', titulo)
  salida = cambiarMeta(salida, 'property="og:description"', descripcion)
  return cambiarMeta(salida, 'property="og:url"', escapar(urlBase + pagina.ruta))
}

function cambiarMeta(html: string, atributo: string, contenido: string): string {
  return cambiar(html, new RegExp(`<meta ${atributo} content="[^"]*"`), `<meta ${atributo} content="${contenido}"`)
}

function cambiar(html: string, patron: RegExp, nuevo: string): string {
  if (!patron.test(html)) {
    throw new Error(`No se encuentra en index.html: ${patron.source}`)
  }
  // Con una función, un «$» del texto no se interpreta como parte del patrón.
  return html.replace(patron, () => nuevo)
}

function escapar(texto: string): string {
  return texto.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;')
}
