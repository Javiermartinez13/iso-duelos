"""Funciones puras que convierten los datos de stats.nba.com al formato de la web."""
import re
import unicodedata
from datetime import datetime

PULGADA_EN_METROS = 0.0254

ZONAS = {
    "Restricted Area": "aro",
    "In The Paint (Non-RA)": "pintura",
    "Mid-Range": "media",
    "Left Corner 3": "esquina",
    "Right Corner 3": "esquina",
    "Above the Break 3": "frontal",
    "Backcourt": "lejano",
}

# El orden importa: "Driving Floating Jump Shot" es una flotadora, no una suspensión,
# y "Tip Layup Shot" es un palmeo, no una bandeja.
CATEGORIAS = [
    ("dunk", "mate"),
    ("tip", "palmeo"),
    ("float", "flotadora"),
    ("hook", "gancho"),
    ("layup", "bandeja"),
    ("finger roll", "bandeja"),
    ("jump", "suspension"),
    ("fadeaway", "suspension"),
]


def altura_a_metros(altura):
    """'6-11' (pies-pulgadas) -> 2.11. Devuelve None si no se puede leer."""
    coincidencia = re.fullmatch(r"(\d+)-(\d+)", altura or "")
    if coincidencia is None:
        return None
    pies = int(coincidencia.group(1))
    pulgadas = int(coincidencia.group(2))
    return round((pies * 12 + pulgadas) * PULGADA_EN_METROS, 2)


def crear_slug(nombre):
    """'Nikola Jokić' -> 'nikola-jokic'. Se usa como URL del jugador."""
    sin_tildes = unicodedata.normalize("NFKD", nombre).encode("ascii", "ignore").decode("ascii")
    sin_signos = re.sub(r"['.]", "", sin_tildes.lower())
    return re.sub(r"[^a-z0-9]+", "-", sin_signos).strip("-")


def zona_de_tiro(zona_nba):
    return ZONAS.get(zona_nba, "otra")


def categoria_de_tiro(tipo_de_accion):
    texto = tipo_de_accion.lower()
    for palabra, categoria in CATEGORIAS:
        if palabra in texto:
            return categoria
    return "otro"


def leer_partido(fila):
    """Convierte una fila de PlayerGameLog en el formato compacto de la web."""
    # MATCHUP es "HOU vs. MIN" en casa y "HOU @ PHX" fuera.
    local = " vs. " in fila["MATCHUP"]
    if local:
        rival = fila["MATCHUP"].split(" vs. ")[1]
    else:
        rival = fila["MATCHUP"].split(" @ ")[1]
    fecha = datetime.strptime(fila["GAME_DATE"], "%b %d, %Y").date().isoformat()
    return {
        "fecha": fecha,
        "rival": rival,
        "local": local,
        "victoria": fila["WL"] == "W",
        "min": int(fila["MIN"]),
        "pts": int(fila["PTS"]),
        "reb": int(fila["REB"]),
        "ast": int(fila["AST"]),
    }


POSICIONES = {"Guard": "exterior", "Forward": "alero", "Center": "pívot"}


def traducir_posicion(posicion_nba: str | None) -> str:
    """'Forward-Center' -> 'Alero-pívot'."""
    if not posicion_nba:
        return ""
    partes = [POSICIONES.get(parte, parte.lower()) for parte in posicion_nba.split("-")]
    texto = "-".join(partes)
    return texto[0].upper() + texto[1:]


def leer_medias(fila):
    """Convierte una fila de LeagueDashPlayerStats (por partido) al formato de la web."""
    return {
        "pj": int(fila["GP"]),
        "min": _decimal(fila["MIN"]),
        "pts": _decimal(fila["PTS"]),
        "reb": _decimal(fila["REB"]),
        "reb_of": _decimal(fila["OREB"]),
        "reb_def": _decimal(fila["DREB"]),
        "ast": _decimal(fila["AST"]),
        "rob": _decimal(fila["STL"]),
        "tap": _decimal(fila["BLK"]),
        "per": _decimal(fila["TOV"]),
        "faltas": _decimal(fila["PF"]),
        "tc_ani": _decimal(fila["FGM"]),
        "tc_int": _decimal(fila["FGA"]),
        "tc_pct": _porcentaje(fila["FG_PCT"]),
        "t3_ani": _decimal(fila["FG3M"]),
        "t3_int": _decimal(fila["FG3A"]),
        "t3_pct": _porcentaje(fila["FG3_PCT"]),
        "tl_ani": _decimal(fila["FTM"]),
        "tl_int": _decimal(fila["FTA"]),
        "tl_pct": _porcentaje(fila["FT_PCT"]),
        "mas_menos": _decimal(fila["PLUS_MINUS"]),
    }


def leer_tiro(fila):
    """Tiro compacto: [x, y, anotado, zona, categoría]. x e y en décimas de pie, aro en (0, 0)."""
    return [
        int(fila["LOC_X"]),
        int(fila["LOC_Y"]),
        int(fila["SHOT_MADE_FLAG"]),
        zona_de_tiro(fila["SHOT_ZONE_BASIC"]),
        categoria_de_tiro(fila["ACTION_TYPE"]),
    ]


def _decimal(valor):
    return round(float(valor), 1)


def _porcentaje(valor):
    # La API devuelve None (o 0) cuando no hay intentos.
    if valor is None:
        return 0.0
    return round(float(valor) * 100, 1)
