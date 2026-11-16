# Dirección B: Marcador / Acta

## Nombre propuesto
**La Mesa.** Es la mesa de anotadores del pabellón: el sitio donde está el marcador y donde se rellena el acta.

## Concepto
El modo oscuro es el marcador del pabellón: una carcasa de aluminio con LED de matriz de puntos y rótulos serigrafiados. SGA juega de LOCAL (ámbar) y Jokić de VISITANTE (rojo). El modo claro es el acta oficial en papel autocopiativo amarillo: el formulario va impreso en tinta verde-gris y se rellena a bolígrafo azul (SGA) y rojo (Jokić). Son dos objetos del mismo pabellón con el mismo contenido.

## Referencias
- Marcadores LED de pabellón con cifras de matriz de puntos y pilotos de posesión (catálogos de Daktronics: https://www.daktronics.com/en-us/markets/sports).
- Acta oficial FIBA y hoja de anotación (Reglas Oficiales de Baloncesto FIBA, apéndice B, "Acta del partido": https://www.fiba.basketball/documents).
- Hojas de tiro que se rellenan a mano con O/X en los banquillos, y los mapas de tiro de Kirk Goldsberry (CourtVision) para el rigor de la pista.
- Doto (Óliver Lalan), que nace de los displays de puntos: https://fonts.google.com/specimen/Doto

## Paleta
| Papel | Oscuro (marcador) | Claro (acta) |
|---|---|---|
| Superficie | #101210 carcasa con textura de aluminio cepillado; #070807 ventanas de LED | #F6EFC4 papel autocopiativo con grano |
| Tinta principal | #E9E6DD serigrafía | #2A2D36 bolígrafo negro (texto) |
| Tinta secundaria | #B4AFA3 | #435C51 texto del formulario; #5E7A6E líneas y cabeceras |
| Jugador A (local) | #FFB21A LED ámbar | #1F3FAE bolígrafo azul |
| Jugador B (visitante) | #FF3B1F LED rojo | #C4161C bolígrafo rojo |
| Apoyo | #3DFF6E piloto verde (solo marca al ganador de cada fila); #2A2620 LED apagado | #5A3D78 tinta de sello (sello "Temporada regular") |

## Tipografías (todas con licencia SIL Open Font License, en Google Fonts)
- **Big Shoulders** (opsz 10-72, wght 100-900): rotulación de la carcasa y del formulario, títulos y etiquetas.
- **Doto** (ROND 0-100, wght 100-900): cifras LED en oscuro con ROND 100. Los LED apagados se ven detrás porque el carácter "8" va dibujado como fantasma.
- **Public Sans** (wght 100-900): texto que tiene que leerse.
- **Shantell Sans** (wght 300-800, ejes BNCE e INFM): todo lo que en el acta va "escrito a bolígrafo" (cifras, nombres, observaciones y tooltips).

## La idea memorable
El mismo duelo en dos objetos físicos: el selector de tema no se llama "claro/oscuro" sino **Marcador / Acta**. Cada pieza cambia de material:
- Las barras pasan de segmentos LED que se encienden a casillas tachadas a boli.
- Al ganador lo marca un piloto verde en el marcador y un círculo a mano en el acta.
- El mapa de tiros pasa de un panel LED agregado en celdas de 2×2 pies (el anillo apagado son los intentos y el LED encendido, los anotados) a la hoja de tiros con O y X a bolígrafo, tiro a tiro.
- La crónica pasa de un titular en LED a las "Observaciones" sobre papel pautado, con la firma del anotador.

## Registro de rondas

### Ronda 0 (primera construcción, hecha en una sesión anterior)
Versión completa con los 8 bloques, los dos temas, la coreografía de entrada y prefers-reduced-motion. Informe: 0 scroll horizontal y 0 errores en las 4 combinaciones.

### Ronda 1: crítica
- **Móvil, cabecera rota.** En la rejilla de 2 columnas, el visitante caía en la columna izquierda debajo del centro y dejaba media pantalla vacía. Además no había duelo: los dos jugadores no se enfrentaban.
- **Barras.** En los porcentajes, el "%" de "66,6 %" se metía en la barra (oscuro) y tocaba los segmentos (claro). En móvil las barras medían unos 50 px y no se leía la competición.
- **Cabecera de la web en móvil.** Ocupaba 4 filas antes de llegar al duelo.
- **El acta no parecía un acta.** No tenía encabezado de formulario ni sello, así que era "papel amarillo con cajas". La carcasa del marcador no tenía placa con el nombre.
- **Crónica en oscuro.** Era texto corrido genérico y no tenía nada del marcador.
- **Texto pequeño en móvil.** Las etiquetas del radar (~13 px) y los textos de la tendencia (~10 px) no llegaban al mínimo de 14 px.
- **Radar en oscuro.** La línea discontinua de Jokić y los anillos casi no se veían.
- **Detalles.** Las cifras perdedoras en LED salían demasiado tenues. El aviso partía "2025-/26". En la cabecera del acta, la casilla de puntos del local se estiraba y rompía la simetría con el visitante.

### Ronda 1: cambios
- **Cabecera del duelo.** Rejilla con áreas: "placa / A | B / centro" en móvil y "placa / A | centro | B" en escritorio. Los dos jugadores quedan enfrentados también a 375 px, con cifras y casillas más compactas y las fichas en flex-wrap sin cortes.
- **Placa y encabezado.** En oscuro hay una placa serigrafiada "LA MESA" con rejillas de altavoz. En claro hay un encabezado de formulario "Acta del duelo" con los campos Competición y "Duelo n.º" (sacado de los id de los jugadores) y un sello de goma con textura de tinta.
- **Barras.** El "%" va como unidad pequeña en la fuente de rotulación y las columnas de valor son más anchas. En móvil, cada fila pone las cifras y la etiqueta arriba y las barras a todo el ancho debajo, enfrentadas en el eje (unos 130 px por lado).
- **Cabecera de la web.** En móvil queda en 3 filas: marca + selector Marcador/Acta, navegación, botón de copiar.
- **Crónica.** La primera conclusión hace de titular: en LED Doto ámbar en el marcador y subrayada a boli en el acta.
- **Radar.** Más margen en el viewBox y etiquetas de 23 px (27 px en móvil, que se ven a ~14 px). La línea de Jokić es más gruesa y el discontinuo más marcado. Los anillos y ejes LED son más visibles.
- **Tendencia.** Textos a 15/17 px en móvil y escalados en escritorio.
- **Detalles.** Las líneas LED de la pista son más brillantes. La temporada va en un span sin corte. Las casillas del local se alinean a la izquierda en espejo con el visitante. Las cifras perdedoras en LED tienen más peso.

### Comprobación final
Informe: 0 scroll horizontal y 0 errores de consola en escritorio-claro, escritorio-oscuro, movil-claro y movil-oscuro. Revisadas las capturas completas de escritorio en los dos temas, la parte superior de móvil en los dos temas, el recorte de mapas y el de duelo.
