"""Contrôle local après cycle4.spec.js, avec PyMuPDF. Aucun PDF ni outil supplémentaire dans la PWA."""
from pathlib import Path
import json
import re
import sys
import unicodedata
import fitz


def norm(s):
    return re.sub(r"\s+", "", unicodedata.normalize("NFKC", s))


def inspect(path):
    with fitz.open(path) as pdf:
        texts = []
        for page in pdf:
            assert abs(page.rect.width-595)<2 and abs(page.rect.height-842)<2, path
            assert page.get_text().strip(), (path, page.number)
            for x,y,u,v,*_ in page.get_text("words"):
                assert x>=0 and y>=0 and u<=page.rect.width and v<=page.rect.height, (path,x,y,u,v)
            texts.append(page.get_text())
        return texts


tasks=json.load(sys.stdin)["workshops"]
assert len(tasks)==66
for w in tasks:
    path, = Path("test-results").glob("cycle4-*/"+w["grade"]+"-"+w["key"]+".pdf")
    student,adult=map(norm,inspect(path))
    for line in [w["cue"],*w["studentGuide"]]:
        assert norm(line) in student,(path,line)
    for line in [*w["model"],*w["review"],"sans note automatique"]:
        assert norm(line) in adult and norm(line) not in student,(path,line)

pages=0
for n in range(1,6):
    texts=inspect(Path(f"../docs/lot-13d{n}/Exemples-A4.pdf"))
    pages+=len(texts)
    sequence=[]
    for text in texts:
        header=re.match(r"^(Fiche|Corrigé) / (5e|4e|3e) /", text)
        key=header.groups()
        if not sequence or sequence[-1]!=key:
            sequence.append(key)
        if key[0]=="Fiche":
            assert "Corrigé /" not in text
    assert sequence==[(kind,g) for g in ("5e","4e","3e") for kind in ("Fiche","Corrigé")]
print(len(tasks),"ateliers élève/adulte,",pages,"pages de fiches et corrigés des cinq lots")
