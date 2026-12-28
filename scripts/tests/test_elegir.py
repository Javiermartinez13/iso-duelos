from descargar import elegir_jugadores


def liga(*jugadores):
    """Cada jugador es (id, minutos, partidos, puntos por partido)."""
    totales = [{"PLAYER_ID": numero, "MIN": minutos} for numero, minutos, _, _ in jugadores]
    medias = {numero: {"GP": partidos, "PTS": puntos} for numero, _, partidos, puntos in jugadores}
    return totales, medias


def ids(filas):
    return [fila["PLAYER_ID"] for fila in filas]


def test_separa_los_de_mas_minutos_de_las_estrellas():
    totales, medias = liga((1, 900, 36, 27.6), (2, 2500, 80, 8.0), (3, 2000, 70, 25.0))
    con_mas_minutos, estrellas = elegir_jugadores(totales, medias, cuantos=2)
    assert ids(con_mas_minutos) == [2, 3]
    assert ids(estrellas) == [1]


def test_los_minimos_cuentan_y_hacen_falta_los_dos():
    totales, medias = liga((1, 3000, 82, 10.0), (2, 900, 30, 20.0), (3, 800, 29, 30.0), (4, 700, 60, 19.9))
    _, estrellas = elegir_jugadores(totales, medias, cuantos=1)
    assert ids(estrellas) == [2]
