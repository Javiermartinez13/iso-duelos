import copy

import pytest

from nba.validacion import validar_conjunto, validar_jugador


def jugador_valido():
    partidos = [{"fecha": "2026-01-01", "rival": "DEN", "local": True, "victoria": True, "min": 34, "pts": 30, "reb": 5, "ast": 6}] * 2
    tiros = [[0, 10, 1, "aro", "bandeja"]] * 20 + [[220, 0, 0, "esquina", "suspension"]] * 20
    return {
        "ficha": {"id": 1, "slug": "jugador-prueba", "nombre": "Jugador Prueba", "equipo": "OKC", "altura": 1.98, "edad": 27},
        "medias": {"pj": 2, "min": 34.0, "pts": 30.0, "reb": 5.0, "ast": 6.0, "rob": 1.0, "tap": 0.5, "per": 2.0,
                   "tc_int": 20.0, "tc_pct": 50.0, "t3_pct": 0.0, "tl_pct": 85.0},
        "partidos": partidos,
        "tiros": tiros,
    }


def test_jugador_correcto_no_tiene_errores():
    assert validar_jugador(jugador_valido()) == []


@pytest.mark.parametrize("campo, valor", [
    ("pts", 75.0),
    ("pts", -1.0),
    ("min", 50.0),
    ("tc_pct", 120.0),
    ("tl_pct", -5.0),
])
def test_medias_absurdas(campo, valor):
    jugador = jugador_valido()
    jugador["medias"][campo] = valor
    errores = validar_jugador(jugador)
    assert any(campo in error for error in errores)


def test_altura_imposible():
    jugador = jugador_valido()
    jugador["ficha"]["altura"] = 3.1
    assert any("altura" in error for error in validar_jugador(jugador))


def test_sin_altura():
    jugador = jugador_valido()
    jugador["ficha"]["altura"] = None
    assert any("altura" in error for error in validar_jugador(jugador))


def test_sin_partidos():
    jugador = jugador_valido()
    jugador["partidos"] = []
    assert any("partidos" in error for error in validar_jugador(jugador))


def test_partidos_no_cuadran_con_medias():
    jugador = jugador_valido()
    jugador["medias"]["pj"] = 10
    assert any("partidos" in error for error in validar_jugador(jugador))


def test_sin_tiros():
    jugador = jugador_valido()
    jugador["tiros"] = []
    assert any("tiros" in error for error in validar_jugador(jugador))


def test_tiro_fuera_de_la_pista():
    jugador = jugador_valido()
    jugador["tiros"] = jugador["tiros"] + [[400, 10, 0, "otra", "otro"]]
    assert any("fuera de la pista" in error for error in validar_jugador(jugador))


def test_numero_de_tiros_no_cuadra_con_intentos():
    jugador = jugador_valido()
    jugador["tiros"] = jugador["tiros"][:10]
    assert any("tiros" in error for error in validar_jugador(jugador))


def test_conjunto_detecta_slugs_repetidos():
    a = jugador_valido()
    b = copy.deepcopy(a)
    errores = validar_conjunto([a, b], minimo=2)
    assert any("slug repetido" in error for error in errores)


def test_conjunto_detecta_pocos_jugadores():
    errores = validar_conjunto([jugador_valido()], minimo=140)
    assert any("jugadores" in error for error in errores)
