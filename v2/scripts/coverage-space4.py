"""Depuis v2. Consolide les 122 lignes de géométrie et mesures et vérifie leurs ancrages."""
from collections import Counter, defaultdict
from io import StringIO
from pathlib import Path
import csv
import json
import subprocess
import sys

DOCS = Path("../docs")
OUT = DOCS / "lot-13d2"


def read(path):
    with path.open(encoding="utf-8-sig", newline="") as stream:
        return list(csv.DictReader(stream, delimiter=";"))


def write(name, columns, rows):
    stream = StringIO(newline="")
    writer = csv.writer(stream, delimiter=";", quoting=csv.QUOTE_ALL, lineterminator="\n")
    writer.writerow(columns)
    writer.writerows(rows)
    content = "\ufeff" + stream.getvalue()
    path = OUT / name
    if "--check" in sys.argv:
        assert path.read_text(encoding="utf-8") == content, name
    else:
        path.write_text(content, encoding="utf-8")


base = {r["ID ligne"]:r for r in read(DOCS/"lot-13d0/Objectifs-cycle4.csv") if r["Lot proposé"]=="13D.2"}
annual = {r["ID ligne"]:r for r in read(DOCS/"lot-13d1/Positionnement-606.csv") if r["Lot de production"]=="13D.2"}
assert len(base)==122 and len(annual)==78
audited = json.loads(subprocess.check_output(["node","scripts/audit-space4.mjs"],text=True))
linked, workshops = defaultdict(list), defaultdict(list)
for item in audited["links"]:
    code=item["grade"]+"-"+item["ref"]
    assert code in base, code
    state=annual.get(code,{}).get("Positionnement 2026–2027")
    assert state!="Cycle seul", code
    assert state!="Composante annuelle" or item["partial"], (code,item)
    linked[code].append(item)
for item in audited["workshops"]:
    for ref in item["refs"]:
        code=item["grade"]+"-"+ref
        assert code in base and annual.get(code,{}).get("Positionnement 2026–2027")!="Cycle seul",code
        workshops[code].append(item["title"])

bilan=Counter()
records=[]
for code,row in base.items():
    documented=annual.get(code,{})
    stage=documented.get("Positionnement 2026–2027","5e explicite · BO 2026")
    current=linked[code]
    old=row["Clés actives vérifiées"]
    if current and any(not item["partial"] for item in current):
        state="Tâche directe"
        limit="La réponse à une tâche fermée est vérifiée dans les bornes du ou des modèles cités."
    elif current or old:
        state="Appui partiel" if current or row["Appui effectif"]!="Tâche ciblée" else "Tâche directe"
        limit="Observer le geste, les hypothèses, la justification ou les configurations complémentaires en atelier."
    elif workshops[code]:
        state="Atelier accompagné"
        limit="Construction, mesure ou preuve relue avec un adulte, sans score automatique."
    else:
        state="Suspendu" if stage=="Cycle seul" else "Sans appui documenté"
        limit=("Attendu de cycle ou relevant d’une autre classe. Revoir le placement avant production."
               if state=="Suspendu" else "Lacune connue. Préparer une tâche ou une observation propre à l’objectif.")
    if state=="Suspendu":
        assert not current and not workshops[code] and not old
    bilan[row["Classe"],row["Domaine"],state]+=1
    records.append([code,row["Classe"],row["Domaine"],row["Objectif ou connaissance"],row["Lien page"],stage,
                    documented.get("Attendus consultés",""),documented.get("Justification et borne",""),state,old,
                    " / ".join(sorted({item["topic"] for item in current})),
                    " / ".join(sorted({item["model"] for item in current})), " / ".join(workshops[code]),limit,"À relire"])
write("Objectifs-13D2.csv",["ID ligne","Classe","Domaine","Objectif","Annexe officielle","Placement 2026–2027",
                           "Attendus annuels","Borne documentaire","Couverture","Clés historiques", "Nouvelles clés",
                           "Modèles","Ateliers","Limite ou observation","Visa"],records)
write("Banques-13D2.csv",["Classe","Clé","Notion","Facile","Intermédiaire","Difficile","Signatures distinctes","Modèles"],
      [[i["grade"],i["topic"],i["label"],*i["counts"],i["distinct"]," / ".join(i["models"])] for i in audited["inventory"]])
statuses=["Tâche directe","Appui partiel","Atelier accompagné","Sans appui documenté","Suspendu"]
write("Bilan-13D2.csv",["Classe","Domaine","Total",*statuses],
      [[g,d,sum(bilan[g,d,s] for s in statuses),*(bilan[g,d,s] for s in statuses)]
       for g in ("5e","4e","3e") for d in ("Espace et géométrie","Grandeurs et mesures")
       if sum(bilan[g,d,s] for s in statuses)])
print(dict(bilan))
print("Nouvelles banques",len(audited["inventory"])*3,"entrées",len(audited["items"]),"signatures",audited["distinct"])
