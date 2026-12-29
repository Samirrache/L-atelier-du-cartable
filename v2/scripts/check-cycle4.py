"""Depuis v2 : node scripts/audit-cycle4.mjs | python3 -B scripts/check-cycle4.py [--check]."""
import csv
import hashlib
import io
import json
import re
import sys
import unicodedata
from collections import Counter, defaultdict
from pathlib import Path
from review4 import decisions

docs = Path("../docs")
out = docs/"lot-13d6"
grades = ("5e","4e","3e")


def read(path):
    with (docs/path).open(encoding="utf-8-sig",newline="") as stream:
        return list(csv.DictReader(stream,delimiter="\t" if str(path).endswith(".tsv") else ";"))


def write(name, fields, records):
    stream = io.StringIO(newline="")
    writer = csv.writer(stream,delimiter=";",lineterminator="\n",quoting=csv.QUOTE_ALL)
    writer.writerow(fields)
    for record in records:
        assert len(record)==len(fields)
        writer.writerow(record)
    content = "\ufeff"+stream.getvalue()
    if "--check" in sys.argv:
        assert (out/name).read_text(encoding="utf-8")==content,name
    else:
        (out/name).write_text(content,encoding="utf-8")


def index(rows, key=lambda x:x["ID ligne"]):
    result={key(r):r for r in rows}
    assert len(result)==len(rows)
    return result


def parts(s):
    return s.split(" / ") if s else []


def norm(s):
    return re.sub("[^a-z0-9]","",unicodedata.normalize("NFD",s.lower()))


for ext,digest in [("csv","e800d443dcbc624041728048a63ad75b3ada59149fa3918c5cea5023cc8ecf04"),
                   ("xlsx","c932a8382bf865dbe325c69e24e20e76c85dab092d97872d3996cddd837e0f73")]:
    assert hashlib.sha256((docs/f"lot-13a/Matrice-13A-actualisee.{ext}").read_bytes()).hexdigest()==digest
original=index(read("lot-13a/Matrice-13A-actualisee.csv"))
assert len(original)==1967
base=index(read("lot-13d0/Objectifs-cycle4.csv"))
assert len(base)==890 and set(base)=={k for k,r in original.items() if r["Cycle"]=="4"}
assert len({r["ID source"] for r in base.values()})==586
for c,folder,total in [(2,"13b5",411),(3,"13c6",666)]:
    history=index(read(f"lot-{folder}/Couverture-cycle{c}.csv"))
    assert len(history)==total and set(history)=={k for k,r in original.items() if r["Cycle"]==str(c)}
annual=index(read("lot-13d1/Positionnement-606.csv"))
registry=index(read("lot-13d3/Registre-suspensions-cycle4.csv"))
# Préserver les 18 colonnes initiales, y compris les motifs et les anciens statuts de d2fae1e.
historical=io.StringIO(newline="")
writer=csv.writer(historical,delimiter=";",lineterminator="\n",quoting=csv.QUOTE_ALL)
writer.writerow(list(next(iter(registry.values())))[:18])
writer.writerows(list(r.values())[:18] for r in registry.values())
assert hashlib.sha256(historical.getvalue().encode("utf-8-sig")).hexdigest()=="a7ba0f6efc7c2aebdd9f3f60e40dcb2322baf96cd7d15cb810c337b69c09408c"
free=index(read("lot-13d5/A-instruire.csv"))
assert set(free)=={"4e-O-31.05","3e-O-32.55"}
assert len(annual)==606 and sum(p["Positionnement 2026–2027"]=="Cycle seul" for p in annual.values())==174
cross=index(read("lot-13d6/Transversales.tsv"),lambda r:r["Source BO 2020"])
trans={g+"-O-"+ref for g in ("4e","3e") for ref in cross}
assert len(trans)==82
lots,bank_rows=[],[]
for n,count in enumerate([168,122,131,181,206],1):
    rows=read(f"lot-13d{n}/Objectifs-13D{n}.csv")
    assert len(rows)==count
    lots.extend(dict(r,n=n) for r in rows)
    bank_rows.extend(dict(r,n=n) for r in read(f"lot-13d{n}/Banques-13D{n}.csv"))
links=index(lots)
banks=index(bank_rows,lambda r:(r["Classe"],r["Clé"]))
assert len(links)==808 and set(links).isdisjoint(trans) and set(links)|trans==set(base)
assert set(registry)==set(decisions)=={k for k,r in links.items() if r["Couverture"]=="Suspendu"}
assert set(free)=={k for k,r in links.items() if r["Couverture"]=="À instruire"}
assert {k for k in annual if annual[k]["Positionnement 2026–2027"]=="Cycle seul"}==trans|set(registry)|{"3e-O-130.39"}

live=json.load(sys.stdin)
topics=index(live["inventory"],lambda r:(r["grade"],r["id"]))
adult=index(live["workshops"],lambda r:(r["grade"],r["title"]))
assert len(banks)==60 and set(banks)=={k for k,t in topics.items() if t["n"]}
assert len(topics)==118 and len(adult)==66
assert len({(w["grade"],w["key"]) for w in adult.values()})==66
back,expected=set(),set()
observed=defaultdict(list)
inventory=[]
for (g,key),t in topics.items():
    if t["n"]:
        ref=banks[g,key]
        assert ref["n"]==t["n"] and ref["Notion"]==t["label"]
        assert [int(ref[x]) for x in ["Facile","Intermédiaire","Difficile","Signatures distinctes"]]==[*t["counts"],t["distinct"]]
        assert set(parts(ref["Modèles"]))==set(t["models"])
        for src in t["refs"]:
            code=g+"-"+src
            assert links[code]["n"]==t["n"] and t["subject"]==base[code]["Matière"]
            back.add((code,key))
    inventory.append([g,t["subject"],t["chapter"],key,t["label"],"13D."+str(t["n"]) if t["n"] else "Historique",
        "Séance et devoir","Oui" if t["lesson"] else "—","Fiche" if t["paper"] else "Par devoir",
        *t["counts"],t["distinct"]," / ".join(t["models"])," / ".join(t["refs"]),t["doc"],", ".join(map(str,t["pages"]))])
for (g,title),w in adult.items():
    sub="Mathématiques" if w["n"]<=3 else "Français"
    for src in w["refs"]:
        code=g+"-"+src
        assert links[code]["n"]==w["n"] and base[code]["Matière"]==sub
        observed[code].append(title)
    inventory.append([g,sub,w["domain"],w["key"],title,"13D."+str(w["n"]),"Atelier sans note","Menu Leçons",
        "Élève puis adulte","","","","",""," / ".join(w["refs"]),w["refs"][0].split("-")[0],""])
for code,item in links.items():
    r=base[code]
    g=r["Classe"]
    assert item["Classe"]==g and item["Domaine"]==r["Domaine"] and item["Objectif"]==r["Objectif ou connaissance"]
    assert item["Annexe officielle"]==r["Lien page"] and item["Visa"]=="À relire"
    assert item["Clés historiques"]==r["Clés actives vérifiées"],code
    for key in item["Clés historiques"].split(" • ") if item["Clés historiques"] else []:
        assert topics[g,key]["subject"]==r["Matière"] and not topics[g,key]["n"]
    models=set(parts(item["Modèles"]))
    found=set()
    for key in parts(item["Nouvelles clés"]):
        expected.add((code,key))
        present=models.intersection(topics[g,key]["models"])
        assert present,code
        found.update(present)
    assert models==found and sorted(parts(item["Ateliers"]))==sorted(observed[code]),code
    state=item["Couverture"]
    assert bool(item["Clés historiques"] or item["Nouvelles clés"])==(state in ("Tâche directe","Appui partiel")),code
    if state=="Atelier accompagné": assert observed[code],code
    if code in registry or code in free: assert not observed[code] and not item.get("Corpus Lumélan")
assert expected==back

labels={"Tâche directe":"Direct","Appui partiel":"Partiel","Atelier accompagné":"Accompagné"}
states=[*labels.values(),"Non outillé","Suspendu","Choix local","Renvoi partagé"]
bilan=defaultdict(Counter)
output=[]
duplicates=defaultdict(list)
for code,r in base.items():
    o=original[code]
    g,sub,domain,src=(r[x] for x in ["Classe","Matière","Domaine","ID source"])
    assert code==g+"-"+src and g in grades
    for field in ("Classe","Matière","Domaine","ID source","Objectif ou connaissance","Annexe","Nature","Page PDF","Lien page","Rentrée du texte"):
        assert o[field]==r[field],(code,field)
    assert o["Compétence ou rubrique"]==r["Rubrique"] and o["Portée"]==r["Portée 13A"]
    assert r["Lien page"].endswith("#page="+r["Page PDF"].split("–")[0])
    assert r["Rentrée du texte"]==("2026" if g=="5e" else "2020")
    assert r["BO applicable"].endswith("MENE2602912A" if g=="5e" else "MENE2018714A.htm")
    duplicates[g,norm(r["Objectif ou connaissance"])].append(code)
    item=links.get(code,{})
    assert r["Lot proposé"]=="13D."+str(item.get("n",6))
    p=annual.get(code,{})
    stage=item.get("Placement 2026–2027","Cycle seul")
    if p:
        assert stage==p["Positionnement 2026–2027"] and p["Lien BO 2020"]==r["Lien page"]
        assert p["Lot de production"]==r["Lot proposé"] and p["Objectif 13A"]==r["Objectif ou connaissance"]
    else:
        assert stage!="Cycle seul" and (g=="5e" or "BO 2020" in stage)
    raw=item.get("Couverture","Transversal")
    state=labels.get(raw)
    reason=item.get("Limite ou observation")
    placement=stage
    targets=[]
    if code in trans:
        row=cross[src[2:]]
        instruction=row[g]
        state={"A":"Accompagné","P":"Partiel","-":"Non outillé"}[instruction[0]]
        reason=row["Observation et limite"]
        if instruction!="-": targets=[g+"-O-"+ref for ref in instruction[1:].split("+")]
        placement="Mobilisation transversale sans placement annuel"
    elif code in registry:
        record=registry[code]
        pages,reason,refs,status=decisions[code]
        state=status or "Suspendu"
        assert record["Objectif"]==item["Objectif"] and record["Annexe BO 2020"]==r["Lien page"]
        assert record["Attendus"]==p["Attendus consultés"] and record["Repères"]==p["Repères consultés"]
        targets=parts(record["Renvois 13D.6"])
        assert targets==[g+"-O-"+ref for ref in refs.split()]
        assert record["Couverture 13D.6"]==state and record["Justification 13D.6"]==reason
        placement=record["Décision 13D.6"]+" · "+pages
    elif code in free:
        state="Choix local"
        assert free[code]["Source"]==r["Lien page"]
        reason="Option libre instruite. Le professeur choisit au moins un questionnement complémentaire et décide du sujet, du corpus autorisé et des critères. Aucune réalisation présumée."
    elif src in ("O-19.57","O-19.59"):
        target=g+("-O-15.07" if src=="O-19.57" else "-O-15.09")
        assert observed[code] and observed[code]==observed[target] and not item["Nouvelles clés"]
        targets=[target]
        state="Renvoi partagé"
        reason="Même geste et même atelier de suivi qu’en lecture. Conserver la rubrique écriture, sans deuxième crédit."
    elif code=="3e-O-32.50":
        assert "au choix" in stage and r["Portée 13A"]=="Classe explicite"
        reason="BO 2020 p. 32, dernier point du questionnement complémentaire sur le progrès. Appui conditionnel si le professeur retient cette entrée."
    elif code=="3e-O-130.39":
        placement="Cycle seul · réemploi hors placement annuel"
        reason="La droite historique permet le placement de valeurs entières. Pas de preuve de tous les rationnels ni de placement annuel autonome."
    assert reason and state in states,code
    if targets:
        assert len(targets)==len(set(targets))
        for target in targets:
            assert target!=code and target in links and target not in registry and target not in free
            assert base[target]["Matière"]==sub and base[target]["Classe"]==g
            assert links[target]["Couverture"] in labels and not target.endswith(("-19.57","-19.59"))
            if state=="Accompagné": assert observed[target],target
            if state=="Partiel": assert links[target]["Nouvelles clés"],target
    elif code in trans or code in registry: assert state in ("Non outillé","Suspendu")
    bilan[g,sub,domain][state]+=1
    output.append([code,src,g,sub,domain,r["Rubrique"],r["Nature"],r["Portée 13A"],r["Objectif ou connaissance"],
        r["BO applicable"],r["Page PDF"],r["Lien page"],r["Contrôle de la source"],r["Lot proposé"],stage,p.get("Attendus consultés",""),
        p.get("Repères consultés",""),p.get("Justification et borne",""),raw,placement,state," / ".join(targets),
        *[item.get(k,"") for k in ("Clés historiques","Nouvelles clés","Modèles","Ateliers","Corpus Lumélan")],reason,"À relire"])
assert [set(x) for x in duplicates.values() if len(x)>1]==[{g+"-O-15.07",g+"-O-19.57"} for g in grades[1:]]
assert sum(bilan.values(),Counter())==Counter(dict(zip(states,[96,511,218,6,53,2,4])))
assert len(expected)==533 and sum(map(len,observed.values()))==578
write("Couverture-cycle4.csv",["ID ligne","ID source","Classe","Matière","Domaine","Rubrique","Nature","Portée","Objectif","BO","Page PDF","Annexe paginée",
    "Contrôle du passage","Lot","Placement initial","Attendus","Repères","Borne 13D.1","État initial","Position finale 2026–2027","Statut",
    "Renvois aux preuves","Clés historiques","Nouvelles clés","Modèles","Ateliers","Corpus Lumélan","Justification ou limite","Visa"],output)
write("Bilan-cycle4.csv",["Classe","Matière","Domaine","Total",*states],
      [[*k,sum(v.values()),*(v[x] for x in states)] for k,v in bilan.items()])
write("Inventaire-cycle4.csv",["Classe","Matière","Chapitre ou domaine","Clé","Titre","Origine","Usage","Leçon","Papier",
      "Facile","Intermédiaire","Difficile","Signatures locales","Modèles","Références embarquées","Document","Pages"],inventory)
print(live["stats"])
print("Liens catalogue",len(back),"liens ateliers",sum(map(len,observed.values())))
for g in grades:
    print(g,sum((v for k,v in bilan.items() if k[0]==g),Counter()))
print(sum(bilan.values(),Counter()))
