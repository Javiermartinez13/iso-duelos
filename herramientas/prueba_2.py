"""Segunda prueba: ficha (PlayerIndex), medias por partido, temporada en curso,
ritmo de peticiones y datos reales de dos jugadores para las maquetas."""
import json
import time
from pathlib import Path

from nba_api.stats.endpoints import (
    leaguedashplayerstats,
    playergamelog,
    playerindex,
    shotchartdetail,
)

SALIDA = Path(__file__).parent / "muestras"
SALIDA.mkdir(exist_ok=True)


def intento(nombre, funcion):
    inicio = time.time()
    try:
        resultado = funcion()
    except Exception as error:
        print(f"[FALLO] {nombre}: {type(error).__name__}: {str(error)[:200]}")
        return None
    print(f"[OK] {nombre}: {time.time() - inicio:.1f}s")
    return resultado


indice = intento(
    "playerindex 2025-26",
    lambda: playerindex.PlayerIndex(season="2025-26", league_id="00", timeout=60).get_data_frames()[0],
)
if indice is not None:
    print("filas:", len(indice))
    print(list(indice.columns))
    print(indice[indice["PERSON_ID"].isin([1628983, 203999, 1641705, 1629029])].to_string(index=False))

time.sleep(1)
medias = intento(
    "leaguedashplayerstats PerGame 2025-26",
    lambda: leaguedashplayerstats.LeagueDashPlayerStats(
        season="2025-26", season_type_all_star="Regular Season", per_mode_detailed="PerGame", timeout=60
    ).get_data_frames()[0],
)
if medias is not None:
    cols = ["PLAYER_ID", "PLAYER_NAME", "TEAM_ABBREVIATION", "AGE", "GP", "MIN", "PTS", "REB", "AST", "STL", "BLK", "TOV", "FG_PCT", "FG3_PCT", "FT_PCT", "FG3M", "FG3A", "FGA", "FTA", "PLUS_MINUS"]
    aptos = medias[medias["GP"] >= 50]
    print(aptos.sort_values("PTS", ascending=False)[cols].head(25).to_string(index=False))
    medias.to_json(SALIDA / "medias_2025-26.json", orient="records")

time.sleep(1)
actual = intento(
    "leaguedashplayerstats Totals 2026-27 (en curso)",
    lambda: leaguedashplayerstats.LeagueDashPlayerStats(
        season="2026-27", season_type_all_star="Regular Season", per_mode_detailed="Totals", timeout=60
    ).get_data_frames()[0],
)
if actual is not None:
    print("jugadores 2026-27:", len(actual), "| máx. partidos jugados:", int(actual["GP"].max()) if len(actual) else 0)

# Ritmo: 12 peticiones seguidas con 0,6 s de pausa, para estimar la descarga completa.
ids = [1628983, 203999, 1641705, 1629029, 1630162, 1627759]
inicio = time.time()
fallos = 0
tiros_por_jugador = {}
for pid in ids:
    for nombre, llamada in (
        ("gamelog", lambda: playergamelog.PlayerGameLog(player_id=pid, season="2025-26", season_type_all_star="Regular Season", timeout=60).get_data_frames()[0]),
        ("tiros", lambda: shotchartdetail.ShotChartDetail(team_id=0, player_id=pid, season_nullable="2025-26", season_type_all_star="Regular Season", context_measure_simple="FGA", timeout=60).get_data_frames()[0]),
    ):
        try:
            df = llamada()
            if nombre == "tiros":
                tiros_por_jugador[pid] = df
            else:
                df.to_json(SALIDA / f"gamelog_{pid}_2025-26.json", orient="records")
        except Exception as error:
            fallos += 1
            print(f"  fallo {nombre} {pid}: {type(error).__name__}: {str(error)[:120]}")
        time.sleep(0.6)
print(f"12 peticiones en {time.time() - inicio:.1f}s, fallos: {fallos}")
for pid, df in tiros_por_jugador.items():
    print(pid, "tiros:", len(df), "anotados:", int(df["SHOT_MADE_FLAG"].sum()))
    compacto = df[["LOC_X", "LOC_Y", "SHOT_MADE_FLAG", "SHOT_TYPE", "SHOT_ZONE_BASIC", "SHOT_ZONE_AREA", "SHOT_DISTANCE", "ACTION_TYPE", "GAME_DATE"]]
    compacto.to_json(SALIDA / f"tiros_{pid}_2025-26.json", orient="records")
