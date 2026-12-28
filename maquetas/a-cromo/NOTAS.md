# Dirección A: Cromo

## Nombre propuesto
**Reverso**: el nombre de la cara del cromo donde viven las estadísticas.

## Concepto
Cada jugador es un cromo de principios de los 90 y el duelo enfrenta dos cromos, inclinados uno contra el otro sobre un eje de corte central. Todo lo demás es "el reverso": cartulina gris, cabeceras en bloque de tinta y cifras impresas en cuatricromía, donde A es tinta plana cian y B es trama de semitono magenta.

## Referencias
Los enlaces llevan a cada serie en Trading Card Database.
- SkyBox [1990-91](https://www.tcdb.com/ViewSet.cfm/sid/2081/1990-91-SkyBox) y [1991-92](https://www.tcdb.com/ViewSet.cfm/sid/2089/1991-92-SkyBox) (fondos geométricos de colores y fotos recortadas)
- [Fleer 1990-91](https://www.tcdb.com/ViewSet.cfm/sid/2076/1990-91-Fleer) (franjas de color en diagonal y cinta con el nombre)
- [NBA Hoops 1990-91](https://www.tcdb.com/ViewSet.cfm/sid/2080/1990-91-Hoops) (reversos con tabla densa y cabecera de color)
- [Upper Deck 1991-92](https://www.tcdb.com/ViewSet.cfm/sid/2090/1991-92-Upper-Deck) (marcos gruesos, tipografía itálica ancha)
- Álbumes Panini "Baloncesto" de la ACB y la NBA de los 90 en España (fichas con datos y cromo pegado)
- Vocabulario de imprenta: cruces de registro, marcas de corte, tira de control CMYK, trama de semitono

## Paleta
| Papel | Claro (cartulina de reverso) | Oscuro (inserto de colección) |
|---|---|---|
| Fondo | #CFCAC0 cartulina gris | #1D1C1A cartulina negra mate (con rayado de 115° casi invisible) |
| Superficie | #F4F4F0 estuco | #2C2B28 |
| Tinta | #17140F negro de imprenta (K) | #EEEAE0 |
| Jugador A | #009FE3 cian de proceso, tinta plana | #0A9BD0 |
| Jugador B | #E6007E magenta de proceso, trama de semitono | #F23C9C |
| Acento | #FFE500 amarillo de proceso | #E4FF3B amarillo flúor |
| Filete | #17140F | #C9CCD2 plata (las cintas con el nombre llevan degradado metálico de "foil") |

El oscuro tiene su propio diseño: filetes y cabeceras en plata, cintas con el nombre en foil metálico, sombra de los cromos en amarillo flúor (no en negro) y fusión `screen` en lugar de `multiply` en los desfases de registro.

## Tipografías
- **Anybody** (Tilt Type, SIL Open Font License 1.1). Ejes: anchura 50-150 y peso 100-900, con cursiva. Se usa a 900 en cursiva con anchura 110-150 para nombres, dorsales, cifras y cabeceras de bloque.
- **Atkinson Hyperlegible Next** (Braille Institute, SIL Open Font License 1.1). Peso 200-800, con cursiva. Para el texto, las etiquetas, las tablas y las leyendas.
Las dos se cargan desde Google Fonts y se comprobó que la URL css2 con esos ejes responde 200.

## La idea memorable
**Los dos cromos de la cabecera**, dibujados enteros en CSS: marco grueso troquelado, forma geométrica al estilo SkyBox (círculo plano para A y triángulo en trama para B), franja Fleer en diagonal, dorsal gigante con sombra desregistrada, iniciales en vertical, letra A/B en chapa amarilla y cinta inclinada con el nombre. Están girados el uno hacia el otro sobre una cruz de registro, que hace de eje del duelo y baja por toda la página como línea de corte. A partir de ahí todo es reverso y se mantiene sobrio.

## Cómo se distinguen los dos jugadores sin color
A = izquierda, letra A, tinta plana, línea continua, vértices cuadrados. B = derecha, letra B, trama de semitono, línea discontinua, vértices circulares. En el cara a cara, el ganador de cada fila va en cursiva gruesa y más grande, con subrayado amarillo; el perdedor va en redonda fina y gris. Los empates llevan la chapa "= empate".

## Registro de rondas

### Ronda 1: crítica (capturas de la versión inicial)
- **Móvil con scroll horizontal**: la tabla `.vh` de las barras seguía midiendo 439 px y el "15" de Jokić se salía del cromo.
- **El cromo de Jokić se veía roto**: el "15", con anchura 150, chocaba con la franja y la cinta y no se leía como dorsal.
- **Radar violeta**: el cian con `multiply` debajo de la trama magenta daba un morado justo en la zona prohibida (degradado o mancha violeta) y además ensuciaba la lectura.
- **Ganador tachado en oscuro**: el resalte amarillo pasaba por la mitad de las cifras claras y parecía una tachadura.
- **"2025-26" partido en dos líneas** dentro del sello central.
- **La pista era correcta pero no "de cromo"**: le faltaba un gesto de imprenta y las cifras clave sobre la propia ilustración. Además, la nube de tiros junto al aro era una mancha blanca por el contorno de papel.
- **Radar en móvil**: las etiquetas quedaban por debajo de 14 px una vez escaladas, las cifras de los anillos tapaban los polígonos y la leyenda A se desbordaba.

### Ronda 1: cambios
- La tabla accesible pasa a un `<details>` visible, "Ver el cara a cara como tabla" (vista de tabla real y sin desborde).
- Dorsal de dos cifras a 50cqw con anchura 125 % y colocado más arriba.
- Radar: sin `multiply`. La trama magenta, solo de puntos y menos densa, se imprime encima de la tinta plana cian (semitono sobre plano, como en la imprenta). Lienzo más grande (580), etiquetas de 24 unidades en móvil (unos 14 px reales), sin cifras en los anillos (lo explica la cabecera) y leyendas que se ajustan.
- El resalte del ganador pasa a ser un subrayado grueso bajo la cifra, en ambos temas y también en las tablas de zonas.
- Sello central más ancho (184 px) y con `nowrap`.
- Pista: marcas de corte de imprenta en las cuatro esquinas del marco, puntos más pequeños con contorno fino, y dos chapas amarillas "estampadas" sobre la pista (Bajo el aro y Triple frontal, con su % calculado), que aparecen al terminar de dibujarse los tiros. En móvil se ocultan para no bajar de 14 px, porque la tabla de zonas ya da esos datos.
- Oscuro: sombra de los cromos en amarillo flúor.

### Comprobación final
Escritorio y móvil, en claro y en oscuro: 0 scroll horizontal y 0 errores de consola.
