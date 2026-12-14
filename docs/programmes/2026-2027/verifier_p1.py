"""Contrôle hors ligne de l’archive reçue, avec Python 3 et Poppler."""
from hashlib import sha256
from pathlib import Path
import re
import subprocess
import sys
from zipfile import ZipFile

ROOT = Path(__file__).resolve().parent
DIGEST = "6adbbdede599f35642fa9862d1771bae01be46e779a2dab36ffd17cf8e2a3bdd"


def require(condition, message):
    if not condition:
        raise SystemExit(message)


def verify(path):
    require(sha256(path.read_bytes()).hexdigest() == DIGEST, "Archive P1 différente")
    checks = (ROOT / "SHA256SUMS.txt").read_text(encoding="utf-8")
    index = (ROOT / "README.md").read_text(encoding="utf-8")
    pages = {name: int(n) for name, n in re.findall(
        r"^\| P1 \| ([^ ]+\.pdf) \| (\d+) \|", index, re.MULTILINE)}
    hashes = {name: h for h, name in (line.split() for line in checks.splitlines())}
    require(len(pages) == 8 and pages.keys() == hashes.keys(), "Inventaire P1 incohérent")
    with ZipFile(path) as archive:
        require(archive.read("SHA256SUMS.txt").decode() == checks, "Manifeste différent")
        require(sorted(n for n in archive.namelist() if n.endswith(".pdf")) == sorted(hashes),
                "Liste de PDF différente")
        for name, count in pages.items():
            pdf = archive.read(name)
            require(sha256(pdf).hexdigest() == hashes[name], name + " empreinte différente")
            info = subprocess.check_output(["pdfinfo", "-"], input=pdf).decode()
            require(re.search(rf"^Pages:\s+{count}$", info, re.MULTILINE), name + " pagination")
            text = subprocess.check_output(["pdftotext", "-layout", "-", "-"], input=pdf)
            chunks = text.decode().rstrip("\f").split("\f")
            require(len(chunks) == count and all(page.strip() for page in chunks),
                    name + " extraction incomplète")
            print(name, count, "pages avec texte, SHA-256 conforme")
    print(len(pages), "PDF et", sum(pages.values()), "pages contrôlés")


if __name__ == "__main__":
    if len(sys.argv) != 2:
        raise SystemExit("Utilisation : python3 verifier_p1.py chemin/vers/archive.zip")
    verify(Path(sys.argv[1]))
