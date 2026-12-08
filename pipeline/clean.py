"""Nettoyage des rapports d'accident de la SAAQ.

Lit les CSV bruts de data/raw, corrige les défauts relevés au profilage
(Tabalyst) et retourne un tableau aux libellés lisibles.

Chaque correction est comptée dans un journal, publié ensuite sur le site
pour que le nettoyage reste vérifiable.
"""

from __future__ import annotations

import re
from collections import Counter
from pathlib import Path

import pandas as pd

from codes import (
    ECLAIRAGE, ENVIRONNEMENT, GENRE, GRAVITE, HEURE, JOUR, LOCALISATION,
    METEO, MOIS, NON_PRECISE, REGIONS, SURFACE, USAGERS, VITESSE,
)

RACINE = Path(__file__).resolve().parent.parent
DOSSIER_BRUT = RACINE / "data" / "raw"

COLONNES_ATTENDUES = [
    "AN", "NO_SEQ_COLL", "MS_ACCDN", "HR_ACCDN", "JR_SEMN_ACCDN", "GRAVITE",
    "NB_VICTIMES_TOTAL", "NB_VEH_IMPLIQUES_ACCDN", "REG_ADM", "VITESSE_AUTOR",
    "CD_GENRE_ACCDN", "CD_ETAT_SURFC", "CD_ECLRM", "CD_ENVRN_ACCDN",
    "CD_CATEG_ROUTE", "CD_ASPCT_ROUTE", "CD_LOCLN_ACCDN", "CD_CONFG_ROUTE",
    "CD_ZON_TRAVX_ROUTR", "CD_COND_METEO", "IND_AUTO_CAMION_LEGER",
    "IND_VEH_LOURD", "IND_MOTO_CYCLO", "IND_VELO", "IND_PIETON",
]

_CODE_REGION = re.compile(r"\((\d{2})\)\s*$")


def nettoyer_entete(nom: str) -> str:
    """Retire tabulations, guillemets et espaces parasites d'un nom de colonne.

    Exemple réel du fichier source : '\\t\\t\\t"REG_ADM"' devient 'REG_ADM'.
    """
    return nom.replace("\t", "").strip().strip('"').strip()


def code_region(valeur: str) -> str | None:
    """Extrait le code à deux chiffres de « Montréal (06) ».

    On se fie au code plutôt qu'au nom, car les noms avec tiret long
    (Saguenay–Lac-Saint-Jean) sont mal encodés dans la source.
    """
    m = _CODE_REGION.search(valeur or "")
    return m.group(1) if m else None


def lire_annee(chemin: Path, journal: Counter | None = None) -> pd.DataFrame:
    df = pd.read_csv(chemin, dtype=str, encoding="utf-8-sig",
                     keep_default_na=False)
    propres = [nettoyer_entete(c) for c in df.columns]
    if journal is not None:
        journal["En-têtes : tabulations parasites retirées des noms de colonnes"] += sum(
            a != b for a, b in zip(df.columns, propres))
    df.columns = propres
    manquantes = set(COLONNES_ATTENDUES) - set(df.columns)
    if manquantes:
        raise ValueError(f"{chemin.name} : colonnes absentes {sorted(manquantes)}")
    return df[COLONNES_ATTENDUES]


def _libelle(serie: pd.Series, table: dict[str, str], journal: Counter,
             nom: str) -> pd.Series:
    """Remplace les codes par leurs libellés. Vide ou inconnu : Non précisé."""
    propre = serie.str.strip()
    vides = propre.eq("")
    inconnus = ~vides & ~propre.isin(table.keys())
    journal[f"{nom} : valeurs vides converties en « Non précisé »"] += int(vides.sum())
    if inconnus.any():
        journal[f"{nom} : codes hors documentation"] += int(inconnus.sum())
    return propre.map(table).fillna(NON_PRECISE)


def nettoyer(df: pd.DataFrame, journal: Counter | None = None) -> pd.DataFrame:
    """Retourne un tableau propre, une ligne par accident."""
    journal = journal if journal is not None else Counter()
    out = pd.DataFrame()
    out["id"] = df["NO_SEQ_COLL"].str.replace(" ", "", regex=False)
    out["annee"] = df["AN"].astype(int)

    # Mois : déjà sur deux chiffres, mais on normalise par prudence.
    mois = df["MS_ACCDN"].str.strip().str.zfill(2)
    out["mois"] = mois.map(MOIS).fillna(NON_PRECISE)

    out["heure"] = _libelle(df["HR_ACCDN"], HEURE, journal, "Heure")
    out["jour"] = _libelle(df["JR_SEMN_ACCDN"], JOUR, journal, "Jour")

    grav = df["GRAVITE"].str.strip()
    inconnues = ~grav.isin(GRAVITE)
    if inconnues.any():
        raise ValueError(f"Gravité inattendue : {grav[inconnues].unique()[:5]}")
    out["gravite"] = grav

    # Victimes : la source plafonne à 9, qui veut dire « 3 ou plus ».
    vict = df["NB_VICTIMES_TOTAL"].str.strip()
    out["victimes_3_plus"] = vict.eq("9")
    journal["Victimes : code 9 (3 victimes ou plus) compté comme 3, minimum garanti"] += int(vict.eq("9").sum())
    out["victimes_min"] = vict.replace("9", "3").replace("", "0").astype(int)

    codes = df["REG_ADM"].map(code_region)
    journal["Région : nom ignoré, code (01 à 17) utilisé pour corriger l'encodage des tirets"] += int(
        df["REG_ADM"].str.contains("/-", regex=False).sum())
    journal["Région : valeurs vides converties en « Non précisé »"] += int(codes.isna().sum())
    out["region_code"] = codes.fillna("00")
    out["region"] = codes.map(REGIONS).fillna(NON_PRECISE)

    vit = df["VITESSE_AUTOR"]
    journal["Vitesse : espaces en tête retirés (ex. « 90 » précédé d'une espace)"] += int(
        (vit != vit.str.strip()).sum())
    out["vitesse"] = _libelle(vit, VITESSE, journal, "Vitesse")

    out["genre"] = _libelle(df["CD_GENRE_ACCDN"], GENRE, journal, "Genre d'accident")
    out["surface"] = _libelle(df["CD_ETAT_SURFC"], SURFACE, journal, "Surface")
    out["eclairage"] = _libelle(df["CD_ECLRM"], ECLAIRAGE, journal, "Éclairage")
    out["environnement"] = _libelle(df["CD_ENVRN_ACCDN"], ENVIRONNEMENT, journal, "Environnement")
    out["meteo"] = _libelle(df["CD_COND_METEO"], METEO, journal, "Météo")
    out["localisation"] = _libelle(df["CD_LOCLN_ACCDN"], LOCALISATION, journal, "Localisation")

    for col, nom in USAGERS.items():
        out[col] = df[col].str.strip().eq("O")

    doublons = out["id"].duplicated()
    if doublons.any():
        journal["Doublons d'identifiant retirés"] += int(doublons.sum())
        out = out[~doublons]
    return out.reset_index(drop=True)


def charger_tout(dossier: Path = DOSSIER_BRUT) -> tuple[pd.DataFrame, Counter, dict[int, int]]:
    journal: Counter = Counter()
    morceaux, lignes = [], {}
    for chemin in sorted(dossier.glob("Rapport_Accident_*.csv")):
        brut = lire_annee(chemin, journal)
        lignes[int(chemin.stem[-4:])] = len(brut)
        morceaux.append(nettoyer(brut, journal))
    if not morceaux:
        raise FileNotFoundError(f"Aucun fichier Rapport_Accident_*.csv dans {dossier}")
    return pd.concat(morceaux, ignore_index=True), journal, lignes


if __name__ == "__main__":
    df, journal, lignes = charger_tout()
    print(df.shape)
    for k, v in journal.items():
        print(f"{v:>8}  {k}")
