"""Clés indépendantes de lecture et de révision. Lit l’audit JSON de 13D.5 sur stdin."""
from collections import Counter
import json
import re
import sys

# Clés relues à partir des quatorze textes, dans l’ordre des trois paliers.
READING = {
    "cle-saule": """sur le banc|la gardienne
les branches emportées par le courant|le gué est devenu dangereux
Sana dit qu’elle a eu peur.|Elle prévient les familles avant de chercher un autre passage.""",
    "gare-brume": """un caillou|des vers dont les longueurs varient
les maisons sont sans nom pour lui|personnification
Il garde un caillou dans sa poche.|et ma langue cherche une autre façon""",
    "cloche-folle": """sous sa chaise|Nino sonne. Il ouvre la bouche.
sa règle oblige aussi celui qui sonne à se taire|on cesse d’utiliser la cloche pour imposer le silence
Nino recommence à sonner et obtient le même silence.|Personne ne se coupe la parole, mais personne ne peut la prendre.""",
    "fable-noyer": """le soir|le jardinier
le fond du seau est percé|des animaux parlent et leurs actes invitent à réfléchir
elle rapporte la noix sans la garder|elle cherche une place pour partager sa récolte""",
    "lettre-neige": """ta chaise|les marques « ta », « ton » et « tu »
l’extérieur enneigé et l’intérieur lié au souvenir|elle oppose deux futurs possibles
Il est des attentes qui n’enferment personne.|pour que ton rire trouve où s’asseoir.""",
    "ticket-quai": """son grand-père|l’employée
respecter l’ordre de la file|ils attendent de savoir si le billet rendu est pour leur séance
les personnages expliquent chacun à quoi devrait servir une règle|l’employée doit encore confirmer la séance""",
    "atelier-ombre": """14|la lampe
une grille ouvre sur la cour|Émilie vérifie les fiches de paie.
la fiche d’Émilie est retrouvée dans la grille|le récit laisse hésiter entre une intervention humaine et une cause inexpliquée""",
    "presse-passerelle": """vendredi|11 h
des piétons peuvent traverser|une observation ponctuelle ne donne pas une règle d’accès
la note du service des travaux|faire croire que les vélos sont déjà admis""",
    "ville-oree": """le tramway|20
les palissades imposent un détour|la rapidité de nombreux trajets et la lenteur d’un trajet à pied
des personnes aident Amin à trouver la sortie|Une ville peut faciliter certains trajets et en ralentir d’autres.""",
    "autoportrait-carnet": """dans le placard de l’entrée|verts
ils retiennent des détails différents|la personne qui écrit raconte à la première personne un souvenir d’enfance
il conserve la disproportion qui traduit sa perception d’enfant|il compare son souvenir aux photos et interroge la distance""",
    "satire-file": """un sablier|dans la cour
la file a été déplacée hors du cadre|l’ironie
il faut un formulaire seulement pour demander le numéro de la file|on utilise un cadrage partiel pour afficher un succès""",
    "maree-atelier": """la plume d’un oiseau|une comparaison
les traces se remplissent d’eau et deviennent réfléchissantes|un changement progressif du bruit
Je me suis tu pour écouter diminuer la mer.|elle se retire « sans fermer la porte »""",
    "voix-imprimees": """sous une couverture|un grand sac vide
la notice de contexte|elle reste prudente même après le départ de la voisine
Élise interrompt son comptage au bruit de la porte.|une scène inventée fait imaginer un risque réel lié à la diffusion clandestine""",
    "cite-ombre": """2070|la rue de l’hôpital
le capteur mesure un point déjà protégé|un dispositif urbain futur qui répartit des minutes d’ombre
le système a protégé des jardins mais défavorise une rue|le conseil autorise un essai, sans changer les critères ailleurs""",
}
WRITING = [
    "la nouvelle heure de départ",
    "noter chaque date et sa source",
    "Son ombre rendrait un coin de la cour plus frais.",
    "il",
    "Le téléphone est resté dans le sac. Yanis n’a donc pas entendu l’appel.",
    "indiquer le but, décrire les étapes, puis présenter le résultat",
    "indiquer à quel moment le personnage hésite avant sa réplique",
    "Lors de l’averse de lundi, les voyageurs ont attendu sous le toit.",
    "parce qu’",
    "La visite devrait avoir lieu.",
    "les décisions, leurs raisons utiles et ce que les absents doivent faire",
    "un avis, un passage repéré et le lien entre les deux",
    "L’abri prend de la place, mais il protège les voyageurs de la pluie.",
    "Le portail était ouvert à 8 h. Il a peut-être été oublié la veille.",
    "les pronoms, les déterminants possessifs et les accords qui en dépendent",
    "annoncer l’objet, lister le matériel, puis donner les actions dans l’ordre",
    "Le courant peut être plus fort qu’il n’en a l’air.",
    "préciser le moment où le personnage change d’endroit",
    "deux colonnes, avec un titre de document et ses informations dans chaque colonne",
    "Pour le moment, la passerelle est ouverte aux piétons.",
    "Le gardien referma la fenêtre, mais le couloir résonna de nouveau.",
    "identifier la nature, la date et la source de chaque document",
    "Le relevé dans cette rue sous-estime le soleil, car le capteur est abrité.",
    "Je crois que les volets étaient verts, mais les photos ne le montrent pas.",
]
MODELS = {
    0: {"explicite", "formes"},
    1: {"inference", "formes", "sources"},
    2: {"preuves", "sources"},
}

audit=json.load(sys.stdin)
corpus={text["id"]:text for text in audit["corpus"]}
assert set(corpus)==set(READING)
counts=Counter()
observed=Counter()
writing=set()
for item in audit["items"]:
    model=item["model"]
    index=item["index"]
    answer=item["answer"]
    if "textId" not in item:
        assert answer==WRITING[index],item
        assert model in {"organiser","argumenter","reviser"},item
        writing.add(index)
    else:
        text=corpus[item["textId"]]
        level=item["level"]
        observed[text["id"],level,index]+=1
        assert item["grade"]==text["grade"]
        assert model in MODELS[level]
        assert answer==READING[text["id"]].splitlines()[level].split("|")[index],item
        assert any(item["evidence"] in paragraph for paragraph in text["lines"])
        assert re.search(r"[a-zà-ÿ]{3}",item["explanation"],re.I),item
        if model in {"preuves","sources"}:
            assert item["options"] and len(item["options"])>=2,item
    counts[model]+=1
assert set(observed)=={(key,level,index) for key in corpus for level in range(3) for index in range(2)}
assert all(n==1 for n in observed.values())
assert writing==set(range(len(WRITING)))
assert all(task["physical"] and task["splitSupport"] and "answer" not in task for task in audit["workshops"])
listening=[task for task in audit["workshops"] if task["key"].endswith("-ecoute")]
assert len(listening)==3
assert all(not any(line in " ".join(task["studentGuide"]) for line in task["model"]) for task in listening)
print(f"{sum(counts.values())} réponses sur {len(counts)} modèles réparties entre {len(observed)} tâches de lecture et 54 tâches d’écriture.")
print(f"{len(corpus)} supports de lecture, {len(audit['workshops'])} ateliers, {audit['testedSessions']} simulations, {audit['distinct']} signatures distinctes.")
