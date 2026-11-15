"""Prueba real de stats.nba.com a través de nba_api (Fase 1).

Descarga: ranking de minutos 2025-26, y para un jugador el partido a partido
y todos sus tiros con coordenadas. Mide tiempos y guarda muestras en JSON.
"""
import json
import sys
import time
from pathlib import Path

from nba_api.stats.endpoints import (
    leaguedashplayerstats,
    playergamelog,
    shotchartdetail,
)

SALIDA = Path(__file__).parent / "muestras"
SALIDA.mkdir(exist_ok=True)
TEMPORADA = sys.argv[1] if len(sys.argv) > 1 else "2025-26"


def cronometrar(nombre, funcion):
    inicio = time.time()
    try:
        resultado = funcion()
    except Exception as error:  # queremos ver el error exacto
        print(f"[FALLO] {nombre}: {type(error).__name__}: {error}")
        return None
    print(f"[OK] {nombre}: {time.time() - inicio:.1f}s")
    return resultado


def main():
    print(f"== Temporada {TEMPORADA} ==")
    liga = cronometrar(
        "leaguedashplayerstats (totales)",
        lambda: leaguedashplayerstats.LeagueDashPlayerStats(
            season=TEMPORADA,
            season_type_all_star="Regular Season",
            per_mode_detailed="Totals",
            timeout=60,
        ).get_data_frames()[0],
    )
    if liga is None:
        return 1
    print("jugadores:", len(liga), "| columnas:", len(liga.columns))
    top = liga.sort_values("MIN", ascending=False).head(150)
    print(top[["PLAYER_ID", "PLAYER_NAME", "TEAM_ABBREVIATION", "GP", "MIN", "PTS"]].head(12).to_string(index=False))
    print("minutos del nº150:", float(top.iloc[-1]["MIN"]), "| partidos:", int(top.iloc[-1]["GP"]))
    top.to_json(SALIDA / f"top150_{TEMPORADA}.json", orient="records")

    jugador = top.iloc[0]
    pid = int(jugador["PLAYER_ID"])
    print("\nJugador de prueba:", jugador["PLAYER_NAME"], pid)

    time.sleep(1.0)
    partidos = cronometrar(
        "playergamelog",
        lambda: playergamelog.PlayerGameLog(
            player_id=pid, season=TEMPORADA, season_type_all_star="Regular Season", timeout=60
        ).get_data_frames()[0],
    )
    if partidos is not None:
        print("partidos:", len(partidos))
        print(partidos[["GAME_DATE", "MATCHUP", "WL", "MIN", "PTS", "REB", "AST"]].head(5).to_string(index=False))
        partidos.to_json(SALIDA / f"gamelog_{pid}_{TEMPORADA}.json", orient="records")

    time.sleep(1.0)
    tiros = cronometrar(
        "shotchartdetail",
        lambda: shotchartdetail.ShotChartDetail(
            team_id=0,
            player_id=pid,
            season_nullable=TEMPORADA,
            season_type_all_star="Regular Season",
            context_measure_simple="FGA",
            timeout=60,
        ).get_data_frames()[0],
    )
    if tiros is not None:
        print("tiros:", len(tiros), "| anotados:", int(tiros["SHOT_MADE_FLAG"].sum()))
        columnas = ["LOC_X", "LOC_Y", "SHOT_MADE_FLAG", "SHOT_TYPE", "SHOT_ZONE_BASIC", "SHOT_ZONE_AREA", "SHOT_DISTANCE", "ACTION_TYPE"]
        print(tiros[columnas].head(5).to_string(index=False))
        print("rango LOC_X:", int(tiros["LOC_X"].min()), int(tiros["LOC_X"].max()), "| rango LOC_Y:", int(tiros["LOC_Y"].min()), int(tiros["LOC_Y"].max()))
        print(tiros["SHOT_ZONE_BASIC"].value_counts().to_string())
        tiros.to_json(SALIDA / f"tiros_{pid}_{TEMPORADA}.json", orient="records")
    return 0


if __name__ == "__main__":
    sys.exit(main())
