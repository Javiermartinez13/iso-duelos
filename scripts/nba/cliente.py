"""Acceso a stats.nba.com a través de nba_api, con pausas, reintentos y caché en disco.

La caché guarda cada respuesta en scripts/.cache: si la descarga se corta a mitad,
al volver a lanzarla solo se piden los datos que faltan.
"""
import json
import time
from pathlib import Path

from nba_api.stats.endpoints import (
    commonplayerinfo,
    commonteamroster,
    leaguedashplayerstats,
    playergamelog,
    shotchartdetail,
)

CARPETA_CACHE = Path(__file__).resolve().parent.parent / ".cache"
PAUSA_ENTRE_PETICIONES = 0.7
ESPERAS_REINTENTO = (5, 15, 30)
TIEMPO_MAXIMO = 60


def estadisticas_liga(temporada, modo):
    """modo: 'Totals' o 'PerGame'."""
    return _pedir(
        f"liga_{temporada}_{modo}",
        lambda: leaguedashplayerstats.LeagueDashPlayerStats(
            season=temporada,
            season_type_all_star="Regular Season",
            per_mode_detailed=modo,
            timeout=TIEMPO_MAXIMO,
        ),
    )


def ficha_jugador(jugador_id):
    return _pedir(
        f"ficha_{jugador_id}",
        lambda: commonplayerinfo.CommonPlayerInfo(player_id=jugador_id, timeout=TIEMPO_MAXIMO),
    )


def plantilla_equipo(equipo_id, temporada):
    return _pedir(
        f"plantilla_{equipo_id}_{temporada}",
        lambda: commonteamroster.CommonTeamRoster(team_id=equipo_id, season=temporada, timeout=TIEMPO_MAXIMO),
    )


def partidos_jugador(jugador_id, temporada):
    return _pedir(
        f"partidos_{jugador_id}_{temporada}",
        lambda: playergamelog.PlayerGameLog(
            player_id=jugador_id,
            season=temporada,
            season_type_all_star="Regular Season",
            timeout=TIEMPO_MAXIMO,
        ),
    )


def tiros_jugador(jugador_id, temporada):
    return _pedir(
        f"tiros_{jugador_id}_{temporada}",
        lambda: shotchartdetail.ShotChartDetail(
            team_id=0,
            player_id=jugador_id,
            season_nullable=temporada,
            season_type_all_star="Regular Season",
            context_measure_simple="FGA",
            timeout=TIEMPO_MAXIMO,
        ),
    )


def filas(respuesta, nombre_tabla=None):
    """Convierte la respuesta en una lista de diccionarios (una por fila)."""
    tablas = respuesta["resultSets"]
    tabla = tablas[0]
    if nombre_tabla is not None:
        tabla = next(t for t in tablas if t["name"] == nombre_tabla)
    cabeceras = tabla["headers"]
    return [dict(zip(cabeceras, fila)) for fila in tabla["rowSet"]]


def _pedir(clave, crear_endpoint):
    archivo = CARPETA_CACHE / f"{clave}.json"
    if archivo.exists():
        return json.loads(archivo.read_text(encoding="utf-8"))

    respuesta = _pedir_con_reintentos(clave, crear_endpoint)
    CARPETA_CACHE.mkdir(exist_ok=True)
    archivo.write_text(json.dumps(respuesta), encoding="utf-8")
    time.sleep(PAUSA_ENTRE_PETICIONES)
    return respuesta


def _pedir_con_reintentos(clave, crear_endpoint):
    for intento, espera in enumerate(ESPERAS_REINTENTO, start=1):
        try:
            return crear_endpoint().get_dict()
        except Exception as error:  # nba_api lanza errores de red muy variados
            print(f"  aviso: {clave} falló (intento {intento}): {type(error).__name__}. Reintento en {espera} s")
            time.sleep(espera)
    return crear_endpoint().get_dict()
