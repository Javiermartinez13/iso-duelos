# ISO · El uno contra uno de la NBA

Elige a dos jugadores de la NBA y míralos cara a cara: medias, percentiles, mapas de tiros y una crónica que se escribe sola a partir de los números. Datos reales de la temporada regular 2025-26.

**[Abrir la web](https://javiermartinez13.github.io/iso-duelos/)** · [Un duelo de ejemplo](https://javiermartinez13.github.io/iso-duelos/comparar/shai-gilgeous-alexander/nikola-jokic) · [Cómo funciona por dentro](EXPLICACION.md)

![Cartel del duelo entre Shai Gilgeous-Alexander y Nikola Jokić](docs/capturas/duelo.webp)

En baloncesto, una *iso* es la jugada en la que el equipo despeja un lado de la pista para que dos jugadores se queden solos. Las webs de estadísticas enseñan tablas enormes; esta responde a una sola pregunta: ¿quién es mejor en qué?

## Qué se puede hacer

- **Comparar a dos jugadores**: barras enfrentadas, radar de percentiles, mapas de tiros y conclusiones en texto. Cada duelo tiene su propia dirección para compartirlo.
- **Abrir la ficha de un jugador**: sus medias, la temporada partido a partido y su mapa de tiros con filtros.
- **Buscar** entre 158 jugadores (los 150 con más minutos y 8 que jugaron menos), por nombre (con o sin tildes) o por equipo.
- **Duelo al azar**, para quien no sabe por dónde empezar: sortea a dos jugadores con una anotación parecida.
- Verlo en claro («cartel de día») o en oscuro («cartel de noche»), en móvil o en escritorio.

| Mapas de tiros | Ficha de jugador |
|---|---|
| ![Mapas de tiros de los dos jugadores](docs/capturas/mapas.webp) | ![Ficha de Victor Wembanyama en oscuro](docs/capturas/ficha.webp) |

## Cómo funciona

```mermaid
flowchart LR
  A[stats.nba.com] -->|nba_api| B[Script de Python]
  B -->|limpia y valida| C[(JSON en el repositorio)]
  C --> D[React + TypeScript]
  D -->|GitHub Actions| E[GitHub Pages]
```

Un script de Python descarga los datos, los limpia, los valida y los guarda como JSON dentro del repositorio. La web es estática y solo lee esos ficheros: no hay servidor ni claves, y sigue funcionando aunque la API no responda. Son 129.584 tiros y 10.985 actuaciones, repartidos en un índice ligero y un fichero por jugador.

## Tecnologías

| Parte | Con qué |
|---|---|
| Datos | Python 3.14, `nba_api`, Pytest |
| Web | React 19, TypeScript, Vite, React Router |
| Gráficos | SVG dibujado a mano, sin librerías |
| Calidad | Vitest, Testing Library, axe-core, Playwright, Oxlint, Pyright |
| Publicación | GitHub Actions y GitHub Pages |

## Decisiones principales

- **Datos descargados en local.** stats.nba.com suele bloquear las direcciones de los servidores en la nube, así que GitHub Actions no descarga nada: solo comprueba, construye y publica.
- **Todo o nada al guardar.** Si un solo dato no pasa la validación, no se escribe ningún fichero.
- **Mapa por celdas.** Con más de mil tiros por jugador, los puntos se tapan junto al aro. Las celdas muestran a la vez cuánto se tira y cuánto se mete.
- **No depender del color.** Un jugador va en círculos y tinta maciza; el otro, en cuadrados y rayado.

El registro completo está en [DECISIONES.md](DECISIONES.md).

## Ejecutarlo en local

Hace falta [Node.js](https://nodejs.org/) en su versión LTS.

```bash
npm ci
npm run dev       # servidor de desarrollo
npm test          # tests de la web
npm run lint
npm run build     # genera dist/
```

### Actualizar los datos

Solo es necesario para volver a descargarlos; los de la temporada ya están en `public/datos`.

```bash
python -m venv scripts/.venv
scripts/.venv/Scripts/python -m pip install -r scripts/requirements.txt   # en macOS y Linux: scripts/.venv/bin/python
scripts/.venv/Scripts/python scripts/descargar.py
```

Tarda varios minutos, porque deja una pausa entre peticiones. Si se corta, al lanzarlo otra vez continúa por donde iba. Para ejecutar sus tests, desde `scripts`: `.venv/Scripts/python -m pytest -q`.

## Estructura

```text
scripts/          descarga, limpieza y validación de los datos (Python)
public/datos/     JSON que lee la web
src/calculos/     lógica con tests: percentiles, tiro real, zonas, crónica
src/componentes/  cartel, radar, mapas de tiros, gráficos
src/paginas/      inicio, ficha, comparador, acerca de y 404
herramientas/     revisión de páginas, accesibilidad y rutas en el navegador
maquetas/         las tres direcciones de diseño que se probaron
```

## Próximas mejoras

- Jugadores parecidos en cada ficha, según sus percentiles.
- Descargar el cartel de un duelo como imagen.
- «Adivina el jugador»: un mapa de tiros sin nombre y cuatro opciones.

## Limitaciones

- Solo la temporada regular 2025-26 y 158 jugadores: los 150 con más minutos y 8 que jugaron menos, pero con al menos 30 partidos y 20 puntos de media (Curry, Antetokounmpo, Embiid…). Llevan una marca con sus partidos.
- Los percentiles, los puestos y los líderes se calculan entre los 150, no con toda la liga.
- La API de origen no es oficial ni está documentada y podría cambiar.

## Aviso

Proyecto personal de Javier Martínez, sin relación con la NBA ni con sus equipos. No usa logos ni fotos. Los nombres de jugadores y equipos pertenecen a sus titulares.
