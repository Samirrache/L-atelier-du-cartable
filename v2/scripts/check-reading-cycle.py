"""Compare les corrigés livrés aux clés relues sur les textes originaux."""
import csv
import json
import sys
from collections import Counter
from pathlib import Path


AUDIT = Path(__file__).resolve().parents[2] / "docs/lot-13c5/Contre-audit.tsv"

rows = [json.loads(line) for line in sys.stdin]
reading = [row for row in rows if "textId" in row]
counts = Counter(row["textId"] for row in reading)
assert len(rows) == 222
assert len(counts) == 19 and set(counts.values()) == {6}
assert all(any(row["evidence"] in line for line in row["lines"]) for row in reading)

verified = Counter()
with AUDIT.open(encoding="utf-8", newline="") as stream:
    for case in csv.DictReader(stream, delimiter="\t"):
        stimulus = case["Support"]
        selected = [
            row for row in reading
            if row["textId"] == stimulus and case["Repère consigne"] in row["prompt"]
        ]
        assert len(selected) == 1, case
        assert selected[0]["answer"] == case["Réponse attendue"], case
        assert len(case["Appui du contre-audit"]) > 25, case
        verified[stimulus] += 1

assert set(verified) == set(counts) and set(verified.values()) == {2}
print(f"{sum(verified.values())} corrigés confrontés à une clé indépendante sur {len(verified)} supports")
