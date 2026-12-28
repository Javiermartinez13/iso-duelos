"""Descarga, limpia, valida y guarda los datos de la web.

Uso (desde la raíz del repositorio):
    scripts/.venv/Scripts/python scripts/descargar.py           # Windows
    scripts/.venv/bin/python scripts/descargar.py               # macOS / Linux
    ... descargar.py --sin-cache                                 # vuelve a pedirlo todo

Las respuestas de la API se guardan en scripts/.cache para poder reanudar una
descarga cortada; con --sin-cache se borra esa caché antes de empezar.

Genera public/datos/indice.json y public/datos/jugadores/<slug>.json.
Si algún dato no pasa la validación, no se escribe nada y se listan los errores.
"""
import argparse
import json
import shutil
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
# Estrellas que se quedan fuera de los 150 por haber jugado menos.
MINIMO_PARTIDOS = 30
MINIMO_PUNTOS = 20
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
    argumentos = argparse.ArgumentParser(description="Descarga los datos de la web.")
    argumentos.add_argument("--sin-cache", action="store_true", help="borra la caché y vuelve a pedirlo todo")
    if argumentos.parse_args().sin_cache and cliente.CARPETA_CACHE.exists():
        shutil.rmtree(cliente.CARPETA_CACHE)

    print(f"Temporada {TEMPORADA}: elegir los {NUMERO_DE_JUGADORES} jugadores con más minutos y las estrellas que jugaron menos")
    totales = cliente.filas(cliente.estadisticas_liga(TEMPORADA, "Totals"))
    medias_por_id = {fila["PLAYER_ID"]: fila for fila in cliente.filas(cliente.estadisticas_liga(TEMPORADA, "PerGame"))}
    con_mas_minutos, estrellas = elegir_jugadores(totales, medias_por_id)
    elegidos = con_mas_minutos + estrellas

    dorsales = dorsales_de_la_temporada()
    jugadores = []
    for numero, fila_totales in enumerate(elegidos, start=1):
        print(f"[{numero}/{len(elegidos)}] {fila_totales['PLAYER_NAME']}")
        jugador = construir_jugador(fila_totales, medias_por_id[fila_totales["PLAYER_ID"]], dorsales)
        if fila_totales in estrellas:
            jugador["ficha"]["anadido"] = True
        jugadores.append(jugador)

    errores = validar_conjunto(jugadores, minimo=len(elegidos))
    if errores:
        print(f"\n{len(errores)} errores de validación; no se guarda nada:")
        for error in errores:
            print(" -", error)
        return 1

    guardar(jugadores, CARPETA_DATOS, fecha_de_descarga())
    paises_sin_traducir = sorted({j["ficha"]["pais"] for j in jugadores if j["ficha"]["pais"] not in PAISES.values()})
    if paises_sin_traducir:
        print("Aviso: países sin traducir:", ", ".join(paises_sin_traducir))
    print(f"\nListo: {len(jugadores)} jugadores en {CARPETA_DATOS}")
    return 0


def elegir_jugadores(totales, medias_por_id, cuantos=NUMERO_DE_JUGADORES):
    """Devuelve dos listas: los que más minutos jugaron y las estrellas que se quedaron fuera."""
    por_minutos = sorted(totales, key=lambda fila: fila["MIN"], reverse=True)
    estrellas = [fila for fila in por_minutos[cuantos:] if es_estrella(medias_por_id[fila["PLAYER_ID"]])]
    return por_minutos[:cuantos], estrellas


def es_estrella(medias):
    return medias["GP"] >= MINIMO_PARTIDOS and medias["PTS"] >= MINIMO_PUNTOS


def dorsales_de_la_temporada():
    """(jugador, equipo) -> dorsal. La ficha de la API trae el del equipo actual, que puede ser otro."""
    dorsales = {}
    for equipo in teams.get_teams():
        for fila in cliente.filas(cliente.plantilla_equipo(equipo["id"], TEMPORADA), "CommonTeamRoster"):
            dorsales[(fila["PLAYER_ID"], equipo["abbreviation"])] = fila["NUM"]
    return dorsales


def construir_jugador(fila_totales, fila_medias, dorsales):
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
            "dorsal": dorsales.get((jugador_id, equipo)) or info["JERSEY"] or "",
            "posicion": traducir_posicion(info["POSITION"]),
            "altura": altura_a_metros(info["HEIGHT"]),
            "edad": int(fila_totales["AGE"]),
            "pais": PAISES.get(info["COUNTRY"], info["COUNTRY"]),
        },
        "medias": leer_medias(fila_medias),
        "partidos": partidos_ordenados,
        "tiros": [leer_tiro(t) for t in tiros],
    }


def fecha_de_descarga():
    """Fecha de la respuesta más reciente de la caché: es cuándo se pidieron los datos de verdad."""
    archivos = list(cliente.CARPETA_CACHE.glob("*.json"))
    if not archivos:
        return date.today().isoformat()
    mas_reciente = max(archivo.stat().st_mtime for archivo in archivos)
    return date.fromtimestamp(mas_reciente).isoformat()


def guardar(jugadores, carpeta, actualizado):
    """Escribe todo en una carpeta nueva y solo al final la cambia por la anterior:
    si el proceso se corta a mitad, los datos que ya había quedan intactos."""
    nueva = carpeta.with_name(carpeta.name + ".nuevo")
    if nueva.exists():
        shutil.rmtree(nueva)
    (nueva / "jugadores").mkdir(parents=True)

    for jugador in jugadores:
        escribir_json(nueva / "jugadores" / f"{jugador['ficha']['slug']}.json", jugador)
    indice = {
        "temporada": TEMPORADA,
        "actualizado": actualizado,
        "jugadores": [dict(j["ficha"], medias=j["medias"]) for j in jugadores],
    }
    escribir_json(nueva / "indice.json", indice)

    if carpeta.exists():
        shutil.rmtree(carpeta)
    nueva.rename(carpeta)


def escribir_json(destino, contenido):
    texto = json.dumps(contenido, ensure_ascii=False, separators=(",", ":"))
    destino.write_text(texto, encoding="utf-8")


if __name__ == "__main__":
    sys.exit(main())
