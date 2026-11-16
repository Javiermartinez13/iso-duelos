# DECISIONES

Registro de decisiones tomadas sin preguntar (o tras preguntar en la Fase 1). Una línea por decisión: fecha, decisión y motivo.

| Fecha | Decisión | Motivo |
|---|---|---|
| 2026-11-15 | Temporada objetivo: regular 2025-26. | Es la última temporada completa a fecha de inicio del proyecto. |
| 2026-11-15 | Fuente principal: stats.nba.com vía `nba_api` (Python). | Probada con descargas reales: medias, partido a partido, tiros con coordenadas y ficha; rápida y sin fallos con pausas de 0,6 s. |
| 2026-11-16 | Plan B: `shufinskiy/nba_data` para tiros + API de ESPN para partido a partido. | Ambas probadas; los tiros cuadran exactamente con la fuente principal. |
| 2026-11-16 | Descartar `cdn.nba.com`. | Devuelve 403 a una petición normal y no se van a falsear cabeceras. |
| 2026-11-16 | Los datos se descargan en local y se suben al repo como JSON; GitHub Actions solo construye y publica. | stats.nba.com suele bloquear IPs de servidores en la nube; así la web no depende de que la API responda. |
| 2026-11-16 | Trabajo repartido en ~4 semanas, cerrando cada bloque con commit. | Avanzar por bloques terminados y fáciles de retomar. |
