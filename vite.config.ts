import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import path from 'node:path'
import react from '@vitejs/plugin-react'
import { defineConfig, type Plugin } from 'vite'
import { paginasConVistaPrevia, ponerVistaPrevia } from './src/calculos/vistaPrevia.ts'
import { DUELOS_DESTACADOS } from './src/componentes/destacados.ts'

// En GitHub Pages la web vive en /<nombre-del-repositorio>/. El workflow de
// despliegue pasa esa ruta con la variable BASE; en local se usa la raíz.
const base = process.env.BASE ?? '/'
// Las redes sociales necesitan la dirección completa de la imagen de vista previa.
const urlSitio = process.env.URL_SITIO ?? ''

/** Escribe la dirección absoluta de la imagen de vista previa (Open Graph). */
function direccionesAbsolutas(): Plugin {
  return {
    name: 'direcciones-absolutas',
    transformIndexHtml(html) {
      return html.replaceAll('__URL_BASE__', `${urlSitio}${base}`)
    },
  }
}

/**
 * GitHub Pages no sabe que /comparar/a/b es una ruta de la aplicación y, si no
 * es una de las páginas de paginasPropias(),
 * devuelve su 404.html. Este 404.html guarda la ruta pedida y redirige al
 * index.html, que la restaura antes de arrancar React (ver index.html).
 */
function paginaRedireccion(): Plugin {
  return {
    name: 'pagina-404-redireccion',
    apply: 'build',
    generateBundle() {
      this.emitFile({
        type: 'asset',
        fileName: '404.html',
        source: `<!doctype html>
<html lang="es">
<head>
<meta charset="utf-8">
<title>ISO</title>
<script>
  sessionStorage.setItem('ruta-pedida', location.pathname + location.search + location.hash);
  location.replace('${base}');
</script>
</head>
<body></body>
</html>
`,
      })
    },
  }
}

/**
 * Guarda una copia de index.html por cada ficha y duelo destacado, con su título
 * y su descripción. Así esos enlaces responden 200 en vez de 404 y las redes
 * sociales, que no ejecutan JavaScript, pueden enseñar una vista previa.
 */
function paginasPropias(): Plugin {
  return {
    name: 'paginas-propias',
    apply: 'build',
    writeBundle({ dir = 'dist' }) {
      const html = readFileSync(path.join(dir, 'index.html'), 'utf8')
      const indice = JSON.parse(readFileSync('public/datos/indice.json', 'utf8'))
      for (const pagina of paginasConVistaPrevia(indice, DUELOS_DESTACADOS)) {
        const fichero = path.join(dir, `${pagina.ruta}.html`)
        mkdirSync(path.dirname(fichero), { recursive: true })
        writeFileSync(fichero, ponerVistaPrevia(html, pagina, `${urlSitio}${base}`))
      }
    },
  }
}

export default defineConfig({
  base,
  plugins: [react(), paginaRedireccion(), direccionesAbsolutas(), paginasPropias()],
})
