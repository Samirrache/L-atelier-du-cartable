"""Recomptage indépendant par les originaux, les pièces livrées et les PDF Chromium.
Depuis v2 après le test navigateur cycle3. openpyxl et PyMuPDF sont des outils
de contrôle locaux et ne font pas partie de l’application.
"""
from collections import Counter
import csv
from pathlib import Path
import fitz
import openpyxl

docs = Path("../docs")
out = docs / "lot-13c6"


def rows(path):
    with path.open(encoding="utf-8-sig", newline="") as stream:
        return list(csv.DictReader(stream, delimiter=";"))


source = docs / "lot-13a/Matrice-13A-actualisee"
original = rows(source.with_suffix(".csv"))
sheet = openpyxl.load_workbook(source.with_suffix(".xlsx")).active
assert sheet.max_column == 42 and sheet.max_row == len(original) + 3 == 1970
assert list(original[0]) == [c.value for c in sheet[3]]
for row, line in zip(sheet.iter_rows(min_row=4), original, strict=True):
    for cell, value in zip(row, line.values(), strict=True):
        actual = cell.hyperlink.target if cell.hyperlink else cell.value
        assert str(actual if actual is not None else "") == value, cell.coordinate

final = rows(out / "Couverture-cycle3.csv")
summary = rows(out / "Bilan-cycle3.csv")
stock = rows(out / "Inventaire-cycle3.csv")
assert len(final) == 666 and len(summary) == 36
assert Counter(r["ID ligne"] for r in final) == Counter(r["ID ligne"] for r in original if r["Cycle"] == "3")
assert len(set(r["ID source"] for r in final)) == 660
assert len(set((r["Classe"], r["Clé"]) for r in stock)) == len(stock)
available = {(r["Classe"], r["Clé"]) for r in stock if r["Disponibilité"] == "disponible"}
adult = {(r["Classe"], r["Intitulé"]) for r in stock if r["Disponibilité"] == "Atelier accompagné"}
assert (len(available), len(adult)) == (141, 56)
assert sum(int(r[k] or 0) for r in stock for k in ("Facile", "Intermédiaire", "Difficile")) == 26471
for r in final:
    grade = r["Classe"]
    assert bool(r["Clés en séance"]) == (r["Couverture effective"] != "Accompagné")
    if r["Clés en séance"]:
        assert all((grade, k) in available for k in r["Clés en séance"].split(" / "))
    else:
        assert r["Ateliers du menu Leçons"] and r["Observation ou limite"]
    if r["Ateliers du menu Leçons"]:
        assert all((grade, t) in adult for t in r["Ateliers du menu Leçons"].split(" / "))
for group in summary:
    local = [r for r in final if all(r[k] == group[k] for k in ("Classe", "Domaine", "Matière"))]
    assert len(local) == int(group["Total"])
    counts = Counter(r["Couverture effective"] for r in local)
    for state in ("Direct", "Partiel", "Accompagné"):
        assert counts[state] == int(group[state if state != "Accompagné" else "Accompagné seul"])
print("13A · 1 967 × 42 cellules identiques, liens compris. 666 lignes, 660 sources, 36 groupes.")
print(Counter(r["Couverture effective"] for r in final))

private = {
    "CM1-lecture-dictee": "Avant la nuit, les petites lumières",
    "CM2-lecture-dictee": "Les élèves ont observé plusieurs",
    "6e-lecture-dictee": "Naomi a tendu la perche",
    "CM1-lecture-ecoute": "À quel moment les bénévoles",
    "CM2-lecture-ecoute": "Reportage fictif",
    "6e-lecture-ecoute": "Chronique fictive",
    "6e-inventer-fractions": "48 − 12 = 36",
}
generated = list(Path("test-results").glob("cycle3-*/*.pdf"))
assert {p.stem for p in generated} == set(private), "Relancer le test des sept fiches"
examples = sorted(docs.glob("lot-13c[1-5]/*-A4.pdf"))
pages = 0
for path in examples + generated:
    with fitz.open(path) as pdf:
        if path in generated:
            assert len(pdf) == 2
            key = private[path.stem]
            assert key not in pdf[0].get_text() and key in pdf[1].get_text(), path
            assert "sans note automatique" in pdf[1].get_text()
            assert min(w[1] for w in pdf[1].get_text("words")) >= 32
        else:
            for grade in ("CM1", "CM2", "6e"):
                labels = [p.get_text().split(" / ")[0] for p in pdf if p.get_text().startswith(
                    ("Fiche / " + grade + " /", "Corrigé / " + grade + " /"))]
                assert set(labels) == {"Fiche", "Corrigé"} and labels == sorted(labels, reverse=True)
        for page in pdf:
            w, h = page.rect.width, page.rect.height
            assert abs(w - 595) < 1 and abs(h - 842) < 1
            words = page.get_text("words")
            assert words and all(x >= 16 and y >= 16 and right <= w - 16 and bottom <= h - 16
                                 for x, y, right, bottom, *_ in words), path
            pages += 1
assert pages == 56
print("A4 · 42 pages archivées, 14 pages Chromium, 7 supports réservés sur la seconde page.")
