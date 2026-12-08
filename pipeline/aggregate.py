"""Produit les fichiers de données légers consommés par le site.

Le site ne charge jamais les ~110 Mo de CSV bruts. On précalcule un « cube »
de comptes par année × région × gravité × dimension, que le navigateur
filtre et additionne en quelques millisecondes.

Usage : python aggregate.py   (depuis le dossier pipeline/)
"""

from __future__ import annotations

import json
from datetime import date
from pathlib import Path

import pandas as pd

from clean import RACINE, charger_tout
from codes import (
    ECLAIRAGE, ENVIRONNEMENT, GENRE, GRAVITE, HEURE, JOUR, LOCALISATION,
    METEO, MOIS, NON_PRECISE, REGIONS, SURFACE, USAGERS, VITESSE,
)

SORTIE = RACINE / "web" / "public" / "data"
PROFILS = RACINE / "data" / "profils"

# Dimension -> ordre d'affichage (l'ordre de la documentation officielle).
FACETTES = {
    "mois": list(MOIS.values()),
    "heure": list(HEURE.values()),
    "jour": list(JOUR.values()),
    "vitesse": list(VITESSE.values()),
    "genre": list(GENRE.values()),
    "surface": list(SURFACE.values()),
    "eclairage": list(ECLAIRAGE.values()),
    "environnement": list(ENVIRONNEMENT.values()),
    "meteo": list(METEO.values()),
    "localisation": list(LOCALISATION.values()),
}


def _ordre(valeurs: list[str]) -> list[str]:
    return valeurs + [NON_PRECISE]


def construire_cube(df: pd.DataFrame) -> dict:
    annees = sorted(int(a) for a in df["annee"].unique())
    regions = list(REGIONS.values()) + [NON_PRECISE]
    dims = {"annee": annees, "region": regions, "gravite": GRAVITE}
    idx = {
        "annee": {a: i for i, a in enumerate(annees)},
        "region": {r: i for i, r in enumerate(regions)},
        "gravite": {g: i for i, g in enumerate(GRAVITE)},
    }
    cle = ["annee", "region", "gravite"]
    codes = df[cle].copy()
    for c in cle:
        codes[c] = df[c].map(idx[c])

    base = (
        codes.assign(n=1, v=df["victimes_min"], v3=df["victimes_3_plus"].astype(int))
        .groupby(cle, as_index=False)[["n", "v", "v3"]].sum()
    )

    facettes = {}
    for nom, ordre in FACETTES.items():
        ordre = _ordre(ordre)
        dims[nom] = ordre
        pos = {v: i for i, v in enumerate(ordre)}
        f = codes.assign(d=df[nom].map(pos), n=1)
        if f["d"].isna().any():
            raise ValueError(f"{nom} : libellé absent de l'ordre {f[f['d'].isna()].head()}")
        g = f.groupby(cle + ["d"], as_index=False)["n"].sum()
        facettes[nom] = g.astype(int).values.tolist()

    # Heure × type de jour, pour la grille horaire.
    h = {v: i for i, v in enumerate(dims["heure"])}
    j = {v: i for i, v in enumerate(dims["jour"])}
    hj = codes.assign(h=df["heure"].map(h), j=df["jour"].map(j), n=1)
    facettes["heure_jour"] = (
        hj.groupby(cle + ["h", "j"], as_index=False)["n"].sum().astype(int).values.tolist()
    )

    # Usagers vulnérables : indicateurs non exclusifs, un compte par indicateur.
    dims["usager"] = list(USAGERS.values())
    lignes = []
    for i, col in enumerate(USAGERS):
        sel = codes[df[col]]
        g = sel.groupby(cle, as_index=False).size()
        g.insert(3, "d", i)
        lignes += g.astype(int).values.tolist()
    facettes["usager"] = lignes

    return {
        "dims": dims,
        "base": base.astype(int).values.tolist(),
        "facettes": facettes,
    }


def resume_profils(lignes: dict[int, int]) -> list[dict]:
    """Extrait des profils Tabalyst les constats utiles, colonne par colonne."""
    sortie = []
    for annee, n in sorted(lignes.items()):
        p = json.loads((PROFILS / f"Rapport_Accident_{annee}.json").read_text())
        entetes = p["source"]["csv"]["header"]
        nom = {f"column_{i + 1}": h for i, h in enumerate(entetes)}
        constats = []
        for it in p["observations"]["items"]:
            if it["status"] not in ("candidate_anomaly", "confirmed_issue", "informational"):
                continue
            brut = nom.get(it.get("field"), it.get("field"))
            constats.append({
                "regle": it["rule"],
                "statut": it["status"],
                "colonne": brut.replace("\t", "").strip('"'),
                "entete_brut": brut,
                "compte": it.get("count"),
                "sur": it.get("of"),
            })
        sortie.append({
            "annee": annee,
            "lignes": n,
            "version_tabalyst": p["engine"]["version"] if isinstance(p.get("engine"), dict) else None,
            "entetes_avec_tabulation": [h for h in entetes if "\t" in h],
            "doublons": p["source"]["shape"]["duplicate_records"],
            "cellules_vides": p["source"]["shape"]["missing_cells"],
            "cellules": p["source"]["shape"]["cells"],
            "constats": constats,
        })
    return sortie


def main() -> None:
    df, journal, lignes = charger_tout()
    SORTIE.mkdir(parents=True, exist_ok=True)
    cube = construire_cube(df)
    cube["meta"] = {
        "genere_le": date.today().isoformat(),
        "accidents": int(len(df)),
        "source": "Société de l'assurance automobile du Québec (SAAQ), Rapports d'accident, Données Québec",
        "licence": "CC BY 4.0",
        "url": "https://www.donneesquebec.ca/recherche/dataset/rapports-d-accident",
    }
    (SORTIE / "cube.json").write_text(json.dumps(cube, ensure_ascii=False, separators=(",", ":")))

    qualite = {
        "journal": [{"correction": k, "lignes": v} for k, v in journal.items() if v],
        "profils": resume_profils(lignes) if PROFILS.exists() else [],
    }
    (SORTIE / "qualite.json").write_text(json.dumps(qualite, ensure_ascii=False, indent=1))
    for f in SORTIE.iterdir():
        print(f"{f.name:<14} {f.stat().st_size / 1024:8.1f} Ko")


if __name__ == "__main__":
    main()
