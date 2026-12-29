"""Depuis v2. Joint les décisions de lecture de 13D.1 aux projections 13D.0."""
from collections import Counter
import csv
from io import StringIO
from pathlib import Path
import sys

DOCS = Path("../docs")
OUT = DOCS / "lot-13d1"
EDUSCOL = "https://eduscol.education.gouv.fr/sites/default/files/document/"
REFS = {
    "Mathématiques": {
        "4e": "16-maths-4e-attendus-eduscol1114746pdf-74682.pdf",
        "3e": "18-maths-3e-attendus-eduscol1114748pdf-74688.pdf",
        "repères": "26-maths-c4-reperes-eduscol1114756pdf-74694.pdf",
    },
    "Français": {
        "4e": "15-francais-4e-attendus-eduscolpdf-74679.pdf",
        "3e": "17-francais-3e-attendus-eduscolpdf-74685.pdf",
        "repères": "25-francais-c4-reperes-eduscol1114755pdf-74691.pdf",
    },
}
WINDOWS = {
    "Mathématiques": {
        "Nombres, calcul et problèmes": ("2–4", "2–6"),
        "Données et probabilités": ("4–5", "6–8"),
        "Proportionnalité et fonctions": ("5–6", "8"),
        "Grandeurs et mesures": ("7–8", "9"),
        "Espace et géométrie": ("8–10", "10–12"),
        "Pensée informatique": ("10–11", "13"),
        "Compétences transversales": ("2–11", "2–13"),
    },
    "Français": {
        "Oral": ("2–3", "2–3"),
        "Lecture": ("3–4", "4–6"),
        "Écriture": ("4–5", "7–9"),
        "Étude de la langue": ("6–9", "9–13"),
        "Compétences transversales": ("2–9", "2–13"),
    },
}


def read(path, separator=";"):
    with path.open(encoding="utf-8-sig", newline="") as stream:
        return list(csv.DictReader(stream, delimiter=separator))


def valid_pages(pages, max_page):
    start, *end = [int(n) for n in pages.split("–")]
    assert start <= max_page
    stop = min(end[0], max_page) if end else start
    return (start, str(start) if start == stop else f"{start}–{stop}")


def main():
    projections = [r for r in read(DOCS / "lot-13d0/Objectifs-cycle4.csv") if "projection" in r["Portée 13A"]]
    known = {(r["Classe"], r["ID source"]): r for r in projections}
    assert len(known) == len(projections) == 606
    decisions = {}
    for group in read(OUT / "Rattachements-annuels.tsv", "\t"):
        grades = group["Classe"].split()
        for grade in grades:
            for suffix in group["ID source (suffixes O-)"].split():
                key = (grade, "O-" + suffix)
                assert key in known, key
                # Une notice d’une classe affine un rapprochement commun.
                if key in decisions:
                    assert len(decisions[key]["Classe"].split()) == 2 and len(grades) == 1, key
                decisions[key] = group
    stream = StringIO(newline="")
    writer = csv.writer(stream, delimiter=";", quoting=csv.QUOTE_ALL, lineterminator="\n")
    writer.writerow(["ID ligne", "ID source", "Classe projetée", "Matière", "Domaine", "Objectif 13A",
                     "Programme applicable", "Lien BO 2020", "Positionnement 2026–2027", "Justification et borne",
                     "Attendus consultés", "Pages des attendus", "Repères consultés", "Pages des repères",
                     "Entrée du BO 2026 pour la classe", "Lot de production"])
    counts = Counter()
    for (grade, code), row in known.items():
        subject, domain = row["Matière"], row["Domaine"]
        ref = REFS[subject]
        decision = decisions.get((grade, code))
        max_page = (12 if grade == "4e" else 11) if subject == "Mathématiques" else (9 if grade == "4e" else 8)
        if decision:
            status = decision["Statut"]
            reason = decision["Justification et borne"]
            expected = decision["Attendus (pages PDF)"]
            landmarks = decision["Repères (pages PDF)"]
        else:
            status = "Cycle seul"
            reason = ("Compétence transversale à observer dans les domaines qui la mobilisent. Pas de placement autonome établi."
                      if domain == "Compétences transversales" else
                      "Attendu général du BO 2020. Les passages annuels consultés n’établissent pas de placement autonome pour cette formulation entière.")
            expected, landmarks = WINDOWS[subject][domain]
        expected_page, expected_range = valid_pages(expected, max_page)
        landmarks_page, landmarks_range = valid_pages(landmarks, 13)
        counts[grade, status] += 1
        writer.writerow([row["ID ligne"], code, grade, subject, domain, row["Objectif ou connaissance"], "BO 2020",
                         row["Lien page"], status, reason, EDUSCOL + ref[grade] + f"#page={expected_page}", expected_range,
                         EDUSCOL + ref["repères"] + f"#page={landmarks_page}", landmarks_range,
                         2027 if grade == "4e" else 2028, row["Lot proposé"]])
    assert sum(counts.values()) == 606
    content = "\ufeff" + stream.getvalue()
    path = OUT / "Positionnement-606.csv"
    if "--check" in sys.argv:
        assert path.read_text(encoding="utf-8") == content
    else:
        path.write_text(content, encoding="utf-8")
    print(dict(sorted(counts.items())))


if __name__ == "__main__":
    main()
