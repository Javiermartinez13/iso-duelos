# Dirección C: Cartel de duelo

## Nombre propuesto
**Mano a Mano**: el nombre de un cartel de desafío de barrio, y en español se entiende a la primera.

## Concepto
Cada comparación es un cartel que anuncia un combate, impreso en risografía a dos tintas y pegado en una pared: cada jugador tiene un campo de color propio, y donde los dos campos se pisan sale una tercera tinta por sobreimpresión. La tabla de medidas del boxeo ("tale of the tape") hace de cara a cara, con las barras saliendo del eje central como dos púgiles en su esquina.

## Referencias reales
- Carteles de letterpress de Hatch Show Print (Nashville), con tipos de madera que llenan el ancho: https://hatchshowprint.com
- Carteles de boxeo con "tale of the tape" (los de los combates de Ali y Frazier de los 70, y los programas de pesaje de la televisión).
- Cartas de colores de risografía (tintas Fluorescent Orange, Teal y Black) y su comportamiento al sobreimprimir: https://stencil.wiki/wiki/Category:Riso_inks
- Cartelería de torneos callejeros (Rucker Park, Dyckman) con tiras de pegatina y cinta.

## Paleta
| Papel | Claro (cartel de día) | Oscuro (cartel de noche) |
|---|---|---|
| Papel | #ECEAE4 (gris frío) | #151515 (papel negro) |
| Papel de pegatina / pista | #F7F6F2 | #1F1F1D / #1C1C1B |
| Tinta de texto | #1A1A1A | #EDE8DE |
| Tinta secundaria | #47453F | #ABA69C |
| Tinta A (SGA) | #FF5F1F naranja fluorescente | #F05A1E |
| Tinta B (Jokić) | #00897B verde azulado | #00A8A0 |
| Sobreimpresión | multiply, sale un verde casi negro (#00330F aprox.) | screen, sale un melocotón claro (#F0C7AB aprox.) |

Las tintas de jugador solo van en marcas (campos, barras, puntos, líneas). El texto siempre va en tinta de texto, para que el contraste AA no dependa del naranja ni del verde.

## Tipografías (todas de Google Fonts, licencia SIL Open Font License)
- **Big Shoulders Display** 800/900: tipo de madera condensado para los nombres, que se ajustan al ancho de su columna ("GILGEOUS-" y "ALEXANDER" en dos líneas; cabe a 375 px), los titulares y las etiquetas.
- **Alfa Slab One** 400: slab gorda para "VS", dorsales, cifras ganadoras y la marca.
- **Familjen Grotesk** 400–700: texto, tablas y la crónica.

## La idea memorable
La cabecera es un cartel de verdad: dos campos de tinta con bordes irregulares (feTurbulence + feDisplacementMap) cortados en diagonal, una franja de sobreimpresión donde se pisan, el "VS" montado justo encima del corte, los dorsales gigantes en trama de semitono y la tira de pegatina con la temporada pegada encima del borde. Debajo va la tabla de medidas del combate. El resto de la página es tranquilo a propósito: papel, tinta negra y las dos tintas de los jugadores.

## Retícula
```
ESCRITORIO 1440                          MÓVIL 375
[marca  Inicio Comparar Acerca]  [tema]  [marca]        [tema]
+-----------------------------------+    [Inicio Comparar Acerca]
| SHAI       /####/      15  [pegat.]|    +---------------+
| GILGEOUS- /#VS#/                   |    | SHAI #2       |
| ALEXANDER/####/     NIKOLA         |    | GILGEOUS-     |
|  2      /####/      JOKIĆ          |    | ALEXANDER     |
+-----------------------------------+    |~~~~ VS ~~~~~~ |
| 2      | DORSAL |  15             |    | NIKOLA #15    |
| ...    | ...    |  ...            |    | JOKIĆ         |
+-----------------------------------+    +---------------+
CARA A CARA (7 col)   PERCENTILES (5)    | medidas 3 col |
DESDE DÓNDE TIRAN: pista A | pista B     cara a cara (etiqueta encima)
LA CRÓNICA (7 col)    ÚLTIMOS 12 (5)     radar / pista A / pista B
[pie: aviso legal en marco de imprenta]  crónica / tendencia / pie
```

## Registro de rondas

### Ronda 1 (primera construcción y captura)
Lo que vi:
- La tabla de medidas ocupaba dos filas de la retícula por dato (dt y dd caían en filas distintas por la colocación automática del grid): una franja negra enorme y vacía.
- La leyenda del radar estaba rota: la regla `.radar svg { width: 100% }` también estiraba las muestras de la leyenda, y el texto quedaba metido en una columna de una palabra. Además el radar arrancaba 150 px más abajo, con un hueco muerto al lado del cara a cara.
- Scroll horizontal en móvil (documento de 454 px): las etiquetas del radar se salían de su viewBox con overflow visible.
- La tilde de JOKIĆ chocaba con "NIKOLA" (interlineado de 0,82).
- Faltaba la tira de pegatina prevista en el concepto, y la pista parecía un vector limpio, no algo impreso.

Lo que cambié:
- Cada fila de medidas tiene ahora su fila de grid explícita (`--r`); hay tres columnas (valor A | medida | valor B) con cifras en slab de 26 px y un rótulo "Medidas oficiales del combate" pegado sobre el borde. La franja ha pasado de unos 560 a unos 390 px de alto.
- La leyenda del radar se ha reescrito como lista en vertical, el selector se ha restringido a `#radar-svg svg`, el viewBox se ha ampliado (overflow oculto), las cifras de anillo van entre ejes y el radar sube a la altura del cara a cara. La explicación "SGA / Jokić" se ha movido a la nota, generada en JS.
- Más aire bajo el nombre de pila (0,36 em).
- Tira de pegatina "Temporada regular 2025-26" con cinta en las esquinas, montada encima del borde superior del cartel.
- Las líneas de la pista llevan el filtro de tinta fina y un suelo en papel claro, así que parecen impresas.
- En móvil, las etiquetas de radar y tendencia suben de tamaño para pasar de 14 px reales.

### Captura final de comprobación
0 de scroll horizontal y 0 errores de consola en las cuatro combinaciones. Escritorio: 3873 px de alto; móvil: 5708 px.
