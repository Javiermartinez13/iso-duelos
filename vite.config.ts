import react from '@vitejs/plugin-react'
import { defineConfig, type Plugin } from 'vite'

// En GitHub Pages la web vive en /<nombre-del-repositorio>/. El workflow de
// despliegue pasa esa ruta con la variable BASE; en local se usa la raíz.
const base = process.env.BASE ?? '/'

/**
 * GitHub Pages no sabe que /comparar/a/b es una ruta de la aplicación y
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

export default defineConfig({
  base,
  plugins: [react(), paginaRedireccion()],
})
