"""Depuis v2. Consolide la couverture de 13D.4 et vérifie le registre commun des suspensions."""
from collections import Counter, defaultdict
from io import StringIO
from pathlib import Path
import csv
import json
import subprocess
import sys

DOCS = Path("../docs")
OUT = DOCS / "lot-13d4"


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


base = {r["ID ligne"]:r for r in read(DOCS/"lot-13d0/Objectifs-cycle4.csv") if r["Lot proposé"]=="13D.4"}
positioning = {r["ID ligne"]:r for r in read(DOCS/"lot-13d1/Positionnement-606.csv")}
annual = {key:record for key,record in positioning.items() if record["Lot de production"]=="13D.4"}
assert len(base)==181 and len(annual)==134 and len(positioning)==606
assert sum(r["Positionnement 2026–2027"]=="Cycle seul" for r in positioning.values())==174
audited = json.loads(subprocess.check_output(["node","scripts/audit-language4.mjs"],text=True))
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
        code=item["grade"]+"-"+("F4-" if item["grade"]=="5e" else "O-")+ref
        assert code in base and annual.get(code,{}).get("Positionnement 2026–2027")!="Cycle seul",code
        workshops[code].append(item["title"])

bilan=Counter()
records=[]
suspensions=[]
for code,row in base.items():
    documented=annual.get(code,{})
    stage=documented.get("Positionnement 2026–2027","5e explicite · BO 2026")
    current=linked[code]
    old=row["Clés actives vérifiées"]
    if current and any(not item["partial"] for item in current):
        state="Tâche directe"
        limit="La correction porte sur la tâche fermée citée, dans les bornes du ou des modèles."
    elif current or old:
        state="Appui partiel" if current or row["Appui effectif"]!="Tâche ciblée" else "Tâche directe"
        limit="Reprendre en contexte les autres constructions, justifications ou composantes du programme."
    elif workshops[code]:
        state="Atelier accompagné"
        limit="Production, justification, consultation ou réemploi à relire avec un adulte, sans score automatique."
    else:
        state="Suspendu" if stage=="Cycle seul" else "Sans appui documenté"
        limit=("Placement annuel autonome non établi. Réexaminer en 13D.6."
               if state=="Suspendu" else "Lacune connue. Préparer une tâche ou une observation propre à l’objectif.")
    if state=="Suspendu":
        assert not current and not workshops[code] and not old
        suspensions.append(code)
    bilan[row["Classe"],row["Domaine"],state]+=1
    records.append([code,row["Classe"],row["Domaine"],row["Objectif ou connaissance"],row["Lien page"],stage,
                    documented.get("Attendus consultés",""),documented.get("Justification et borne",""),state,old,
                    " / ".join(sorted({item["topic"] for item in current})),
                    " / ".join(sorted({item["model"] for item in current})), " / ".join(workshops[code]),limit,"À relire"])
write("Objectifs-13D4.csv",["ID ligne","Classe","Domaine","Objectif","Annexe officielle","Placement 2026–2027",
                           "Attendus annuels","Borne documentaire","Couverture","Clés historiques", "Nouvelles clés",
                           "Modèles","Ateliers","Limite ou observation","Visa"],records)
write("Banques-13D4.csv",["Classe","Clé","Notion","Facile","Intermédiaire","Difficile","Signatures distinctes","Modèles"],
      [[i["grade"],i["topic"],i["label"],*i["counts"],i["distinct"]," / ".join(i["models"])] for i in audited["inventory"]])
statuses=["Tâche directe","Appui partiel","Atelier accompagné","Sans appui documenté","Suspendu"]
write("Bilan-13D4.csv",["Classe","Domaine","Total",*statuses],
      [[g,d,sum(bilan[g,d,s] for s in statuses),*(bilan[g,d,s] for s in statuses)]
       for g,d in dict.fromkeys((row["Classe"],row["Domaine"]) for row in base.values())])

subprocess.run([sys.executable,"scripts/coverage-data4.py",*sys.argv[1:]],check=True)
print(dict(bilan))
print("Nouvelles banques",len(audited["inventory"])*3,"entrées",len(audited["items"]),"signatures",audited["distinct"])
print("Suspensions 13D.4",len(suspensions))
