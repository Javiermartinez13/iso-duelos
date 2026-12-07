from nba.limpieza import (
    altura_a_metros,
    categoria_de_tiro,
    crear_slug,
    leer_medias,
    leer_partido,
    leer_tiro,
    traducir_posicion,
    zona_de_tiro,
)


class TestAlturaAMetros:
    def test_convierte_pies_y_pulgadas(self):
        assert altura_a_metros("6-11") == 2.11

    def test_redondea_a_dos_decimales(self):
        assert altura_a_metros("6-6") == 1.98

    def test_altura_vacia_devuelve_none(self):
        assert altura_a_metros("") is None

    def test_formato_raro_devuelve_none(self):
        assert altura_a_metros("seis pies") is None


class TestCrearSlug:
    def test_quita_tildes_y_signos(self):
        assert crear_slug("Nikola Jokić") == "nikola-jokic"

    def test_respeta_guiones_del_nombre(self):
        assert crear_slug("Shai Gilgeous-Alexander") == "shai-gilgeous-alexander"

    def test_quita_puntos_y_sufijos(self):
        assert crear_slug("Jabari Smith Jr.") == "jabari-smith-jr"

    def test_apostrofes(self):
        assert crear_slug("De'Aaron Fox") == "deaaron-fox"


class TestZonaDeTiro:
    def test_zonas_conocidas(self):
        assert zona_de_tiro("Restricted Area") == "aro"
        assert zona_de_tiro("In The Paint (Non-RA)") == "pintura"
        assert zona_de_tiro("Mid-Range") == "media"
        assert zona_de_tiro("Left Corner 3") == "esquina"
        assert zona_de_tiro("Right Corner 3") == "esquina"
        assert zona_de_tiro("Above the Break 3") == "frontal"
        assert zona_de_tiro("Backcourt") == "lejano"

    def test_zona_desconocida(self):
        assert zona_de_tiro("Algo nuevo") == "otra"


class TestCategoriaDeTiro:
    def test_mate(self):
        assert categoria_de_tiro("Cutting Dunk Shot") == "mate"

    def test_bandeja(self):
        assert categoria_de_tiro("Driving Finger Roll Layup Shot") == "bandeja"

    def test_flotadora_antes_que_suspension(self):
        assert categoria_de_tiro("Driving Floating Jump Shot") == "flotadora"

    def test_gancho(self):
        assert categoria_de_tiro("Turnaround Hook Shot") == "gancho"

    def test_palmeo(self):
        assert categoria_de_tiro("Tip Layup Shot") == "palmeo"

    def test_suspension(self):
        assert categoria_de_tiro("Pullup Jump shot") == "suspension"
        assert categoria_de_tiro("Step Back Jump shot") == "suspension"

    def test_desconocida(self):
        assert categoria_de_tiro("No Shot") == "otro"


class TestLeerPartido:
    def test_partido_en_casa(self):
        fila = {"GAME_DATE": "Apr 10, 2026", "MATCHUP": "HOU vs. MIN", "WL": "L", "MIN": 42, "PTS": 41, "REB": 9, "AST": 7}
        assert leer_partido(fila) == {
            "fecha": "2026-04-10",
            "rival": "MIN",
            "local": True,
            "victoria": False,
            "min": 42,
            "pts": 41,
            "reb": 9,
            "ast": 7,
        }

    def test_partido_fuera(self):
        fila = {"GAME_DATE": "Oct 22, 2025", "MATCHUP": "HOU @ PHX", "WL": "W", "MIN": 36, "PTS": 22, "REB": 11, "AST": 8}
        partido = leer_partido(fila)
        assert partido["fecha"] == "2025-10-22"
        assert partido["rival"] == "PHX"
        assert partido["local"] is False
        assert partido["victoria"] is True


class TestTraducirPosicion:
    def test_simples(self):
        assert traducir_posicion("Guard") == "Exterior"
        assert traducir_posicion("Forward") == "Alero"
        assert traducir_posicion("Center") == "Pívot"

    def test_compuestas(self):
        assert traducir_posicion("Forward-Center") == "Alero-pívot"
        assert traducir_posicion("Guard-Forward") == "Exterior-alero"

    def test_vacia(self):
        assert traducir_posicion("") == ""


class TestLeerMedias:
    FILA = {"GP": 64, "MIN": 35.83, "PTS": 33.54, "REB": 7.7, "OREB": 0.8, "DREB": 6.9, "AST": 8.3,
            "STL": 1.6, "BLK": 0.5, "TOV": 4.0, "PF": 2.1, "FGM": 10.9, "FGA": 22.8, "FG_PCT": 0.476,
            "FG3M": 4.0, "FG3A": 10.8, "FG3_PCT": 0.366, "FTM": 7.9, "FTA": 10.1, "FT_PCT": 0.78, "PLUS_MINUS": 2.9}

    def test_redondea_y_pasa_porcentajes_a_cien(self):
        medias = leer_medias(self.FILA)
        assert medias["pj"] == 64
        assert medias["min"] == 35.8
        assert medias["pts"] == 33.5
        assert medias["tc_pct"] == 47.6
        assert medias["t3_pct"] == 36.6
        assert medias["tl_pct"] == 78.0
        assert medias["rob"] == 1.6
        assert medias["per"] == 4.0

    def test_porcentaje_sin_intentos_es_cero(self):
        fila = dict(self.FILA, FG3A=0, FG3M=0, FG3_PCT=None)
        assert leer_medias(fila)["t3_pct"] == 0.0


class TestLeerTiro:
    def test_formato_compacto(self):
        fila = {"LOC_X": -12, "LOC_Y": 35, "SHOT_MADE_FLAG": 1, "SHOT_ZONE_BASIC": "Restricted Area", "ACTION_TYPE": "Driving Layup Shot"}
        assert leer_tiro(fila) == [-12, 35, 1, "aro", "bandeja"]
