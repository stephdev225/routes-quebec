"""Libellés officiels des codes du jeu « Rapports d'accident » de la SAAQ.

Source : documentation des variables publiée par la SAAQ sur Données Québec
(docs/rapports-accident-documentation.pdf). Une valeur vide dans le fichier
correspond à « Non précisé ».
"""

NON_PRECISE = "Non précisé"

MOIS = {
    "01": "Janvier", "02": "Février", "03": "Mars", "04": "Avril",
    "05": "Mai", "06": "Juin", "07": "Juillet", "08": "Août",
    "09": "Septembre", "10": "Octobre", "11": "Novembre", "12": "Décembre",
}

HEURE = {
    "00:00:00-03:59:00": "0 h à 4 h",
    "04:00:00-07:59:00": "4 h à 8 h",
    "08:00:00-11:59:00": "8 h à 12 h",
    "12:00:00-15:59:00": "12 h à 16 h",
    "16:00:00-19:59:00": "16 h à 20 h",
    "20:00:00-23:59:00": "20 h à 24 h",
}

JOUR = {"SEM": "Semaine", "FDS": "Fin de semaine"}

# Ordre de gravité décroissante. La dernière modalité est exclue du bilan routier.
GRAVITE = [
    "Mortel ou grave",
    "Léger",
    "Dommages matériels seulement",
    "Dommages matériels inférieurs au seuil de rapportage",
]
GRAVITE_HORS_BILAN = "Dommages matériels inférieurs au seuil de rapportage"

REGIONS = {
    "01": "Bas-Saint-Laurent",
    "02": "Saguenay–Lac-Saint-Jean",
    "03": "Capitale-Nationale",
    "04": "Mauricie",
    "05": "Estrie",
    "06": "Montréal",
    "07": "Outaouais",
    "08": "Abitibi-Témiscamingue",
    "09": "Côte-Nord",
    "10": "Nord-du-Québec",
    "11": "Gaspésie–Îles-de-la-Madeleine",
    "12": "Chaudière-Appalaches",
    "13": "Laval",
    "14": "Lanaudière",
    "15": "Laurentides",
    "16": "Montérégie",
    "17": "Centre-du-Québec",
}

VITESSE = {"<50": "Moins de 50", "50": "50", "60": "60", "70": "70",
           "80": "80", "90": "90", "100": "100"}

GENRE = {
    "véhicule": "Véhicule routier",
    "objet fixe": "Objet fixe",
    "sans collision": "Sans collision",
    "animal": "Animal",
    "piéton": "Piéton",
    "cycliste": "Cycliste",
    "autre": "Autre",
}

SURFACE = {
    "11": "Sèche", "12": "Mouillée", "13": "Accumulation d'eau",
    "14": "Sable, gravier", "15": "Gadoue, neige fondante", "16": "Enneigée",
    "17": "Neige durcie", "18": "Glacée", "19": "Boueuse", "20": "Huileuse",
    "99": "Autre",
}

ECLAIRAGE = {
    "1": "Jour et clarté",
    "2": "Jour et demi-obscurité",
    "3": "Nuit, chemin éclairé",
    "4": "Nuit, chemin non éclairé",
}

ENVIRONNEMENT = {
    "1": "Scolaire", "2": "Résidentiel", "3": "Affaires, commercial",
    "4": "Industriel", "5": "Rural", "6": "Forestier", "9": "Autre",
}

METEO = {
    "11": "Clair", "12": "Couvert", "13": "Brouillard, brume",
    "14": "Pluie, bruine", "15": "Averse", "16": "Vent fort",
    "17": "Neige, grêle", "18": "Poudrerie, tempête", "19": "Verglas",
    "99": "Autre",
}

LOCALISATION = {
    "12": "En intersection",
    "33": "Près d'une intersection",
    "34": "Entre intersections",
    "40": "Centre commercial",
    "69": "Pont, viaduc ou tunnel",
    "99": "Autre",
}

USAGERS = {
    "IND_PIETON": "Piéton",
    "IND_VELO": "Vélo",
    "IND_MOTO_CYCLO": "Moto ou cyclomoteur",
    "IND_VEH_LOURD": "Véhicule lourd",
}
