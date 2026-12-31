# -*- coding: utf-8 -*-
"""Pruebas del generador del caso Citi Bike del EFT: meses, periodo de los datos, determinismo y archivos con defectos.
Uso (desde esta carpeta, con numpy y pandas instalados):  python -m unittest test_generador -v
Usa el preajuste «mini» (días 1 a 3 de cada mes), que genera en pocos segundos.
"""
import gzip
import hashlib
import json
import subprocess
import sys
import tempfile
import unittest
from datetime import date
from pathlib import Path

import pandas as pd

AQUI = Path(__file__).resolve().parent
sys.path.insert(0, str(AQUI))
import generar_datos_citibike as gen  # noqa: E402


def generar(salida, periodo=None, evaluacion=None):
    cmd = [sys.executable, str(AQUI / "generar_datos_citibike.py"), "--preset", "mini", "--salida", str(salida)]
    if periodo is not None:
        cmd += ["--periodo", str(periodo)]
    if evaluacion is not None:
        cmd += ["--evaluacion", evaluacion]
    subprocess.run(cmd, check=True, capture_output=True, text=True)


def huella(carpeta, relativo):
    return hashlib.sha256((Path(carpeta) / relativo).read_bytes()).hexdigest()


def controles(carpeta):
    return json.loads((Path(carpeta) / "controles.json").read_text(encoding="utf-8"))


class PruebasEft(unittest.TestCase):
    """El EFT usa otros meses (septiembre a diciembre) y mueve los defectos de formato a otros archivos."""

    @classmethod
    def setUpClass(cls):
        cls.tmp = tempfile.TemporaryDirectory()
        base = Path(cls.tmp.name)
        cls.e2025, cls.e2026, cls.e2026b = base / "e2025", base / "e2026", base / "e2026b"
        generar(cls.e2025, 2025, "eft")
        generar(cls.e2026, 2026, "eft")
        generar(cls.e2026b, 2026, "eft")

    @classmethod
    def tearDownClass(cls):
        cls.tmp.cleanup()

    def test_meses_del_lote(self):
        c = controles(self.e2026)
        self.assertEqual(c["meses"], ["2026-09", "2026-10", "2026-11", "2026-12"])
        self.assertEqual(c["evaluacion"], "eft")

    def test_mismo_periodo_mismos_datos_y_sin_respuestas_en_la_instancia(self):
        for rel in ("staging/viajes_2026-09.csv", "staging/viajes_2026-12.csv", "maestros/estaciones.csv", "controles.json"):
            self.assertEqual(huella(self.e2026, rel), huella(self.e2026b, rel), rel)
        self.assertEqual(set(controles(self.e2026)), {"periodo", "meses", "version_controles", "evaluacion"})
        self.assertEqual(sorted(x.name for x in (self.e2026 / "docente").iterdir()), ["metadatos_generacion.json"])

    def test_dia_de_origen_dentro_de_los_meses_del_eft(self):
        meses = gen.EVALUACIONES["eft"]["meses"]
        for t in (date(2026, 9, 1), date(2026, 10, 31), date(2026, 12, 31), date(2027, 11, 30)):
            s = gen.dia_origen(t, meses)
            self.assertEqual((s.year, s.weekday()), (2025, t.weekday()), t)
            self.assertTrue(date(2025, 9, 1) <= s <= date(2025, 12, 31), (t, s))

    def test_periodo_2025_conserva_los_viajes_reales_de_septiembre(self):
        real = pd.read_csv(gzip.open(AQUI / "base" / "viajes_2025-09.csv.gz", "rt", encoding="utf-8"), dtype=str, keep_default_na=False)
        real = real[real["started_at"].str.slice(8, 10).isin(["01", "02", "03"])]
        gen09 = pd.read_csv(self.e2025 / "staging" / "viajes_2025-09.csv", dtype=str, keep_default_na=False)
        self.assertTrue(set(real["ride_id"]) <= set(gen09["ride_id"]))
        self.assertGreater(len(real), 0)

if __name__ == "__main__":
    unittest.main()
