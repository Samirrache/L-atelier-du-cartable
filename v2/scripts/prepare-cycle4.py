"""Depuis v2. Consolide 13A, les notes de lecture et les banques actuelles."""
from collections import Counter
import csv
from hashlib import sha256
import json
from pathlib import Path
import re
import subprocess
import sys
import unicodedata

DOCS = Path("../docs")
OUT = DOCS / "lot-13d0"
SOURCE = DOCS / "lot-13a/Matrice-13A-actualisee"
GRADES = ("5e", "4e", "3e")
SUBJECTS = {"maths": "Mathématiques", "francais": "Français", "culture": "Culture générale"}
ANNEXES = {
    "F4": ("https://www.education.gouv.fr/sites/default/files/document/Annexe%201%20%E2%80%93%20Programme%20de%20fran%C3%A7ais%20pour%20le%20cycle%204-480713.pdf", "Français", 2026),
    "M4": ("https://www.education.gouv.fr/sites/default/files/document/Annexe%202%20%E2%80%93%20Programme%20de%20math%C3%A9matiques%20pour%20le%20cycle%204-480716.pdf", "Mathématiques", 2026),
    "O": ("https://cache.media.education.gouv.fr/file/31/89/1/ensel714_annexe3_1312891.pdf", None, 2020),
}
BO = {
    2020: "https://www.education.gouv.fr/bo/20/Hebdo31/MENE2018714A.htm",
    2026: "https://www.education.gouv.fr/bo/2026/Hebdo10/MENE2602912A",
}
REPERES = {"Français": "https://eduscol.education.gouv.fr/5733/ressources-d-accompagnement-du-programme-de-francais-au-cycle-4",
           "Mathématiques": "https://eduscol.education.gouv.fr/5736/ressources-d-accompagnement-du-programme-de-mathematiques-au-cycle-4"}


def read(path, separator=";"):
    with path.open(encoding="utf-8-sig", newline="") as stream:
        return list(csv.DictReader(stream, delimiter=separator))


def write(name, columns, rows):
    from io import StringIO
    stream = StringIO(newline="")
    writer = csv.writer(stream, delimiter=";", quoting=csv.QUOTE_ALL, lineterminator="\n")
    writer.writerow(columns)
    for row in rows:
        assert len(row) == len(columns)
        writer.writerow([("'" + v if v.startswith(("=", "+", "-", "@")) else v) if isinstance(v, str) else v for v in row])
    content = "\ufeff" + stream.getvalue()
    if "--check" in sys.argv:
        assert (OUT / name).read_text(encoding="utf-8") == content, name
    else:
        (OUT / name).write_text(content, encoding="utf-8")


def normalize(message):
    return "".join(char for char in unicodedata.normalize("NFKC", message.casefold()) if char.isalnum())


def lot_for(row):
    domain = row["Domaine"]
    if domain == "Compétences transversales":
        return "13D.6"
    if domain in ("Étude de la langue", "Grammaire et orthographe", "Vocabulaire"):
        return "13D.4"
    if row["Matière"] == "Français":
        return "13D.5"
    if domain in ("Espace et géométrie", "Grandeurs et mesures"):
        return "13D.2"
    if domain in ("Données et probabilités", "Pensée informatique", "Proportionnalité et fonctions"):
        return "13D.3"
    assert domain == "Nombres, calcul et problèmes"
    return "13D.1"


def potential(row):
    purpose = row["Objectif ou connaissance"].casefold()
    domain = row["Domaine"]
    if any(word in purpose for word in ("lecture cursive", "œuvres complètes", "œuvres intégrales", "réciter",
                                        "à voix haute", "prestation orale", "auditoire", "gestuelle",
                                        "écriture longue", "mener collectivement", "faire un débat")) or domain == "Oral":
        return "Accompagnement humain", "Observer une pratique, une prestation ou la fréquentation d’œuvres dans la durée."
    if domain == "Écriture" and re.search(r"rédig|écrire|produire|brouillon|réécri|élabor|révis|argument", purpose):
        return "Accompagnement humain", "Faire produire ou relire un écrit réel avec des critères explicites."
    if domain in ("Compétences transversales", "Culture littéraire et artistique", "Lecture", "Écriture"):
        return "Partiellement", "Isoler une étape sur support borné. Observer la stratégie, le transfert ou l’interprétation."
    if re.search(r"démontr|construir|tracer|mesurer|justifi|démarch|transfert|manipul|expérience aléatoire|"
                 r"recueillir|produire|modéli|argument|problèmes|conjectur|modifier|mettre au point|expliquer|"
                 r"réemployer|raisonner|résoudre un problème|à l’oral|à l'oral|instrument|tableur|choix|réviser", purpose):
        return "Partiellement", "Outiller une étape, puis observer la réalisation, la méthode ou la justification."
    return "Directement", "Une tâche de calcul, lecture, repérage, identification ou transformation bornée est envisageable."


# Extensions vérifiées des clés RC1. Un appui ne suffit pas à valider l’objectif.
EXTRA = {
    "M4-12.20": "droite", "M4-18.50": "remise",
    "O-130.31": "scientifique", "O-130.46": "relatifs • somme",
    "O-131.48": "relatifs • somme", "O-134.39": "duree", "O-136.08": "pythagore",
}
DIRECT = {"M4-07.31", "M4-07.35", "M4-08.85", "M4-13.17"}
# Les thèmes historiques plus larges gardent leur portée de cycle dans le bilan.


def main():
    for ext, digest in (
        (".csv", "e800d443dcbc624041728048a63ad75b3ada59149fa3918c5cea5023cc8ecf04"),
        (".xlsx", "c932a8382bf865dbe325c69e24e20e76c85dab092d97872d3996cddd837e0f73"),
    ):
        assert sha256(SOURCE.with_suffix(ext).read_bytes()).hexdigest() == digest, ext

    rows = read(SOURCE.with_suffix(".csv"))
    cut = Counter(row["Cycle"] for row in rows)
    assert cut == {"2": 411, "3": 666, "4": 890}
    from openpyxl import load_workbook
    sheet = load_workbook(SOURCE.with_suffix(".xlsx")).active
    assert (sheet.max_row, sheet.max_column) == (1970, 42)
    assert [cell.value for cell in sheet[3]] == list(rows[0])
    for cells, row in zip(sheet.iter_rows(min_row=4), rows, strict=True):
        assert [str(cell.hyperlink.target if cell.hyperlink else cell.value or "") for cell in cells] == list(row.values())

    runtime = json.loads(subprocess.check_output(["node", "scripts/inspect-cycle4.mjs"], text=True))
    library = {(item["grade"], item["id"]): item for item in runtime["inventory"]}
    bank_notes = {r["Clé"]: r for r in read(OUT / "Perimetre-banques.tsv", "\t")}
    sources = {r["ID source"]: r["Contrôle du passage"] for r in read(OUT / "Rapprochements-BO.tsv", "\t")}
    assert len(sources) == 38

    matrix = []
    summary = {}
    seen = set()
    joined = Counter()
    coverage_links = Counter()
    source_checks = Counter()
    duplicate_sources = {"O-15.07": "O-19.57", "O-19.57": "O-15.07"}
    for row in rows:
        if row["Cycle"] != "4":
            continue
        grade, subject, domain = (row[k] for k in ("Classe", "Matière", "Domaine"))
        code, source, appendix = (row[k] for k in ("ID ligne", "ID source", "Annexe"))
        objective, pages = row["Objectif ou connaissance"], row["Page PDF"]
        url, annex_subject, year = ANNEXES[appendix]
        assert grade in GRADES and code == grade + "-" + source and code not in seen, code
        seen.add(code)
        assert row["Lien page"] == url + "#page=" + pages.split("–")[0], code
        assert ("MENE2602912A" if year == 2026 else "MENE2018714A") in row["Référence officielle"]
        assert row["Rentrée du texte"] == str(year)
        if grade == "5e":
            assert year == 2026 and subject == annex_subject
        else:
            assert year == 2020 and all(12 <= int(page) <= 32 if subject == "Français" else 128 <= int(page) <= 136
                                        for page in pages.split("–")), code
        duplicate_key = grade, subject, normalize(objective)
        joined[duplicate_key] += 1
        reach = row["Portée"]
        placement = (
            "Projection du cycle · placement annuel à établir" if "projection" in reach else
            "Choix pédagogique" if reach == "Choix du professeur" else
            "Attendu commun à chaque niveau" if reach == "Chaque niveau du cycle" else
            "Classe concernée par le passage"
        )
        if appendix == "F4" and source in sources and row["Nature"] == "Repère du programme":
            placement = "Indication de pratique ou de fréquence applicable en 5e"
        plan = lot_for(row)
        capacity, method = potential(row)
        rc1 = row["RC1 • clés actives"]
        keys = rc1 if rc1 != "—" else EXTRA.get(source, "")
        state = "Appui partiel" if keys else "Aucun appui documenté"
        if source in DIRECT:
            assert keys
            state = "Tâche ciblée"
            capacity, method = "Directement", "Entraîner le calcul ou le repérage borné indiqué."
        for key in keys.split(" • ") if keys else []:
            item = library[grade, key]
            assert item["counts"] and SUBJECTS[item["subject"]] == subject, code
            coverage_links[grade, key] += 1
        if keys:
            evidence = " / ".join(key + " — " + bank_notes[key]["Limite et réemploi"] for key in keys.split(" • "))
        else:
            evidence = "Aucun rattachement validé dans cet inventaire. " + method
        # Un comptage de texte normalisé a été réalisé lors de la consultation des annexes.
        # Les cas contextuels sont conservés comme preuves de reprise plutôt que l’extraction intégrale.
        match = "Rapprochement contextualisé" if source in sources else "Concordance textuelle normalisée"
        source_checks[match] += 1
        future = {"5e": "Applicable depuis 2026–2027", "4e": "BO 2026 futur en 2026–2027 · rentrée 2027",
                  "3e": "BO 2026 futur en 2026–2027 · rentrée 2028"}[grade]
        matrix.append([code, source, grade, subject, domain, row["Compétence ou rubrique"], row["Nature"],
                       reach, objective, year, BO[year], appendix, pages, row["Lien page"], match,
                       sources.get(source, ""), placement, REPERES[subject] if year == 2020 else "",
                       future, row["État annuel"], rc1, capacity, method, state, keys, evidence, plan, "À relire",
                       grade + "-" + duplicate_sources[source] if source in duplicate_sources else ""])
        counts = summary.setdefault((grade, subject, domain, plan), Counter())
        counts.update(["Total", capacity, state, match])
        if "projection" in reach:
            counts.update(["Projection"])

    assert len(seen) == 890 and len({row[1] for row in matrix}) == 586
    assert len([n for n in joined.values() if n > 1]) == 2
    assert all(n == 2 for n in joined.values() if n > 1)
    assert source_checks == {"Concordance textuelle normalisée": 829, "Rapprochement contextualisé": 61}
    inventory = []
    for (grade, key), item in library.items():
        note = bank_notes[key]
        active = item["status"] == "disponible"
        inventory.append([grade, SUBJECTS[item["subject"]], key, item["title"], item["status"],
                          item.get("document") or "", ", ".join(map(str, item.get("pages") or [])), item.get("position") or "",
                          "Oui" if item["lesson"] else "—", "Oui" if item["homework"] else "—",
                          "Autonome" if item["paper"] else "Par le devoir" if active else "—",
                          *(item["counts"] or ["", "", ""]), sum(item["counts"]), item["distinct"],
                          coverage_links[grade, key], note["Périmètre observé"], note["Limite et réemploi"]])
    columns = ["ID ligne", "ID source", "Classe", "Matière", "Domaine", "Rubrique", "Nature", "Portée 13A",
               "Objectif ou connaissance", "Rentrée du texte", "BO applicable", "Annexe", "Page PDF", "Lien page",
               "Contrôle de la source", "Note de rapprochement", "Qualification annuelle", "Repères complémentaires",
               "Transition BO 2026", "État RC1", "Clés RC1", "Potentiel d’outillage", "Modalité ou limite",
               "Appui effectif", "Clés actives vérifiées", "Justification et manque", "Lot proposé", "Visa", "Même libellé dans une autre rubrique"]
    write("Objectifs-cycle4.csv", columns, matrix)
    labels = ["Total", "Directement", "Partiellement", "Accompagnement humain", "Tâche ciblée", "Appui partiel",
              "Aucun appui documenté", "Projection", "Concordance textuelle normalisée", "Rapprochement contextualisé"]
    write("Lacunes-cycle4.csv", ["Classe", "Matière", "Domaine", "Lot proposé", *labels],
          [[*group, *(counts[k] for k in labels)] for group, counts in sorted(summary.items(), key=lambda item: (
              GRADES.index(item[0][0]), *item[0][1:]))])
    write("Inventaire-cycle4.csv", ["Classe", "Matière", "Clé", "Notion", "État", "Document", "Pages PDF",
                                  "Position", "Leçon", "Séance et devoir", "Fiche", "Facile", "Intermédiaire",
                                  "Difficile", "Entrées", "Signatures distinctes", "Objectifs rapprochés",
                                  "Périmètre vérifié", "Limite et réemploi"], inventory)
    print("Matrice", Counter((r[2], r[3]) for r in matrix))
    print("Couverture", sorted(Counter((r[2], r[23]) for r in matrix).items()))
    print("Potentiel", sorted(Counter((r[2], r[21]) for r in matrix).items()))
    print("Lots", Counter(r[26] for r in matrix), "contrôles", source_checks, "doublons", {k:n for k,n in joined.items() if n > 1})
    print("Patrimoine", runtime["entries"], runtime["banks"], runtime["hash"])
    print("Cycle 4", runtime["distinct"], "signatures",
          Counter({grade: sum(sum(i["counts"]) for i in library.values() if i["grade"] == grade) for grade in GRADES}))


if __name__ == "__main__":
    main()
