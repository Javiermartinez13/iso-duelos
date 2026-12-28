# DECISIONES

Registro de decisiones del proyecto. Una línea por decisión: fecha, decisión y motivo.

| Fecha | Decisión | Motivo |
|---|---|---|
| 2026-11-15 | Temporada objetivo: regular 2025-26. | Es la última temporada completa a fecha de inicio del proyecto. |
| 2026-11-15 | Fuente principal: stats.nba.com vía `nba_api` (Python). | Probada con descargas reales: medias, partido a partido, tiros con coordenadas y ficha; rápida y sin fallos con pausas de 0,6 s. |
| 2026-11-16 | Plan B: `shufinskiy/nba_data` para tiros + API de ESPN para partido a partido. | Ambas probadas; los tiros cuadran exactamente con la fuente principal. |
| 2026-11-16 | Descartar `cdn.nba.com`. | Devuelve 403 a una petición normal y no se van a falsear cabeceras. |
| 2026-11-16 | Los datos se descargan en local y se suben al repo como JSON; GitHub Actions solo construye y publica. | stats.nba.com suele bloquear IPs de servidores en la nube; así la web no depende de que la API responda. |
| 2026-11-16 | Trabajo repartido en ~4 semanas, cerrando cada bloque con commit. | Avanzar por bloques terminados y fáciles de retomar. |
| 2026-12-07 | Nombre de la web: **ISO** («El uno contra uno de la NBA»). | En baloncesto, una «iso» es la jugada de aislamiento uno contra uno: es exactamente lo que hace el comparador. Corto, con carácter y funciona a tamaño de cartel. |
| 2026-12-07 | Dirección de diseño: C «Cartel de duelo» (risografía a dos tintas, tipos de madera, «tale of the tape»). | Es la que mejor transmite un duelo y la que más impacta en los primeros segundos. |
| 2026-12-07 | Mapa de tiros agregado por celdas por defecto, con opción de ver todos los tiros. | Con 300-400 tiros junto al aro, los puntos sueltos forman una mancha ilegible; las celdas (idea de la maqueta B) muestran volumen y acierto a la vez. |
| 2026-12-07 | URL limpias (`/comparar/<jugador-a>/<jugador-b>`) con un `404.html` que redirige a la aplicación en GitHub Pages. | Enlaces legibles y compartibles que funcionan al recargar y al abrirlos directamente. |
| 2026-12-07 | Imagen de vista previa (Open Graph) única para toda la web. | Una por pareja exigiría generar miles de páginas estáticas. |
| 2026-12-07 | Sin temporada 2026-27 en curso en la primera versión. | Solo lleva unos 25 partidos; mejor menos datos y todo perfecto. Se puede añadir al final. |
| 2026-12-07 | Fuentes autoalojadas con Fontsource en lugar de cargarlas desde Google Fonts. | Más rápido, sin peticiones a terceros y sin parpadeo de tipografía. |
| 2026-12-07 | Gráficos dibujados a mano en SVG, sin librería de gráficos. | Control total del estilo de cartel, menos peso y código fácil de explicar. |
| 2026-12-07 | Los cálculos derivados (percentiles, % tiro real, zonas, conclusiones) se hacen en TypeScript con tests; Python solo descarga, limpia y valida. | La lógica que se ve en pantalla queda junto a la interfaz y probada con Vitest. |
| 2026-12-07 | Commits con el correo privado de GitHub (noreply), configurado solo en este repositorio. | El repositorio será público y no debe mostrar el correo personal; GitHub sigue atribuyendo los commits a la cuenta. |
| 2026-12-26 | Pyright configurado en la raíz (`pyrightconfig.json`) apuntando a `scripts/.venv`. | Sin eso revisaba con el Python del sistema y daba por no instalada `nba_api`. |
| 2026-12-26 | «Acerca de» explica el proceso siguiendo un tiro real, en lugar de cuatro bloques de texto. | Enseña los datos de verdad en cada paso y reutiliza el mapa de tiros, la pieza más reconocible de la web. |
| 2026-12-26 | Cuando los dos jugadores se apellidan igual, los textos del duelo usan el nombre completo. | Hay nueve apellidos repetidos entre los 150 y la crónica no aclaraba de quién hablaba. |
| 2026-12-26 | En escritorio, la etiqueta de temporada del duelo va sobre la franja del VS. | En la esquina derecha tapaba el dorsal del segundo jugador. |
| 2026-12-26 | El radar ya no acompaña al lector al bajar; se queda junto a la tabla. | Se montaba sobre los mapas de tiros. |
| 2026-12-26 | En el duelo al azar, el rival sale de los 30 jugadores más parecidos en puntos. | Con un sorteo puro podían salir duelos muy desiguales. |
| 2026-12-26 | La pantalla de carga ocupa toda la altura de la ventana. | El pie se veía durante la carga y saltaba al llegar los datos. |
| 2026-12-26 | En un duelo, la pestaña del navegador dice «Comparar · ISO», sin los apellidos. | Queda más limpia; los nombres ya se ven en el cartel. |
| 2026-12-28 | Si una búsqueda no da resultados, el buscador explica que solo están los jugadores con más minutos. | Faltan estrellas que se perdieron casi toda la temporada y parecía un fallo de la web. |
| 2026-12-28 | Las notas de trabajo quedan fuera del repositorio; las ideas pendientes van en el README. | A quien visita el repositorio le sirven las próximas mejoras, no la planificación diaria. |
| 2026-12-28 | Un fichero HTML por ficha y por duelo destacado, con su título y su descripción; el resto de duelos sigue pasando por `404.html`. | Las redes sociales no ejecutan JavaScript y esos enlaces respondían 404. Hacerlo con todas las parejas serían más de 11.000 ficheros. |
| 2026-12-28 | Además de los 150 con más minutos, entran los que se quedaron fuera con al menos 30 partidos y 20 puntos de media: 8 jugadores, marcados con sus partidos. | Faltaban estrellas como Curry o Antetokounmpo. Con cualquier mínimo entre 21 y 33 partidos entran los mismos 8. |
| 2026-12-28 | Percentiles, puestos y líderes se siguen calculando entre los 150. | Las medias de pocos partidos son menos estables y habrían cambiado la nota de todos los demás. |
| 2026-12-28 | El dorsal sale de la plantilla de la temporada, no de la ficha del jugador. | La ficha da el del equipo actual: 25 de los 150 llevaban un dorsal que no era el de 2025-26. |
| 2026-12-28 | Las cuatro tipografías principales se piden desde el principio (`preload`). | Si llegaban tarde, el texto se recolocaba al cargar en móvil. |
