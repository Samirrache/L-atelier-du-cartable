"""Contrôle local des trois exemples figés avec Poppler (pdftotext)."""
from pathlib import Path
import re
import subprocess
import xml.etree.ElementTree as ET

folder = Path(__file__).resolve().parents[2] / "docs" / "lot-4"
# Résultats relus et recalculés séparément du moteur de génération.
answers = {
    "ce2": ["joyeuse", "iront", "joyeuse", "verrons", "attentive", "chanterez", "attentive", "irez"],
    "cm2": ["81", "Quotient 30, reste 6", "82 cm", "45", "Quotient 38, reste 1",
            "143 cm²", "51", "Quotient 29, reste 4", "336 cm²"],
    "4e": ["-37", "x = -6", "102 cm", "10^16", "-27", "x = -2",
           "10^54", "54", "x = -8", "10^21", "-33", "x = -6"],
}

for grade, expected in answers.items():
    path = folder / (grade + ".pdf")
    xml = subprocess.check_output(["pdftotext", "-bbox", path, "-"])
    pages = ET.fromstring(xml).findall(".//{*}page")
    assert len(pages) == (4 if grade == "4e" else 2)
    for page in pages:
        assert abs(float(page.get("width")) - 595.28) < .01
        assert abs(float(page.get("height")) - 841.89) < .01
        for word in page.findall(".//{*}word"):
            assert 30 < float(word.get("xMin")) < float(word.get("xMax")) < 566
            assert 24 < float(word.get("yMin")) < float(word.get("yMax")) < 818
    text = subprocess.check_output(["pdftotext", "-layout", path, "-"], text=True)
    assert not re.search(r"https?://|RACHEDI|sources pédagogiques|Un crayon", text)
    questions, solutions = [], []
    for i, body in enumerate(text.split("\f")[:len(pages)], 1):
        assert f"Page {i} / {len(pages)}" in body
        kind = "Corrigé" if i > len(pages) // 2 else "Fiche"
        assert body.startswith(kind)
        body = body[:body.rindex(kind)]
        parts = re.split(r"(?m)^(\d+)\.\s+", body)
        rows = solutions if kind == "Corrigé" else questions
        for number, content in zip(parts[1::2], parts[2::2]):
            assert int(number) == len(rows) + 1
            rows.append(" ".join(content.replace("1 pt", "").split()))
    assert len(solutions) == len(questions) == len(expected)
    for prompt, answer, row in zip(questions, expected, solutions):
        assert row.startswith(prompt + " " + answer + " — "), row
    print(grade, len(expected), "couples vérifiés,", len(pages), "pages A4")
