"""Prepara datos REALES (2025-26) de dos jugadores para las maquetas de la Fase 1."""
import json
import time
from pathlib import Path

import pandas as pd
from nba_api.stats.endpoints import commonplayerinfo

BASE = Path(__file__).parent
MUESTRAS = BASE / "muestras"
IDS = {"a": 1628983, "b": 203999}  # Shai Gilgeous-Alexander, Nikola Jokić
ZONAS = {
    "Restricted Area": "Bajo el aro",
    "In The Paint (Non-RA)": "Pintura",
    "Mid-Range": "Media distancia",
    "Left Corner 3": "Triple de esquina",
    "Right Corner 3": "Triple de esquina",
    "Above the Break 3": "Triple frontal",
    "Backcourt": "Campo propio",
}

medias = pd.read_json(MUESTRAS / "medias_2025-26.json")
top = pd.read_json(MUESTRAS / "top150_2025-26.json")
grupo = medias[medias["PLAYER_ID"].isin(top["PLAYER_ID"])].copy()
grupo["TS_PCT"] = grupo["PTS"] / (2 * (grupo["FGA"] + 0.44 * grupo["FTA"]))


def percentil(columna, valor):
    return round(float((grupo[columna] <= valor).mean()) * 100)


salida = {"temporada": "2025-26", "jugadores": {}}
for clave, pid in IDS.items():
    fila = grupo[grupo["PLAYER_ID"] == pid].iloc[0]
    info = commonplayerinfo.CommonPlayerInfo(player_id=pid, timeout=60).get_data_frames()[0].iloc[0]
    time.sleep(0.8)
    tiros = pd.read_json(MUESTRAS / f"tiros_{pid}_2025-26.json")
    tiros["ZONA"] = tiros["SHOT_ZONE_BASIC"].map(ZONAS)
    por_zona = []
    for zona, sub in tiros.groupby("ZONA"):
        por_zona.append({
            "zona": zona,
            "intentos": int(len(sub)),
            "anotados": int(sub["SHOT_MADE_FLAG"].sum()),
            "pct": round(float(sub["SHOT_MADE_FLAG"].mean()) * 100, 1),
            "por_partido": round(len(sub) / int(fila["GP"]), 1),
        })
    por_zona.sort(key=lambda z: -z["intentos"])
    partidos = pd.read_json(MUESTRAS / f"gamelog_{pid}_2025-26.json")
    salida["jugadores"][clave] = {
        "id": pid,
        "nombre": fila["PLAYER_NAME"],
        "equipo": fila["TEAM_ABBREVIATION"],
        "equipo_nombre": f"{info['TEAM_CITY']} {info['TEAM_NAME']}",
        "dorsal": str(info["JERSEY"]),
        "posicion": info["POSITION"],
        "altura": info["HEIGHT"],
        "pais": info["COUNTRY"],
        "edad": int(fila["AGE"]),
        "medias": {
            "PJ": int(fila["GP"]), "MIN": float(fila["MIN"]), "PTS": float(fila["PTS"]),
            "REB": float(fila["REB"]), "AST": float(fila["AST"]), "ROB": float(fila["STL"]),
            "TAP": float(fila["BLK"]), "PER": float(fila["TOV"]),
            "TC_PCT": round(float(fila["FG_PCT"]) * 100, 1), "T3_PCT": round(float(fila["FG3_PCT"]) * 100, 1),
            "TL_PCT": round(float(fila["FT_PCT"]) * 100, 1), "TS_PCT": round(float(fila["TS_PCT"]) * 100, 1),
            "T3A": float(fila["FG3M"]), "MAS_MENOS": float(fila["PLUS_MINUS"]),
        },
        "percentiles": {
            "PTS": percentil("PTS", fila["PTS"]), "REB": percentil("REB", fila["REB"]),
            "AST": percentil("AST", fila["AST"]), "ROB": percentil("STL", fila["STL"]),
            "TAP": percentil("BLK", fila["BLK"]), "TS_PCT": percentil("TS_PCT", fila["TS_PCT"]),
        },
        "zonas": por_zona,
        "ultimos_pts": [int(p) for p in partidos["PTS"].head(12)][::-1],
        "tiros": [[int(x), int(y), int(m)] for x, y, m in zip(tiros["LOC_X"], tiros["LOC_Y"], tiros["SHOT_MADE_FLAG"]) if y < 380],
    }

(BASE / "datos-maqueta.json").write_text(json.dumps(salida, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
resumen = {k: {c: v for c, v in j.items() if c != "tiros"} | {"n_tiros": len(j["tiros"])} for k, j in salida["jugadores"].items()}
print(json.dumps(resumen, ensure_ascii=False, indent=1))
