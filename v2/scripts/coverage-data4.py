"""Depuis v2. Consolide la couverture de 13D.3 et le registre des suspensions de cycle 4."""
from collections import Counter, defaultdict
from io import StringIO
from pathlib import Path
import csv
import json
import subprocess
import sys
from review4 import review

DOCS = Path("../docs")
OUT = DOCS / "lot-13d3"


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


base = {r["ID ligne"]:r for r in read(DOCS/"lot-13d0/Objectifs-cycle4.csv") if r["Lot proposé"]=="13D.3"}
positioning = {r["ID ligne"]:r for r in read(DOCS/"lot-13d1/Positionnement-606.csv")}
annual = {key:record for key,record in positioning.items() if record["Lot de production"]=="13D.3"}
assert len(base)==131 and len(annual)==94 and len(positioning)==606
assert sum(r["Positionnement 2026–2027"]=="Cycle seul" for r in positioning.values())==174
audited = json.loads(subprocess.check_output(["node","scripts/audit-data4.mjs"],text=True))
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
        code=item["grade"]+"-"+("M4-" if item["grade"]=="5e" else "O-")+ref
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
        limit="Observer en contexte les autres représentations, démarches ou composantes du programme."
    elif workshops[code]:
        state="Atelier accompagné"
        limit="Démarche, construction, expérience ou programme à relire avec un adulte, sans score automatique."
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
write("Objectifs-13D3.csv",["ID ligne","Classe","Domaine","Objectif","Annexe officielle","Placement 2026–2027",
                           "Attendus annuels","Borne documentaire","Couverture","Clés historiques", "Nouvelles clés",
                           "Modèles","Ateliers","Limite ou observation","Visa"],records)
write("Banques-13D3.csv",["Classe","Clé","Notion","Facile","Intermédiaire","Difficile","Signatures distinctes","Modèles"],
      [[i["grade"],i["topic"],i["label"],*i["counts"],i["distinct"]," / ".join(i["models"])] for i in audited["inventory"]])
statuses=["Tâche directe","Appui partiel","Atelier accompagné","Sans appui documenté","Suspendu"]
write("Bilan-13D3.csv",["Classe","Domaine","Total",*statuses],
      [[g,d,sum(bilan[g,d,s] for s in statuses),*(bilan[g,d,s] for s in statuses)]
       for g,d in dict.fromkeys((row["Classe"],row["Domaine"]) for row in base.values())])

registry=[]
first=[
    ("13D.1","lot-13d1/Objectifs-13D1.csv",4),
    ("13D.2","lot-13d2/Objectifs-13D2.csv",17),
]
for lot,path,count in first:
    previous=[row for row in read(DOCS/path) if row["Couverture"]=="Suspendu"]
    assert len(previous)==count
    registry.extend((lot,row["ID ligne"],row["Objectif"],row["Limite ou observation"],path) for row in previous)
registry.extend(("13D.3",code,base[code]["Objectif ou connaissance"],
                 "La formulation reste hors couverture annuelle autonome.", "lot-13d3/Objectifs-13D3.csv") for code in suspensions)
assert len(registry)==43
language_matrix="lot-13d4/Objectifs-13D4.csv"
if (DOCS/language_matrix).exists():
    language=[row for row in read(DOCS/language_matrix) if row["Couverture"]=="Suspendu"]
    assert len(language)==45
    registry.extend(("13D.4",row["ID ligne"],row["Objectif"],row["Limite ou observation"],language_matrix)
                    for row in language)
reading_matrix="lot-13d5/Objectifs-13D5.csv"
if (DOCS/reading_matrix).exists():
    assert len(registry)==88
    reading=[row for row in read(DOCS/reading_matrix) if row["Couverture"]=="Suspendu"]
    assert len(reading)==3
    registry.extend(("13D.5",row["ID ligne"],row["Objectif"],row["Limite ou observation"],reading_matrix)
                    for row in reading)


assert len({code for _,code,_,_,_ in registry})==len(registry)
rows=[]
for lot,code,objective,observation,path in registry:
    decision=positioning[code]
    evidence=(f"Repérer dans les attendus ou repères de {decision['Classe projetée']} un placement annuel explicite de la formulation, "
              "ou documenter un arbitrage sur une composante distincte. Vérifier le calendrier pour l’année visée avant tout rattachement.")
    rows.append([lot,code,decision["ID source"],decision["Classe projetée"],decision["Domaine"],objective,
                 decision["Positionnement 2026–2027"],decision["Justification et borne"],observation,decision["Lien BO 2020"],
                 decision["Attendus consultés"],decision["Pages des attendus"],decision["Repères consultés"],
                 decision["Pages des repères"],path,"Suspendu · hors couverture annuelle",evidence,"13D.6"])
review(rows)
write("Registre-suspensions-cycle4.csv",
      ["Lot","ID ligne","ID source","Classe projetée","Domaine","Objectif","Placement 2026–2027","Motif et borne",
       "Observation du lot","Annexe BO 2020","Attendus","Pages des attendus","Repères","Pages des repères",
       "Matrice de décision","Statut","Conditions de réexamen","Jalon de réexamen",
       "Décision 13D.6","Pages relues 13D.6","Justification 13D.6","Renvois 13D.6","Couverture 13D.6","Suite"],rows)
print(dict(bilan))
print("Nouvelles banques",len(audited["inventory"])*3,"entrées",len(audited["items"]),"signatures",audited["distinct"])
print("Suspensions",dict(Counter(row[0] for row in registry)))
