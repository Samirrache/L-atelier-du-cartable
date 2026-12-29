"""Contre-audit des clés et paradigmes de 13D.4. Lit le JSON sur stdin."""
from collections import Counter
import json
from pathlib import Path
import sys

# Clés de relecture par famille, indexées par le numéro de l’exercice rédigé.
# Les variantes orthographiques et les conventions de citation passent par l’audit JavaScript.
KEYS = {
    "roles": "le carton de matériel|sous le porche|les deux affiches du couloir|l’équipe des premiers couloirs|le plan du quartier|de leur projet|attribut du sujet|une affiche lumineuse|avec précaution|à cause du bruit|apposition|créatrice du décor|membres du club de théâtre|vu la chaleur|conséquence|attribut du COD|encombrantes|les voyageuses|attribut du COD|inutilisables|indispensables",
    "classes": "adverbe|préposition|pronom personnel|conjonction de coordination|conjonction de subordination|celui-ci|certains|pronom personnel objet",
    "propositions": "complexe|non verbale|simple|coordination|juxtaposées|explication|si le musée est ouvert|pronom relatif|conjonction de subordination|complément circonstanciel de temps|que la salle est libre|complément circonstanciel de cause|COD|le club|que la piste est glissante|COI|le lieu|sujet|où l’on vend les programmes",
    "punctuation": "impératif|interrogatif|Le portail ne s’ouvre plus.|exclamative|elle isole la personne à qui on parle|deux-points|Les danseurs, épuisés, s’assoient.|point d’interrogation|elle détache le complément placé en tête|Les joueuses, qui ont gagné le match, ont reçu un prix.",
    "reported": "discours direct|discours indirect|« La navette arrive. »|le gardien|répond|Noé dit à sa sœur qu’il voit le vélo de sa sœur.|interrogation indirecte|la veille|Lina demande à Mina si elle part ce soir.|discours indirect|discours indirect libre|discours indirect libre",
    "register": "Bonjour Madame, je vous écris au sujet du règlement.|paumé|lire|On n’a pas compris la consigne.|Nous avons écarté cette proposition faute de place.|se moquer",
    "nominal": "toutes|anciennes|leurs|bleues|communes|toutes|chaque|interdites|prêtes",
    "subject": "flottent|éclaire|entrent|traversent|préparons|vérifiez|proposes|animons|fermez|participe|range|quitte",
    "attribute": "brillante|silencieuses|déserts|immense|fiables|épuisées|Fières|ravies|suspendues",
    "morphology": "ions|viendr|ions|pris|plus-que-parfait|futur antérieur|impératif|subjonctif passé|conditionnel passé|plus-que-parfait du subjonctif",
    "value": "bondit|accompli|Inès posa la clé sur la table|donner une consigne|habitude|le rangement du matériel|aimerait|un souhait|doute|Tu pourras entrer à condition que tu aies un badge.",
    "voice": "Il tombe de gros flocons.|Les grilles sont fermées par le gardien.|La cour était surveillée par les gardiens.|Les vitrines ont été réparées par l’équipe.|Une rambarde avait été posée par les ouvriers.|mettre en avant ce qui est arrivé au pont",
    "context": "une pièce optique de l’appareil|léger|inaccessible à cause du prix|ce qui permet de résoudre l’énigme|être terrifié|a commencé à se former|personnage principal|mot de forme nouvelle|néologie de sens|peu soignée et limitée à l’essentiel|la clarté et la pertinence de la solution",
    "wordparts": "re|réchauffer|qui peut être lavé|biodiversité|observation|pré|in- et -able|relire|téléphone",
    "spelling": "piscine|prudence|impossible|événement|historique|apparition|irrégulier|précisément",
    "dictionary": "conclure|registre familier|l’étymologie|un dictionnaire de synonymes|loyal|les locutions et leurs exemples",
}
KEYS={name: row.split("|") for name,row in KEYS.items()}
# Le registre de conjugaison historique est distinct du générateur de 13D.4.
BASE=json.loads(Path("src/content/verbs.json").read_text(encoding="utf-8"))
BASE.update({
    "parler": {
        "present":"parle parles parle parlons parlez parlent".split(),
        "futur":"parlerai parleras parlera parlerons parlerez parleront".split(),
        "imparfait":"parlais parlais parlait parlions parliez parlaient".split(),
        "passe_simple":"parlai parlas parla parlâmes parlâtes parlèrent".split(),
        "conditionnel":"parlerais parlerais parlerait parlerions parleriez parleraient".split(),
    },
    "choisir": {
        "present":"choisis choisis choisit choisissons choisissez choisissent".split(),
        "futur":"choisirai choisiras choisira choisirons choisirez choisiront".split(),
        "imparfait":"choisissais choisissais choisissait choisissions choisissiez choisissaient".split(),
        "passe_simple":"choisis choisis choisit choisîmes choisîtes choisirent".split(),
        "conditionnel":"choisirais choisirais choisirait choisirions choisiriez choisiraient".split(),
    },
    "savoir": {
        "passe_simple":"sus sus sut sûmes sûtes surent".split(),
        "conditionnel":"saurais saurais saurait saurions sauriez sauraient".split(),
    },
})
PARTICIPLES=dict(zip(
    "être avoir parler finir jouer choisir faire aller dire venir pouvoir voir vouloir prendre savoir valoir falloir arriver fermer tracer écrire ajouter partir préparer ouvrir coudre".split(),
    "été eu parlé fini joué choisi fait allé dit venu pu vu voulu pris su valu fallu arrivé fermé tracé écrit ajouté parti préparé ouvert cousu".split(),
))
IMPERATIVE={
    "être":"sois soyons soyez", "avoir":"aie ayons ayez", "parler":"parle parlons parlez", "finir":"finis finissons finissez",
    "jouer":"joue jouons jouez", "choisir":"choisis choisissons choisissez", "faire":"fais faisons faites",
    "aller":"va allons allez", "dire":"dis disons dites", "venir":"viens venons venez",
    "voir":"vois voyons voyez", "vouloir":"veuille veuillons veuillez", "prendre":"prends prenons prenez",
}
SUBJUNCTIVE={
    "être":"sois sois soit soyons soyez soient", "avoir":"aie aies ait ayons ayez aient", "parler":"parle parles parle parlions parliez parlent",
    "finir":"finisse finisses finisse finissions finissiez finissent", "jouer":"joue joues joue jouions jouiez jouent",
    "choisir":"choisisse choisisses choisisse choisissions choisissiez choisissent", "faire":"fasse fasses fasse fassions fassiez fassent",
    "aller":"aille ailles aille allions alliez aillent", "dire":"dise dises dise disions disiez disent",
    "venir":"vienne viennes vienne venions veniez viennent", "pouvoir":"puisse puisses puisse puissions puissiez puissent",
    "voir":"voie voies voie voyions voyiez voient", "vouloir":"veuille veuilles veuille voulions vouliez veuillent",
    "prendre":"prenne prennes prenne prenions preniez prennent", "savoir":"sache saches sache sachions sachiez sachent",
    "valoir":"vaille vailles vaille valions valiez vaillent", "falloir":"- - faille - - -",
}
# Radical littéraire et forme singulière de troisième personne.
SUBJUNCTIVE_IMPERFECT={
    "être":("fu","fût"), "avoir":("eu","eût"), "parler":("parla","parlât"), "finir":("fini","finît"),
    "jouer":("joua","jouât"), "choisir":("choisi","choisît"), "faire":("fi","fît"), "aller":("alla","allât"),
    "dire":("di","dît"), "venir":("vin","vînt"), "pouvoir":("pu","pût"), "voir":("vi","vît"),
    "vouloir":("voulu","voulût"), "prendre":("pri","prît"), "savoir":("su","sût"),
    "valoir":("valu","valût"), "falloir":("fallu","fallût"),
}
AUX={
    "perfect":"present", "pluperfect":"imperfect", "pastAnterior":"simple", "futureAnterior":"future",
    "conditionalPast":"conditional", "subjunctivePast":"subjunctive", "subjunctivePluperfect":"subjunctiveImperfect",
}
TIMES={"present":"present","imperfect":"imparfait","future":"futur","simple":"passe_simple","conditional":"conditionnel"}


def agreement(participle, mark):
    singular=participle + ("e" if mark[0]=="f" else "")
    if mark[1]=="p" and not singular.endswith("s"):
        return singular+"s"
    return singular


def verb_form(verb, time, person, mark):
    if time in AUX:
        auxiliary="être" if verb in {"aller","venir"} else "avoir"
        prefix=verb_form(auxiliary,AUX[time],person,"ms")
        suffix=agreement(PARTICIPLES[verb],mark if auxiliary=="être" else "ms")
        return f"{prefix} {suffix}"
    if time=="imperative":
        return IMPERATIVE[verb].split()[{1:0,3:1,4:2}[person]]
    if time=="subjunctive":
        return SUBJUNCTIVE[verb].split()[person]
    if time=="subjunctiveImperfect":
        stem, third=SUBJUNCTIVE_IMPERFECT[verb]
        return third if person==2 else stem+["sse","sses","","ssions","ssiez","ssent"][person]
    return BASE[verb][TIMES[time]][person]


def answer(item):
    model=item["model"]
    values=item["input"]
    if model=="forms":
        verb,time,person,mark=values
        assert item["grade"]!="5e" or not time.startswith("subjunctive")
        assert item["grade"]=="3e" or time not in {"subjunctiveImperfect","subjunctivePluperfect"}
        assert verb!="falloir" or person==2
        return verb_form(verb,time,person,mark)
    if model=="participle":
        verb,aux,position,mark,controller=values
        if aux=="être":
            assert position=="sujet"
        else:
            assert position in {"avant","après"}
        assert controller
        return agreement(PARTICIPLES[verb],mark if position!="après" else "ms")
    return KEYS[model][values[0]]


audit=json.load(sys.stdin)
counts=Counter()
curated={model:set() for model in KEYS}
for item in audit["items"]:
    model=item["model"]
    assert item["answer"]==answer(item),item
    if model in curated:
        curated[model].add(item["input"][0])
    counts[model]+=1
assert all(seen==set(range(len(KEYS[model]))) for model,seen in curated.items())
print(f"{sum(counts.values())} réponses sur {len(counts)} modèles, dont {counts['forms']} formes verbales et {counts['participle']} participes.")
print(f"{sum(map(len,curated.values()))} clés rédigées relues. {audit['testedSessions']} simulations, {audit['distinct']} signatures distinctes.")
