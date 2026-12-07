"""Comprobaciones de los datos antes de guardarlos: nada vacío ni absurdo."""

# Límites generosos: sirven para cazar errores de datos, no para juzgar jugadores.
LIMITES_MEDIAS = {
    "pj": (1, 82),
    "min": (0, 48),
    "pts": (0, 60),
    "reb": (0, 25),
    "ast": (0, 20),
    "rob": (0, 6),
    "tap": (0, 6),
    "per": (0, 10),
    "tc_pct": (0, 100),
    "t3_pct": (0, 100),
    "tl_pct": (0, 100),
}
LIMITES_ALTURA = (1.6, 2.4)
# Coordenadas en décimas de pie con el aro en (0, 0): la pista mide 50 x 94 pies
# y el aro está a 5,25 pies de la línea de fondo.
LIMITES_X = (-250, 250)
LIMITES_Y = (-53, 888)
# Los tiros descargados deben coincidir con los intentos de campo (media x partidos).
TOLERANCIA_TIROS = 0.03


def validar_jugador(jugador):
    """Devuelve una lista de errores en texto; vacía si todo está bien."""
    nombre = jugador["ficha"].get("nombre", "?")
    errores = []
    errores += _validar_ficha(jugador["ficha"])
    errores += _validar_medias(jugador["medias"])
    errores += _validar_partidos(jugador)
    errores += _validar_tiros(jugador)
    return [f"{nombre}: {error}" for error in errores]


def validar_conjunto(jugadores, minimo):
    errores = []
    if len(jugadores) < minimo:
        errores.append(f"solo hay {len(jugadores)} jugadores (mínimo {minimo})")
    vistos = set()
    for jugador in jugadores:
        slug = jugador["ficha"]["slug"]
        if slug in vistos:
            errores.append(f"slug repetido: {slug}")
        vistos.add(slug)
        errores += validar_jugador(jugador)
    return errores


def _validar_ficha(ficha):
    errores = []
    for campo in ("id", "slug", "nombre", "equipo"):
        if not ficha.get(campo):
            errores.append(f"falta {campo} en la ficha")
    altura = ficha.get("altura")
    if altura is None:
        errores.append("falta la altura")
    elif not LIMITES_ALTURA[0] <= altura <= LIMITES_ALTURA[1]:
        errores.append(f"altura imposible: {altura} m")
    return errores


def _validar_medias(medias):
    errores = []
    for campo, (minimo, maximo) in LIMITES_MEDIAS.items():
        valor = medias.get(campo)
        if valor is None:
            errores.append(f"falta la media {campo}")
        elif not minimo <= valor <= maximo:
            errores.append(f"media {campo} fuera de rango: {valor}")
    return errores


def _validar_partidos(jugador):
    partidos = jugador["partidos"]
    if not partidos:
        return ["no tiene partidos"]
    if len(partidos) != jugador["medias"]["pj"]:
        return [f"tiene {len(partidos)} partidos pero las medias dicen {jugador['medias']['pj']}"]
    return []


def _validar_tiros(jugador):
    tiros = jugador["tiros"]
    if not tiros:
        return ["no tiene tiros"]
    errores = []
    fuera = [t for t in tiros if not _dentro_de_la_pista(t[0], t[1])]
    if fuera:
        errores.append(f"{len(fuera)} tiros fuera de la pista")
    esperados = jugador["medias"]["tc_int"] * jugador["medias"]["pj"]
    if abs(len(tiros) - esperados) > max(2, esperados * TOLERANCIA_TIROS):
        errores.append(f"tiene {len(tiros)} tiros pero se esperaban unos {round(esperados)}")
    return errores


def _dentro_de_la_pista(x, y):
    return LIMITES_X[0] <= x <= LIMITES_X[1] and LIMITES_Y[0] <= y <= LIMITES_Y[1]
