import json

from descargar import guardar


def jugador(slug):
    return {"ficha": {"slug": slug, "nombre": slug}, "medias": {"pts": 1.0}, "partidos": [], "tiros": []}


def test_escribe_el_indice_y_un_fichero_por_jugador(tmp_path):
    destino = tmp_path / "datos"
    guardar([jugador("a"), jugador("b")], destino, "2026-04-12")
    indice = json.loads((destino / "indice.json").read_text(encoding="utf-8"))
    assert indice["actualizado"] == "2026-04-12"
    assert [j["slug"] for j in indice["jugadores"]] == ["a", "b"]
    assert sorted(p.name for p in (destino / "jugadores").iterdir()) == ["a.json", "b.json"]


def test_reemplaza_los_datos_anteriores_sin_dejar_restos(tmp_path):
    destino = tmp_path / "datos"
    guardar([jugador("viejo")], destino, "2026-01-01")
    guardar([jugador("nuevo")], destino, "2026-04-12")
    assert sorted(p.name for p in (destino / "jugadores").iterdir()) == ["nuevo.json"]
    assert not (tmp_path / "datos.nuevo").exists()
