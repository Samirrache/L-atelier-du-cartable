"""Relecture du 29 décembre 2026. A = attendus annuels, R = repères, pages PDF à partir de 1.
Les renvois indiquent une preuve existante dans la même classe, jamais une acquisition supplémentaire.
"""
decisions = {}


def decide(refs, grades, pages, reason, link="", mode=""):
    for grade in grades:
        for ref in refs.split():
            code = grade + "e-O-" + ref
            assert code not in decisions
            assert mode in ("", "Partiel", "Accompagné", "Non outillé")
            assert bool(link) == (mode in ("Partiel", "Accompagné"))
            decisions[code] = (pages, reason, link, mode)


# Les notions d'une autre colonne ne suffisent pas à placer un attendu entier.
decide("131.17", "4", "A3 R4", "La simplification ne suffit pas. L’exigence d’irréductibilité figure en 3e.")
decide("131.32 131.33 132.03", "4", "A4 R5–6", "Le premier degré et la distributivité simple ne suffisent pas. Produit nul et différence de carrés relèvent de la colonne de 3e.")
decide("134.19", "43", "R9", "La construction de la formule par découpage est antérieure. Calculer une aire ou programmer son calcul ne valide pas cette preuve.")
decide("134.22", "43", "R9", "La correspondance volume–contenance figure en amont. Une conversion de grandeurs composées ne suffit pas à la replacer.")
decide("134.35", "43", "R8–9", "Le rapport de réduction est mobilisé, mais la lecture spécifique d’une carte n’est pas identifiée dans cette colonne.")
decide("135.15", "4", "A9 R10", "Appui sur les coordonnées du pavé et le passage perspective–patron. Observer la réalisation.", "135.25", "Partiel")
decide("135.15", "3", "A8 R10", "Représentations des solides et sections planes. Observer les vues choisies.", "135.25", "Partiel")
decide("135.16", "4", "A9–10 R11", "Raisonnement sur les configurations emboîtées. Faire justifier les hypothèses de la réciproque.", "136.04", "Accompagné")
decide("135.16", "3", "A8–9 R11", "Preuve sur une configuration croisée. Vérifier les alignements, l’ordre et les rapports.", "135.40", "Accompagné")
decide("135.19", "3", "A8 R10", "Le vocabulaire à trois coordonnées est explicite en 4e. La sphère en 3e ne reconduit pas ce placement.")
decide("135.20", "4", "A9 R10", "Le pavé de 4e ne prouve pas le repérage sur la sphère, explicite en 3e.")
decide("135.27", "4", "A9–10 R10", "L’usage dynamique pour une figure plane ne suffit pas pour le travail logiciel sur les solides.")
decide("135.27", "3", "R10", "Le logiciel est explicitement requis pour visualiser solides et sections. Le dessin du globe et de la section sur papier ne vérifie pas cette manipulation.", mode="Non outillé")
decide("135.38", "4", "A9 R11", "Les triangles égaux et la configuration emboîtée ne suffisent pas pour les triangles semblables de 3e.")
decide("135.45", "43", "R11–12", "Une figure à construire ne fixe pas à elle seule une progression annuelle de rédaction ou d’exécution d’un protocole.")
for grade, p, q, stats, functions in [
    ("4", "A5", "A6", "Diagramme circulaire et médiane", "Formule et graphique de dépendance entre deux grandeurs, sans imposer f(x)"),
    ("3", "A4", "A5", "Histogramme et étendue", "Tableau, graphique, images et antécédents")]:
    decide("132.17", grade, p+" R7", stats+". Contrôler aussi les choix de représentation.", "132.28", "Partiel")
    decide("132.18", grade, p+" R7", ("Événements contraires" if grade=="4" else "Dénombrement et simulation")+". Expliquer le modèle de hasard.", "132.41", "Partiel")
    decide("132.19", grade, q+" R8", ("Quatrième proportionnelle" if grade=="4" else "Modèle linéaire et relation de proportionnalité")+". Discuter les limites en géométrie.", "133.21" if grade=="4" else "133.43", "Partiel")
    decide("132.20", grade, q+" R8", functions+". Faire expliciter le domaine.", "133.38", "Partiel")
decide("132.25", "4", "A5 R7", "La médiane relève de la position. La dispersion par l’étendue est explicitée en 3e.")
decide("132.44", "4", "A5 R7", "Les événements contraires ne démontrent pas la stabilisation des fréquences étudiée en 3e.")
decide("133.04", "4", "A6 R8", "Une quatrième proportionnelle ne prouve pas le lien taux–coefficient multiplicateur précisé en 3e.")
decide("133.05 133.22", "4", "A6 R8", "Le ratio et le partage en parts proportionnelles figurent au BO p. 133. La quatrième proportionnelle ne fixe pas leur année.")
decide("133.05 133.22", "3", "A5 R8", "Le BO p. 133 mentionne le ratio. Un coefficient multiplicateur ou une fonction linéaire ne place pas le partage selon un ratio.")
decide("133.32 133.35 133.36 133.41 133.42 133.43 133.48", "4", "A6 R8", "La dépendance graphique de 4e ne justifie pas le formalisme fonctionnel, les familles linéaire et affine ou leur modélisation explicite de 3e.")

decide("13.02", "4", "A2 R2", "Visée, organisation et implicite d’un reportage. Restitution avec un adulte, à élargir à des discours longs.", "13.12", "Accompagné")
decide("13.02", "3", "A2 R2", "Hiérarchisation et explication de l’implicite. Distinguer fait et recommandation à l’écoute, à élargir à des discours longs.", "13.12", "Accompagné")
decide("13.55", "4", "A2 R3", "Participer ne vaut pas animer ni arbitrer. Ces deux rôles sont explicités en 3e.")
for grade, end in [("4","9"),("3","8")]:
    decide("21.24", grade, "A5–"+end+" R6–7", "Révision de l’écrit et vigilance linguistique attestées. Le transfert autonome à l’oral reste à examiner.", "19.01", "Partiel")
    decide("21.27", grade, "A6–7 R10–11", "Accords du groupe, conjugaison et orthographe du lexique appris. Vérifier les mots courants en rédaction.", "23.25 24.22 24.47", "Partiel")
    decide("21.32", grade, "A6 R8", "Transposition d’un oral en écrit scolaire. Faire expliciter les changements syntaxiques dans la reformulation.", "21.34", "Accompagné")
    decide("21.40", grade, "R8", "Liaison et élision relèvent de la première colonne. La transposition d’énoncés en 4e ou 3e ne les annualise pas.")
    decide("21.43", grade, "A6 R8", "Passage à un niveau de langue adapté à l’oral scolaire et au compte rendu. Expliquer les écarts.", "25.72", "Partiel")
    decide("22.15", grade, "R8", "Le couple COD et COI pronominaux apparaît en amont. Une occurrence du COD ne replace pas cet approfondissement complet.")
    decide("23.48", grade, "A6–7 R10–11", "L’étude des temps ou des accords ne désigne pas explicitement les verbes pronominaux comme objet annuel autonome.")
    decide("25.70", grade, "A"+end+" R13", "Variation selon le contexte et le moyen de communication. Comparer les effets du registre.", "25.72", "Partiel")
    decide("26.04", grade, "A4–5 R6–7", "Réemploi des caractéristiques de genres lus dans une production à relire.", "19.51", "Accompagné")
decide("22.09 22.11", "4", "A6 R8", "Repérage des constituants dans une phrase longue. Observer la hiérarchie et les manipulations.", "21.26", "Partiel")
decide("22.23 23.34", "4", "A6–7 R8–10", "Le repérage de l’apposition ne prouve ni l’attribut du COD ni la maîtrise de l’accord en apposition, précisés en 3e.")
decide("22.24", "4", "A6 R8", "Le portrait mobilise épithète et complément du nom. L’apposition seule ne les travaille pas spécifiquement.", mode="Non outillé")
decide("22.29", "4", "A6 R9", "Consolidation explicite des classes, limitée ici aux pronoms, prépositions, adverbes et conjonctions.", "22.28", "Partiel")
decide("22.38", "4", "A6 R9", "La progression répartit déterminants, degrés et pronoms. L’identification de pronoms isolés ne vérifie pas la distinction complète.")
decide("22.45", "4", "R9", "Consolidation des types et formes déjà abordés. Le passif est travaillé, la typologie complète reste à observer.", "26.19", "Partiel")
decide("23.02 23.06", "4", "A6 R9", "Structure complexe et relations entre propositions explicites. Le classement simple ou complexe reste à vérifier en transfert.", "23.03", "Partiel")
decide("26.06", "4", "A9 R13", "Changement de situation de communication, de lieu, d’époque et de locuteurs. Observer les repères conservés ou déplacés.", "21.34", "Accompagné")
decide("21.26 22.09 22.11", "3", "A6 R8–9", "L’analyse de l’enchâssement et de l’attribut du COD ne reconduit pas séparément tous les constituants de la phrase simple.")
decide("22.13 22.17", "3", "A6–7 R8", "Sujet éloigné et compléments circonstanciels font l’objet de repères antérieurs. Les accords complexes ou les subordonnées ne suffisent pas ici.")
decide("22.20", "3", "A8 R13", "Valeur sémantique de la forme impersonnelle explicitée. Vérifier cette valeur et non le seul changement de voix.", mode="Non outillé")
decide("22.24", "3", "A6 R8", "L’étude de l’attribut et de la relative ne replace pas le couple épithète et complément du nom.")
decide("22.28 22.29 22.38", "3", "A6 R9", "Le travail ciblé sur le relatif et les autres pronoms ne fixe pas la révision de la taxonomie entière ni la distinction de toutes les séries.")
decide("22.45 23.02 23.06", "3", "A6 R9", "L’analyse approfondie des subordonnées ne place pas à nouveau la typologie élémentaire des phrases et de leurs relations.")
decide("23.03", "3", "A6 R9", "Analyse logique de plusieurs subordonnées et de leur fonction. Revoir l’analogie avec la phrase simple.", "23.08", "Partiel")
decide("24.48", "3", "A7 R11", "Préfixes rares et étymons sont attestés. La formulation sur les automatismes par analogie est propre à une étape antérieure.")
decide("26.06", "3", "A8 R13", "Situations d’énonciation imbriquées. Observer la réécriture des paroles et la conservation des points de vue.", "26.14", "Accompagné")
assert len(decisions)==91


def review(rows):
    assert set(decisions)=={r[1] for r in rows}
    for r in rows:
        pages,reason,refs,state = decisions[r[1]]
        status = "Levée sur composante annuelle" if state else "Maintenue"
        condition = ("Visa du périmètre et vérification de l’appui en classe." if refs else
                     "Établir une activité spécifique avec preuve observable." if state else r[-2])
        r.extend([status,pages,reason," / ".join(r[3]+"-O-"+ref for ref in refs.split()),state or "Suspendu",
                  condition+" Revoir sous le nouveau texte à la rentrée "+("2027." if r[3]=="4e" else "2028.")])
