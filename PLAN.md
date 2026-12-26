# PLAN — Web de estadísticas NBA para el portfolio

> Documento vivo. Se actualiza al cerrar cada bloque de trabajo: casillas marcadas, fecha y la sección «Estado actual».
> Leyenda: `[x]` hecho · `[ ]` pendiente · `[~]` a medias (explicado en «Estado actual»).

---

## Estado actual

**Fecha de la última actualización:** 2026-12-26
**Fase en curso:** Fase 6 — entrega (falta publicar).
**Hecho el 2026-12-26:**
- Scripts de datos: Pyright configurado con el entorno de `scripts/.venv` y tipos en `traducir_posicion`; 0 errores y los 42 tests de Python en verde.
- «Acerca de» rehecha a todo el ancho: sigue un tiro real (triple de Gilgeous-Alexander a Denver) desde la API hasta la pista, con la cuenta del tiro real y el aviso como nota pegada. Componente `CaminoDelTiro`; un test comprueba que los ejemplos coinciden con los datos publicados.
- Comprobado en claro y oscuro de 320 a 1920 px, sin scroll horizontal y también si no cargan los tiros; 58 tests, linter, build, rutas y accesibilidad (0 incidencias) en verde.
- Revisión visual repetida y corregida: hueco bajo la ficha, tintas de cada jugador en zonas y crónica, VS sin pisar nombres, carteles sin nombres partidos, radar más grande y crónica a todo el ancho. Los duelos con el mismo apellido usan el nombre completo.
- Segunda revisión visual independiente (8,5/10): corregidos sus siete defectos (rótulo de esquina, porcentajes de la tabla, sombra de los carteles girados, etiqueta de temporada, separadores…). 61 tests, 80 páginas, 24 auditorías de accesibilidad, 16 interacciones y rutas en verde.
- Repaso de uso real: menú de la portada que no se podía pulsar, texto pegado al «ISO», percentiles que se montaban sobre los mapas al bajar y resultados del buscador tapados por los carteles. Cada fallo tiene ya su prueba en `herramientas/`, salvo la separación del «ISO», que se comprobó a mano.
- Radar más grande, resultados del buscador con forma de entrada y crónica con inicial grande en todas las frases.
- «Duelo al azar» en la portada, en «Elige a dos» y en cada duelo.
- Probada también en Firefox y WebKit. Rendimiento con Lighthouse: 100 en escritorio y 90-96 en móvil, tras quitar el salto que daba la página al llegar los datos. 65 tests y 28 interacciones en verde.
- `README.md` con capturas y `EXPLICACION.md`. Las preguntas de entrevista y la ficha del portfolio son notas personales y quedan fuera del repositorio.

**Hecho el 2026-12-09:**
- Ficha: las medias secundarias pasan a tres tablas de pesaje en la franja oscura (Juego · Defensa y rebote · Tiro), con sello como las «medidas oficiales del duelo»; se añaden faltas, rebotes defensivos y ofensivos, e intentos de tiro de campo. Componente `MedidasFicha`.
- Mapa de la ficha: filtros en una sola fila sobre la pista; recuento, leyenda y tabla de zonas en una columna a la derecha (debajo en pantallas estrechas).
- Comprobado en escritorio y móvil, claro y oscuro, sin errores en consola; tests, linter, build y auditoría de accesibilidad (0 incidencias) en verde.

**Hecho en la sesión del 2026-12-07 (tarde):**
- Repositorio preparado para publicar: commits con el correo privado de GitHub; nombre del repositorio: `iso-duelos` (nada del código depende de él).
- Verificación: 80 páginas (20 rutas × móvil/escritorio × claro/oscuro) sin errores, 16 pruebas de interacción, auditoría WCAG 2.1 AA con axe-core (0 incidencias) y rutas como en GitHub Pages. Scripts en `herramientas/`.
- Revisión técnica independiente (7,5/10, «sí a entrevista») y revisión visual independiente (7/10). Corregido casi todo lo que señalaron: dependencias de Python fijadas y sus tests en CI, guardado seguro de los datos, comprobación de la forma de los JSON, red de seguridad ante errores, tests de hooks y componentes (56 en la web, 42 en Python), teclado en los gráficos, crónica como página de periódico con frases variadas, «Elige a dos» con cuadrilátero y pared de carteles, carteles distintos entre sí, pie sin caja y fondo sin costuras.

**Siguiente paso exacto:**
1. Corregir los detalles que salgan al usar la web. Si no hay ninguno, empezar «Adivina el jugador»: se ve un mapa de tiros sin nombre y se elige entre cuatro jugadores.
2. Jugadores parecidos en cada ficha.
3. Descargar el duelo como imagen.

**Aplazado:** publicar en GitHub Pages (gratis, con el repositorio público). Cuando toque:
1. Settings → General → Change visibility → Make public.
2. Settings → Pages → Source: GitHub Actions.
3. Actions → última ejecución → Re-run all jobs.
4. Comprobar la web publicada, también en un móvil real, y poner el enlace en el portfolio.

Hasta entonces, el aviso rojo de «Deployments» sale con cada subida; lo más probable es que sea por tener el repositorio privado.

**Pendiente de leer:** `EXPLICACION.md`, para ajustar lo que no suene natural.

**Para probar en local:** `npm run dev` · `npm test` · `npm run lint` · `npm run build` · tests de datos: `cd scripts && .venv/Scripts/python -m pytest -q`.
Probar como en GitHub Pages (Git Bash): `MSYS_NO_PATHCONV=1 BASE=/iso-duelos/ npm run build` y `MSYS_NO_PATHCONV=1 node herramientas/servidor-pages.mjs /iso-duelos/ 4173`.

---

## 1. Qué es y para quién

- **Autor:** Javier, estudiante de Ingeniería en Sistemas de Información.
- **Objetivo:** un proyecto completo, terminado y muy pulido para su portfolio: una web de estadísticas de la NBA publicada gratis en GitHub Pages.
- **Listón:** que impresione a un reclutador en 30 segundos y que cada decisión se pueda explicar y defender en una entrevista.
- **Idioma de la web:** español.

## 2. El producto

### Pantallas
1. **Inicio:** buscador de jugadores con autocompletado, comparaciones destacadas listas para abrir con un clic y un resumen breve de qué es la web.
2. **Ficha de jugador:** datos básicos, medias por partido de la temporada, gráfico de evolución partido a partido (puntos, rebotes y asistencias, con selector de estadística) y mapa de tiros sobre una pista dibujada en SVG, con filtros por tipo de tiro y por acierto o fallo.
3. **Comparador de dos jugadores (pantalla estrella):** estadísticas cara a cara con barras enfrentadas, gráfico de radar, mapas de tiros lado a lado y un bloque de conclusiones generado automáticamente en texto (p. ej. «X anota más desde la esquina; Y es más eficiente cerca del aro»). Cada comparación tiene su propia URL para compartir. Debe sentirse como un **duelo**, no como dos tablas juntas.
4. **Acerca de:** qué es el proyecto, de dónde salen los datos, cómo está hecho y enlace al repositorio.
5. Además: **página 404** con gracia.

### Alcance de datos
- Los ~150 jugadores con más minutos de la última temporada completa: **2025-26 (temporada regular)**.
- Temporada en curso (2026-27) solo si resulta fácil y fiable. Prioridad: menos datos y todo perfecto.

## 3. Arquitectura

- Sitio **100 % estático**, sin backend y sin claves en el navegador.
- **Script de Python** en `/scripts` que descarga, limpia y valida los datos y los guarda como **JSON dentro del repo**. La web solo lee esos JSON (no depende de que ninguna API esté viva).
- Frontend: **Vite + React + TypeScript**.
- Rutas y URL compartidas que funcionen en GitHub Pages: también al recargar, al abrir un enlace directo y con la ruta base del repositorio.
- **Despliegue automático** a GitHub Pages con GitHub Actions.

## 4. Datos: lo comprobado (Fase 1, 2026-11-15/16)

### Fuente principal: stats.nba.com vía la librería `nba_api` 1.12.0 (Python)
Descargas reales hechas:
- `LeagueDashPlayerStats` 2025-26 (totales y por partido): 582 jugadores, 69 columnas, 4,7 s. El nº 150 en minutos tiene 1.574 min y 50 partidos.
- `PlayerGameLog`: Amen Thompson, 79 partidos con fecha, rival, PTS/REB/AST… en 0,3 s.
- `ShotChartDetail`: Amen Thompson 1.044 tiros con `LOC_X`, `LOC_Y` (décimas de pie, aro en 0,0), `SHOT_MADE_FLAG`, `SHOT_TYPE`, `SHOT_ZONE_BASIC/AREA`, `SHOT_DISTANCE`, `ACTION_TYPE`.
- `CommonPlayerInfo`: dorsal, posición, altura, país, equipo.
- Ritmo: 12 peticiones seguidas con 0,6 s de pausa → 15,6 s y 0 fallos. Para 150 jugadores × (partidos + tiros + ficha) ≈ 450 peticiones ≈ 6-8 min.
- Temporada en curso 2026-27: responde (469 jugadores, máx. 14 partidos jugados a 16-nov-2026).
- Ojo: `PlayerIndex` con `season=2025-26` devuelve solo 181 filas (parece el roster activo actual); usar `CommonPlayerInfo` por jugador para la ficha.
- Límites conocidos: API no oficial y sin documentación; a veces bloquea IPs de servidores en la nube (por eso la descarga se hace en local y los JSON se suben al repo; el workflow de Actions NO descarga datos).

### Plan B (probado)
- **Tiros:** repositorio `shufinskiy/nba_data` en GitHub, fichero `shotdetail_2025.tar.xz` (2,8 MB → CSV de 44,6 MB): 219.160 tiros de la temporada 2025-26 (21-oct-2025 a 12-abr-2026), mismas columnas que stats.nba.com. Cuadra tiro a tiro: SGA 1.321 tiros/731 anotados y Jokić 1.132/644 en ambas fuentes.
- **Partido a partido y medias:** API pública de ESPN `site.web.api.espn.com/apis/common/v3/sports/basketball/nba/athletes/<id>/gamelog?season=2026` → 200 OK, columnas MIN, FG, FG%, 3PT, 3P%, FT, FT%, REB, AST, BLK, STL, PF, TO, PTS. (Los ids de ESPN son distintos a los de NBA: habría que mapear por nombre.)
- Descartado: `cdn.nba.com` (403 a una petición normal; no se fuerza).

## 5. Diseño (lo más importante del proyecto)

**Listón:** que parezca hecha por un estudio de diseño bien pagado; quien la abra piensa «¿quién ha hecho esto?» antes de leer una cifra. Si parece «correcto», no está terminado.

**Prohibido (delata una web genérica o de plantilla):** degradados morados o azul-violeta, texto con degradado, manchas de color difuminadas; tarjetas blancas redondeadas con sombra suave en cuadrícula; efecto cristal; emojis como iconos e iconos genéricos; portada centrada con titular + subtítulo + dos botones; tipografías por defecto (Inter, Roboto, la del sistema…); aspecto de panel de administración o plantilla de Tailwind. Tampoco: etiquetas en versalitas espaciadas sobre cada bloque, «A · B · C» decorativo, 01/02/03 decorativos, «→» pegado a botones, crema #F4F1EA + terracota.

**Lo que se busca:**
- Un concepto visual fuerte sacado de la cultura del baloncesto (cromos de los 90, revista impresa, marcador de pabellón, pizarra, parqué, cartelería…).
- Tipografía con carácter y a lo grande; los números son protagonistas, como en portada de revista.
- Composición con intención: asimetría, contrastes de tamaño, elementos que rompen la retícula, espacio en blanco a propósito.
- Paleta corta y atrevida con un acento inesperado. **Claro y oscuro son dos versiones diseñadas**, con selector que recuerda la elección.
- Movimiento con significado (entrada de datos, transición entre jugadores, mapa de tiros que se dibuja, barras que compiten), desactivado con `prefers-reduced-motion`.
- Detalles de oficio: hover en todo lo pulsable, `::selection` propia, favicon propio, imagen de vista previa al compartir (Open Graph), 404 con gracia, algún detalle escondido.
- Gráficos con el mismo estilo que el resto, interactivos, con ejes, unidades y tooltips claros; nunca colores por defecto de una librería.
- La **pista del mapa de tiros** es una ilustración cuidada: la pieza que la gente capturaría.

**No se negocia:** perfecta en móvil de 375 px y en escritorio; contraste suficiente, teclado, textos alternativos y jugadores nunca distinguidos solo por color; rápida; estados de carga, error y «sin datos» diseñados; sin logos NBA/equipos ni fotos (iniciales, dorsales, colores); aviso visible de proyecto personal sin relación con la NBA.

**Cómo trabajarlo:** tras construir cada pantalla, captura → crítica de director de arte exigente → rehacer. Mínimo **dos rondas por pantalla**.

### Direcciones exploradas en la Fase 1 (maquetas del comparador con datos reales)
- **A · Cromo** (`maquetas/a-cromo`): cromos de baloncesto de principios de los 90 (SkyBox, Fleer, Hoops, Panini). Cuatricromía cian/magenta/amarillo, trama de semitono, reverso de cromo con tablas densas.
- **B · Marcador / Acta** (`maquetas/b-marcador`): oscuro = marcador LED del pabellón (matriz de puntos ámbar); claro = acta oficial de papel con anotaciones a bolígrafo y hoja de tiros con O y X.
- **C · Cartel de duelo** (`maquetas/c-cartel`): cartel de torneo callejero cruzado con cartel de boxeo «tale of the tape», risografía a dos tintas con sobreimpresión.

### Diseño elegido (2026-12-07): **ISO** · dirección C «Cartel de duelo»
Nombre: **ISO**, «El uno contra uno de la NBA» (una *iso* es la jugada de aislamiento uno contra uno).

**Concepto:** cada comparación es un cartel que anuncia un duelo, impreso en risografía a dos tintas y pegado en una pared. Cada jugador tiene su tinta; donde se pisan sale una tercera por sobreimpresión. La tabla de medidas del boxeo («tale of the tape») hace de cara a cara. Fuera de las cabeceras de cartel, la página es tranquila: papel, tinta negra y las dos tintas solo en marcas de datos.

**Paleta** (referencia: `maquetas/c-cartel/NOTAS.md`)

| Papel | Claro («cartel de día») | Oscuro («cartel de noche») |
|---|---|---|
| Papel | `#ECEAE4` | `#151515` |
| Papel de pegatina / pista | `#F7F6F2` | `#1F1F1D` |
| Tinta de texto | `#1A1A1A` | `#EDE8DE` |
| Tinta secundaria | `#47453F` | `#ABA69C` |
| Tinta jugador A | `#FF5F1F` naranja flúor | `#F05A1E` |
| Tinta jugador B | `#00897B` verde azulado | `#00A8A0` |
| Sobreimpresión | `multiply` | `screen` |

Las tintas de jugador solo van en marcas (campos, barras, celdas, líneas); el texto siempre en tinta de texto, para que el contraste AA no dependa de ellas. Jugador A siempre a la izquierda y B a la derecha; además de color, se distinguen por posición, letra, trama (maciza / semitono) y forma.

**Tipografías** (OFL, autoalojadas con Fontsource): Big Shoulders Display 800/900 (nombres, titulares, etiquetas) · Alfa Slab One (VS, dorsales, cifras ganadoras, marca) · Familjen Grotesk 400-700 (texto, tablas, crónica).

**Piezas que definen la identidad:** cabecera-cartel con bordes de tinta irregulares (`feTurbulence` + `feDisplacementMap`), corte diagonal con el VS encima; dorsales gigantes en semitono; tiras de pegatina con cinta; grano de papel muy sutil; pista impresa a una tinta con celdas de tiro en la tinta del jugador.

**Mejoras pendientes vistas en la maqueta:** la tilde de «Ć» choca con «#15» en móvil; mapa por celdas en lugar de puntos sueltos; revisar contraste de la tinta secundaria en oscuro.

## 6. Código
- Legible antes que ingenioso: funciones cortas, nombres claros, ramas if/else separadas en vez de lógica combinada.
- Carpetas bien organizadas y componentes pequeños.
- Comentarios solo donde expliquen el porqué.
- Tests para la lógica de datos y de cálculo (medias, porcentajes y conclusiones automáticas).
- Git desde el principio, commits pequeños con mensajes claros en español.

## 7. Reparto por semanas

| Semana | Trabajo |
|---|---|
| 1 | Fase 1 (exploración) y Fase 2 (plan detallado) |
| 2 | Fase 3 (datos) y comparador (Fase 4, primera pantalla) |
| 3 | Resto de pantallas (inicio, ficha, acerca de, 404) |
| 4 | Fase 5 (verificación + revisores independientes) y Fase 6 (entrega) |

Si una semana sobra tiempo se adelanta trabajo; si falta, se para en un punto limpio (commit + este documento al día).

## 8. Fases y tareas

### Fase 1 — Propuesta (única parada)
- [x] Preparar el entorno (Python 3.14, Node 24, git, Chrome para capturas automáticas con Playwright). — 2026-11-15
- [x] Probar la fuente principal con descargas reales (stats.nba.com vía nba_api). — 2026-11-15
- [x] Probar el plan B con descargas reales (shufinskiy/nba_data + ESPN). — 2026-11-16
- [x] Buscar referencias de diseño (cromos SkyBox 1990-91, mapas de tiros de Kirk Goldsberry/*Sprawlball*, Buckets de Peter Beshai, cartelería). — 2026-11-16
- [x] Construir las 3 maquetas del comparador con datos reales y capturas (escritorio/móvil × claro/oscuro). — 2026-11-16
- [x] Revisar y criticar las capturas (director de arte). — 2026-11-16
- [x] Proponer 3 nombres para la web (Mano a Mano, La Mesa, Reverso). — 2026-11-16
- [x] Elegir nombre (ISO), dirección (C, cartel de duelo) y cambios de producto. — 2026-12-07
- [x] Apuntar la decisión en `DECISIONES.md` y en «Diseño elegido». — 2026-12-07

### Fase 2 — Plan
- [x] Detallar en este documento las tareas de las fases 3-6 según el diseño elegido. — 2026-12-07
- [x] Fijar las reglas de diseño concretas (variables de color, tipografías, componentes). — 2026-12-07

#### Estructura del repositorio
```
scripts/                 Python: descarga, limpieza y validación de datos
  descargar.py           punto de entrada (python scripts/descargar.py)
  nba/                   módulos pequeños: cliente, limpieza, validacion, exportar
  tests/                 pytest
public/datos/            JSON generados (se suben al repo)
  indice.json            ~150 jugadores: id, slug, nombre, equipo, dorsal, posición, medias
  jugadores/<slug>.json  ficha, medias, partido a partido y tiros compactos
public/404.html          redirección para rutas profundas en GitHub Pages
src/
  datos/                 tipos y carga de los JSON
  calculos/              lógica pura con tests (percentiles, tiro real, zonas, celdas, conclusiones)
  componentes/           piezas de interfaz (Pista, MapaTiros, BarrasCaraACara, Radar, ...)
  paginas/               Inicio, Jugador, Comparar, Acerca, NoEncontrada
  estilos/               variables de tema, tipografía, utilidades
.github/workflows/       despliegue a GitHub Pages
```

#### Formato de datos
- `indice.json`: lista ligera para el buscador, las comparaciones destacadas y los percentiles.
- `jugadores/<slug>.json`: `ficha` (dorsal, posición, altura en m, edad, país, equipo), `medias` (por partido), `partidos` (fecha, rival, local/visitante, resultado, MIN, PTS, REB, AST), `tiros` como lista compacta `[x, y, anotado, zona, tipo]` en décimas de pie con el aro en (0,0).
- Slugs sin tildes y únicos (`nikola-jokic`); el slug es la URL.

#### Rutas
`/` inicio · `/jugador/:slug` · `/comparar/:slugA/:slugB` · `/acerca` · cualquier otra → 404. `BrowserRouter` con `basename` = ruta base del repositorio; `public/404.html` guarda la ruta pedida y redirige a `index.html`, que la restaura.

### Fase 3 — Datos
- [x] `scripts/descargar.py`: top ~150 por minutos 2025-26, ficha, medias, partido a partido y tiros; pausas entre peticiones; reintentos.
- [x] Limpieza: nombres, altura a metros, porcentajes, zonas de tiro traducidas.
- [x] Validación: ningún jugador sin datos, sin valores absurdos (porcentajes 0-100, minutos coherentes, coordenadas dentro de la pista).
- [x] Formato de los JSON pensado para cargar rápido (índice ligero + un fichero por jugador; tiros compactos).
- [x] Tests de la limpieza y validación (pytest): 40 tests. — 2026-12-07
- [x] Decidir si se incluye 2026-27: no en la primera versión (ver `DECISIONES.md`). — 2026-12-07

### Fase 4 — Web (empezando por el comparador; 2 rondas de crítica por pantalla)
- [x] Proyecto Vite + React + TypeScript, linter, tests (Vitest), enrutado compatible con GitHub Pages y ruta base.
- [x] Sistema de diseño: variables claro/oscuro, tipografías autoalojadas, selector de tema con memoria (URL `?tema=` > elección guardada > preferencia del sistema).
- [x] Lógica de cálculo con tests: medias, porcentajes, percentiles, conclusiones automáticas.
- [x] Componente pista SVG (medidas reglamentarias) + mapa de tiros por celdas (por defecto) o tiro a tiro, con filtros por tipo de tiro y acierto/fallo.
- [x] Comparador: cabecera de duelo, barras enfrentadas, radar, mapas, conclusiones, URL compartible.
- [x] Ficha de jugador: datos, medias, evolución partido a partido con selector, mapa de tiros con filtros.
- [x] Inicio: buscador con autocompletado, comparaciones destacadas, resumen.
- [x] Acerca de.
- [x] 404, estados de carga/error/sin datos, favicon, Open Graph, detalle escondido, aviso legal visible.
- [x] Movimiento y `prefers-reduced-motion`. — 2026-12-07

### Fase 5 — Verificación
- [x] Probar en navegador: 12 jugadores y 5 comparaciones, móvil y escritorio, claro y oscuro, con capturas (`herramientas/revision-masiva.mjs`). — 2026-12-07
- [x] Enlaces compartidos, recarga en cada ruta y 404 (con la ruta base de GitHub Pages): `herramientas/verificar-rutas.mjs`. — 2026-12-07
- [x] Consola sin errores; tests, linter y build en verde. — 2026-12-07
- [x] Revisión técnica independiente del código y de la web, como la haría un reclutador exigente (7,5/10). — 2026-12-07
- [x] Revisión visual independiente solo con capturas: «¿parece genérica o de plantilla?» (primera ronda 7/10; segunda 8,5/10, «no parece genérica», con sus siete defectos corregidos). — 2026-12-26
- [x] Corregir lo encontrado y volver a comprobar. — 2026-12-26

### Fase 6 — Entrega
- [x] README.md con capturas, qué hace, cómo funciona, tecnologías, cómo ejecutarlo y cómo actualizar datos.
- [x] EXPLICACION.md: cómo funciona cada parte paso a paso, con diagramas y analogías.
- [~] Workflow de GitHub Actions (hecho: `.github/workflows/desplegar.yml`) + pasos exactos para crear el repo y publicar en Pages.

## 9. «Terminado» significa
- [ ] Build de producción funcionando y web correcta con la ruta base de GitHub Pages.
- [x] Las cuatro pantallas con datos reales y sin errores en consola.
- [x] Probada en móvil y escritorio, claro y oscuro, con capturas.
- [x] Enlaces compartidos y recarga funcionando en todas las rutas.
- [x] La revisión independiente de diseño ya no encuentra nada genérico o de plantilla.
- [x] Tests y linter en verde.
- [x] Documentos de la Fase 6 escritos.
- [ ] Resumen final: qué se hizo, qué se comprobó y cómo, y limitaciones conocidas.
