"""Contrôle local des trois exemples figés avec Poppler (pdftotext)."""
from pathlib import Path
import re
import subprocess
import xml.etree.ElementTree as ET

folder = Path(__file__).resolve().parents[2] / "docs" / "lot-4"
# Résultats relus et recalculés séparément du moteur de génération.
answers = {
    "ce2": ["attentive", "finira", "fière", "chanteras", "courageuse", "iras", "joyeuse", "lancerai"],
    "cm2": ["84", "Quotient 19, reste 2", "160 cm²", "75", "Quotient 15, reste 4",
            "360 cm²", "69", "Quotient 12, reste 0", "66 cm"],
    "4e": ["108", "x = -3", "153 cm", "10^54", "100", "x = -2",
           "10^18", "-30", "x = -5", "10^24", "-28", "x = -3"],
}

for grade, expected in answers.items():
    path = folder / (grade + ".pdf")
    xml = subprocess.check_output(["pdftotext", "-bbox", path, "-"])
    pages = ET.fromstring(xml).findall(".//{*}page")
    assert len(pages) == (3 if grade == "4e" else 2)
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
        kind = "Corrigé" if i == len(pages) else "Fiche"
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
