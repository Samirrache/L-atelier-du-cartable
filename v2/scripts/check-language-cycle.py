"""Contrôle séparé des paradigmes complets, sans import du générateur JavaScript."""
import csv
import json
import sys
from collections import Counter
from pathlib import Path


TABLE = Path(__file__).resolve().parents[2] / "docs/lot-13c4/Paradigmes-de-controle.tsv"
with TABLE.open(encoding="utf-8", newline="") as stream:
    REFERENCE = {row["Verbe"]: row for row in csv.DictReader(stream, delimiter="\t")}

SIMPLE_TENSES = {
    "present": "Présent",
    "imperfect": "Imparfait",
    "future": "Futur",
    "simple": "Passé simple",
    "conditional": "Conditionnel",
}
# Les désinences du participe sont déduites des personnes affichées par la consigne.
AGREED_ENDINGS = ("e", "", "e", "es", "s", "es")
GRADES = {
    "CM1": {"present", "imperfect", "future", "perfect"},
    "CM2": {"simple", "pluperfect"},
    "6e": {"conditional", "imperative"},
}


def expected(verb, time, person):
    row = REFERENCE[verb]
    if time in SIMPLE_TENSES:
        return row[SIMPLE_TENSES[time]].split()[person]
    if time == "imperative":
        return row["Impératif"].split()[{1: 0, 3: 1, 4: 2}[person]]
    aux = row["Auxiliaire"]
    aux_time = "Présent" if time == "perfect" else "Imparfait"
    participle = row["Participe"] + (AGREED_ENDINGS[person] if aux == "être" else "")
    return f"{REFERENCE[aux][aux_time].split()[person]} {participle}"


checked = Counter()
for line in sys.stdin:
    row = json.loads(line)
    if row["model"] != "paradigm":
        continue
    verb, time, person, grade = (row[key] for key in ("verb", "time", "person", "grade"))
    assert time in GRADES[grade], row
    if time == "imperative":
        assert verb != "pouvoir", row
    assert row["answer"] == expected(verb, time, person), row
    checked[verb, time, person, grade] += 1

assert len(REFERENCE) == 14
for grade, times in GRADES.items():
    for time in times:
        for verb in REFERENCE:
            persons = (1, 3, 4) if time == "imperative" else range(6)
            for person in persons:
                count = 0 if time == "imperative" and verb == "pouvoir" else 1
                assert checked[verb, time, person, grade] == count, (verb, time, person, grade)

print(f"{sum(checked.values())} formes contrôlées sur {len(REFERENCE)} verbes et 8 temps ou modes")
