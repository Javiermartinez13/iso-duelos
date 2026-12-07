"""Descarga, limpia, valida y guarda los datos de la web.

Uso (desde la raíz del repositorio):
    scripts/.venv/Scripts/python scripts/descargar.py           # Windows
    scripts/.venv/bin/python scripts/descargar.py               # macOS / Linux

Genera public/datos/indice.json y public/datos/jugadores/<slug>.json.
Si algún dato no pasa la validación, no se escribe nada y se listan los errores.
"""
import json
import sys
from datetime import date
from pathlib import Path

from nba_api.stats.static import teams

from nba import cliente
from nba.limpieza import (
    altura_a_metros,
    crear_slug,
    leer_medias,
    leer_partido,
    leer_tiro,
    traducir_posicion,
)
from nba.validacion import validar_conjunto

TEMPORADA = "2025-26"
NUMERO_DE_JUGADORES = 150
CARPETA_DATOS = Path(__file__).resolve().parent.parent / "public" / "datos"
EQUIPOS = {equipo["abbreviation"]: equipo["full_name"] for equipo in teams.get_teams()}
PAISES = {
    "USA": "Estados Unidos", "Canada": "Canadá", "Serbia": "Serbia", "France": "Francia",
    "Germany": "Alemania", "Greece": "Grecia", "Slovenia": "Eslovenia", "Spain": "España",
    "Australia": "Australia", "Cameroon": "Camerún", "Turkey": "Turquía", "Turkiye": "Turquía",
    "Lithuania": "Lituania", "Latvia": "Letonia", "Finland": "Finlandia", "Croatia": "Croacia",
    "Italy": "Italia", "Japan": "Japón", "Switzerland": "Suiza", "Israel": "Israel",
    "Bahamas": "Bahamas", "Dominican Republic": "República Dominicana", "Nigeria": "Nigeria",
    "Senegal": "Senegal", "Sudan": "Sudán", "South Sudan": "Sudán del Sur", "New Zealand": "Nueva Zelanda",
    "Bosnia and Herzegovina": "Bosnia y Herzegovina", "Montenegro": "Montenegro", "Ukraine": "Ucrania",
    "Georgia": "Georgia", "Austria": "Austria", "Czech Republic": "República Checa", "Brazil": "Brasil",
    "Argentina": "Argentina", "Jamaica": "Jamaica", "United Kingdom": "Reino Unido", "England": "Inglaterra",
    "Great Britain": "Reino Unido", "Belgium": "Bélgica", "Netherlands": "Países Bajos", "Sweden": "Suecia",
    "Democratic Republic of the Congo": "República Democrática del Congo", "DRC": "República Democrática del Congo",
    "Mali": "Malí", "Haiti": "Haití", "Puerto Rico": "Puerto Rico", "Mexico": "México", "Poland": "Polonia",
    "Portugal": "Portugal", "Russia": "Rusia", "St. Lucia": "Santa Lucía", "Saint Lucia": "Santa Lucía",
}


def main():
    print(f"Temporada {TEMPORADA}: elegir los {NUMERO_DE_JUGADORES} jugadores con más minutos")
    elegidos = elegir_jugadores()
    medias_por_id = {fila["PLAYER_ID"]: fila for fila in cliente.filas(cliente.estadisticas_liga(TEMPORADA, "PerGame"))}

    jugadores = []
    for numero, fila_totales in enumerate(elegidos, start=1):
        print(f"[{numero}/{len(elegidos)}] {fila_totales['PLAYER_NAME']}")
        jugadores.append(construir_jugador(fila_totales, medias_por_id[fila_totales["PLAYER_ID"]]))

    errores = validar_conjunto(jugadores, minimo=NUMERO_DE_JUGADORES)
    if errores:
        print(f"\n{len(errores)} errores de validación; no se guarda nada:")
        for error in errores:
            print(" -", error)
        return 1

    guardar(jugadores)
    paises_sin_traducir = sorted({j["ficha"]["pais"] for j in jugadores if j["ficha"]["pais"] not in PAISES.values()})
    if paises_sin_traducir:
        print("Aviso: países sin traducir:", ", ".join(paises_sin_traducir))
    print(f"\nListo: {len(jugadores)} jugadores en {CARPETA_DATOS}")
    return 0


def elegir_jugadores():
    totales = cliente.filas(cliente.estadisticas_liga(TEMPORADA, "Totals"))
    totales.sort(key=lambda fila: fila["MIN"], reverse=True)
    return totales[:NUMERO_DE_JUGADORES]


def construir_jugador(fila_totales, fila_medias):
    jugador_id = fila_totales["PLAYER_ID"]
    info = cliente.filas(cliente.ficha_jugador(jugador_id), "CommonPlayerInfo")[0]
    partidos = cliente.filas(cliente.partidos_jugador(jugador_id, TEMPORADA))
    tiros = cliente.filas(cliente.tiros_jugador(jugador_id, TEMPORADA), "Shot_Chart_Detail")

    # Ordenados del primer al último partido (la API los da del último al primero).
    partidos_ordenados = sorted((leer_partido(p) for p in partidos), key=lambda p: p["fecha"])
    equipo = fila_totales["TEAM_ABBREVIATION"]
    return {
        "ficha": {
            "id": jugador_id,
            "slug": crear_slug(fila_totales["PLAYER_NAME"]),
            "nombre": fila_totales["PLAYER_NAME"],
            "nombre_pila": info["FIRST_NAME"],
            "apellido": info["LAST_NAME"],
            "equipo": equipo,
            "equipo_nombre": EQUIPOS.get(equipo, equipo),
            "dorsal": info["JERSEY"] or "",
            "posicion": traducir_posicion(info["POSITION"]),
            "altura": altura_a_metros(info["HEIGHT"]),
            "edad": int(fila_totales["AGE"]),
            "pais": PAISES.get(info["COUNTRY"], info["COUNTRY"]),
        },
        "medias": leer_medias(fila_medias),
        "partidos": partidos_ordenados,
        "tiros": [leer_tiro(t) for t in tiros],
    }


def guardar(jugadores):
    carpeta_jugadores = CARPETA_DATOS / "jugadores"
    carpeta_jugadores.mkdir(parents=True, exist_ok=True)
    for archivo in carpeta_jugadores.glob("*.json"):
        archivo.unlink()

    for jugador in jugadores:
        destino = carpeta_jugadores / f"{jugador['ficha']['slug']}.json"
        escribir_json(destino, jugador)

    indice = {
        "temporada": TEMPORADA,
        "actualizado": date.today().isoformat(),
        "jugadores": [dict(j["ficha"], medias=j["medias"]) for j in jugadores],
    }
    escribir_json(CARPETA_DATOS / "indice.json", indice)


def escribir_json(destino, contenido):
    texto = json.dumps(contenido, ensure_ascii=False, separators=(",", ":"))
    destino.write_text(texto, encoding="utf-8")


if __name__ == "__main__":
    sys.exit(main())
