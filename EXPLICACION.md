# Cómo funciona ISO por dentro

Un recorrido por el proyecto siguiendo el camino de los datos: desde que se piden a la NBA hasta que se dibujan en la pantalla. Cada apartado dice en qué fichero está cada cosa.

## 1. La idea en un minuto

ISO tiene dos mitades que no se hablan directamente:

- **La cocina** (`scripts/`, en Python): va a por los datos, los limpia y los deja preparados.
- **El comedor** (`src/`, en React y TypeScript): coge lo que está preparado y lo sirve en pantalla.

Entre las dos hay una despensa: los ficheros JSON de `public/datos/`. La cocina solo trabaja cuando se quieren datos nuevos; el comedor puede abrir todos los días sin ella.

```mermaid
flowchart LR
  subgraph Local["En mi ordenador, solo al actualizar datos"]
    A[stats.nba.com] --> B[cliente.py<br/>pide y guarda en caché]
    B --> C[limpieza.py<br/>traduce y convierte]
    C --> D[validacion.py<br/>comprueba]
  end
  D --> E[(public/datos<br/>JSON)]
  subgraph Navegador["En el navegador de quien visita"]
    E --> F[src/datos<br/>carga]
    F --> G[src/calculos<br/>percentiles, zonas, crónica]
    G --> H[src/componentes<br/>gráficos SVG]
  end
```

**Por qué así.** La temporada ya ha terminado y los datos no cambian. Un servidor con base de datos solo añadiría coste, mantenimiento y algo más que se puede caer. Con ficheros estáticos, la web se publica gratis en GitHub Pages.

## 2. La descarga (`scripts/descargar.py` y `scripts/nba/cliente.py`)

`descargar.py` dirige el proceso:

1. Pide los totales y las medias por partido de toda la liga: dos peticiones.
2. Se queda con los 150 jugadores con más minutos y añade a las estrellas que se quedaron fuera: al menos 30 partidos y 20 puntos de media. Son 8, como Curry o Antetokounmpo, y se marcan con `anadido`.
3. Pide la plantilla de cada equipo en esa temporada, para saber qué dorsal llevaba cada uno.
4. Para cada uno de los 158, hace tres peticiones: ficha, partidos y tiros.

Son unas 500 peticiones, y `cliente.py` las hace con cuidado:

- **Pausa** de 0,7 segundos entre una y otra, para no saturar la API.
- **Reintentos** si algo falla, esperando 5, 15 y 30 segundos.
- **Caché** en `scripts/.cache`: cada respuesta se guarda en disco. Si la descarga se corta en el jugador 90, al relanzarla solo pide lo que falta. Es como guardar la partida.

## 3. La limpieza (`scripts/nba/limpieza.py`)

Son funciones pequeñas que convierten el formato de la NBA en el de la web:

| Llega | Queda | Función |
|---|---|---|
| `6-11` (pies y pulgadas) | `2.11` metros | `altura_a_metros` |
| `Forward-Center` | `Alero-pívot` | `traducir_posicion` |
| `Nikola Jokić` | `nikola-jokic`, para la dirección web | `crear_slug` |
| `HOU @ PHX` | rival PHX, fuera de casa | `leer_partido` |
| `Above the Break 3` | `frontal` | `zona_de_tiro` |

Son **funciones puras**: con la misma entrada dan siempre la misma salida y no tocan nada más. Por eso se prueban sin red y en milésimas de segundo.

Cada tiro se guarda como una lista corta en vez de como un objeto con nombres:

```json
[163, 199, 1, "frontal", "suspension"]
```

Son x, y, si entró, zona y tipo. Con 129.584 tiros, repetir los nombres de los campos en cada uno haría los ficheros mucho más pesados.

**Un detalle con el dorsal.** La ficha de la API trae el dorsal del equipo actual, no el de la temporada: Antetokounmpo salía con el 7 en vez del 34. Por eso se busca antes en la plantilla de esa temporada.

**Un detalle con el orden.** Un «Driving Floating Jump Shot» contiene la palabra *jump*, pero es una flotadora. Por eso `CATEGORIAS` es una lista ordenada que busca *float* antes que *jump*.

## 4. La validación (`scripts/nba/validacion.py`)

Antes de guardar se comprueba que nada esté vacío ni sea absurdo: alturas entre 1,60 y 2,40 m, porcentajes entre 0 y 100, tiros dentro de la pista, ningún jugador repetido.

La comprobación más útil **cruza dos fuentes de la propia API**: los tiros descargados uno a uno deben coincidir, con un margen del 3 %, con los intentos por partido multiplicados por los partidos jugados. Si faltara un trozo de la descarga, se notaría aquí.

Si algo falla no se guarda **nada**. Y si todo va bien, `guardar()` escribe en una carpeta nueva y solo al final la cambia por la antigua. Así un corte mientras escribe los ficheros no deja los datos a medias.

## 5. Los ficheros JSON (`public/datos/`)

- `indice.json` (80 kB): ficha y medias de los 158. Sirve para el buscador, el inicio y los percentiles.
- `jugadores/<slug>.json`: lo de cada jugador, incluidos sus partidos y sus tiros.

Al abrir un duelo se descargan tres ficheros: el índice y los dos jugadores. Los otros 156 no se tocan.

## 6. La carga en la web (`src/datos/`)

- `tipos.ts` describe la forma de los JSON. TypeScript avisa al programar si se usa un campo que no existe.
- `comprobar.ts` comprueba lo mínimo **al ejecutar**. TypeScript desaparece al compilar, así que no protege de un fichero estropeado.
- `cargar.ts` pide los ficheros y guarda las promesas en memoria para no pedir dos veces el mismo.
- `useDatos.ts` es el *hook* que usan las páginas. Devuelve siempre uno de cuatro estados: cargando, listo, no encontrado o error. Quien lo usa tiene que distinguir los casos.

`useDatos.ts` evita además un fallo clásico: si se cambia de jugador antes de que llegue la primera respuesta, la respuesta vieja se descarta. Sin eso se podría ver a un jugador con los datos de otro.

## 7. Los cálculos (`src/calculos/`)

Toda la lógica está separada de la parte visual y tiene tests.

### Tiro real (`tiroReal.ts`)

El porcentaje de tiro normal trata igual un triple que una canasta de dos y no cuenta los tiros libres. El tiro real sí:

```text
puntos ÷ (2 × (tiros de campo + 0,44 × tiros libres))
```

Con Gilgeous-Alexander: 31,1 ÷ (2 × (19,4 + 0,44 × 9,0)) = 66,6 %. El 0,44 es la estimación habitual de cuánta posesión gasta un tiro libre, porque suelen lanzarse de dos en dos y algunos llegan tras canasta.

### Percentiles (`percentiles.ts`)

El percentil dice qué porcentaje de los 150 jugadores tiene un valor **igual o menor**. El mejor siempre sale con 100. Los 8 añadidos no entran en la cuenta: con tan pocos partidos moverían la nota de los demás. De ellos se dice dónde quedarían (`plantilla.ts`).

Permite poner en el mismo radar cosas que no se pueden comparar directamente, como 31 puntos y 1,4 robos.

### Celdas del mapa (`celdas.ts`)

La pista se divide en cuadrados de 2 × 2 pies y cada tiro cae en uno:

```text
celda = redondear hacia abajo (x ÷ 20) × 20      (las coordenadas van en décimas de pie)
```

De cada celda se cuentan intentos y anotados. Al dibujarla, el contorno mide los intentos y el relleno los anotados. El tamaño usa la **raíz cuadrada**, porque lo que el ojo compara es el área: con el doble de tiros, la marca debe tener el doble de superficie, no el doble de lado.

### La crónica (`conclusiones.ts`)

No hay texto inventado, sino plantillas y reglas:

1. Se comparan volumen por zona, acierto por zona, puntos, rebotes y asistencias.
2. Se descartan las diferencias pequeñas. Por ejemplo, el volumen en una zona solo cuenta si la diferencia es de 0,8 tiros por partido y del 25 % como mínimo.
3. Cada frase recibe un peso según lo grande que sea la diferencia.
4. Se eligen las cuatro de más peso y se añade siempre la de tiro real. La primera hace de titular.

Si los dos jugadores se apellidan igual, como Amen y Ausar Thompson, `nombres.ts` hace que los textos usen el nombre completo.

### El duelo al azar (`dueloAlAzar.ts`)

El primer jugador puede ser cualquiera de los 158. El rival sale de los 30 que más se le acercan en puntos por partido, para que el duelo no esté decidido de antemano. La función recibe el generador de números al azar como parámetro: así los tests le pasan uno fijo y comprueban un resultado exacto.

## 8. Los gráficos (`src/componentes/`)

Todos son SVG escrito en React. Un SVG es un dibujo descrito con texto («un círculo en tal punto»), así que cada marca puede tener su color, su animación y su descripción para lectores de pantalla.

- **La pista** (`Pista.tsx`, `medidasPista.ts`) usa las medidas reglamentarias en décimas de pie, con el aro en (0, 0). Es el mismo sistema de coordenadas de los tiros, así que se dibujan donde dicen los datos, sin conversiones.
- **El radar** (`Radar.tsx`) convierte cada percentil en un punto: el eje da el ángulo, el percentil la distancia al centro, y coseno y seno dan la x y la y.
- **El cartel** (`CartelDuelo.tsx`) mide cada apellido y calcula el tamaño de letra para que llene su columna. Después mide dónde ha quedado el VS y corta los dos colores justo por ahí.
- **El borde de tinta** (`DefinicionesSvg.tsx`) es un filtro SVG que genera ruido y desplaza con él los bordes, para imitar una impresión en risografía.

El jugador de la izquierda va siempre en naranja, círculos y línea continua; el de la derecha, en verde, cuadrados y línea discontinua. Se distinguen aunque no se vean los colores.

## 9. Claro y oscuro (`src/estilos/base.css`)

Los colores son variables de CSS (`--papel`, `--tinta`, `--a`, `--b`) y cambiar de tema solo cambia su valor. La elección se guarda en el navegador. Un script pequeño en `index.html` la aplica antes de pintar la página, para que no haya un destello del tema equivocado.

## 10. La publicación (`.github/workflows/desplegar.yml`)

Con cada subida a `main`, GitHub Actions ejecuta los tests de Python, el linter y los tests de la web. Solo si todo pasa, construye y publica.

**Páginas con vista previa.** WhatsApp o LinkedIn no ejecutan JavaScript: solo leen el HTML que llega. Por eso, al construir, `vite.config.ts` guarda una copia de `index.html` por cada ficha, por cada duelo destacado, para «Comparar» y para «Acerca de», cada una con su título y su descripción (`vistaPrevia.ts`). La imagen es la misma en todas.

**El problema de las rutas.** El resto de los duelos son más de 11.000 parejas y no se guardan como fichero: `/comparar/a/b` la interpreta React. Si se abre ese enlace directamente, GitHub Pages responde con su página 404. La solución:

```mermaid
sequenceDiagram
  participant N as Navegador
  participant P as GitHub Pages
  N->>P: /iso-duelos/comparar/a/b
  P-->>N: 404.html (propio)
  Note over N: guarda la ruta pedida y va al inicio
  N->>P: /iso-duelos/
  P-->>N: index.html
  Note over N: recupera la ruta y React pinta el duelo
```

## 11. Cómo se comprueba

| Qué | Con qué |
|---|---|
| Limpieza, validación y guardado de datos | Pytest (`scripts/tests`) |
| Cálculos, carga de datos y buscador | Vitest y Testing Library (`src/**/*.test.*`) |
| 88 páginas: errores, desbordes, huecos y saltos al cargar | `herramientas/revision-masiva.mjs` |
| Buscador, filtros, tema, teclado | `herramientas/probar-interacciones.mjs` |
| Accesibilidad WCAG 2.1 AA, la parte automática | `herramientas/auditar-accesibilidad.mjs` |
| Enlaces directos y recarga como en GitHub Pages | `herramientas/verificar-rutas.mjs` |

Los tests automáticos de GitHub no incluyen las comprobaciones de `herramientas/`: esas se ejecutan a mano antes de publicar.

## 12. Qué no hace

- No tiene datos en directo ni de otras temporadas.
- Los percentiles comparan con los 150 jugadores con más minutos, no con toda la liga.
- El mapa corta la pista a unos 36 pies del fondo: los tiros desde más lejos cuentan en los totales, pero no se dibujan.
- La crónica solo habla de lo que está en sus reglas: no sabe de defensa, lesiones ni contexto.

## Glosario

| Término | Qué significa aquí |
|---|---|
| **Slug** | El nombre en versión dirección web: `nikola-jokic` |
| **Hook** | Función de React que da estado o comportamiento a un componente |
| **Función pura** | Misma entrada, misma salida, sin efectos secundarios |
| **Ruta base** | La carpeta en la que vive la web publicada: `/iso-duelos/` |
| **Percentil** | Porcentaje de jugadores con un valor igual o menor |
| **TS%** | *True shooting*, el tiro real |
