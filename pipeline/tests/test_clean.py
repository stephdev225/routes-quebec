"""Tests du nettoyage, sur un petit échantillon fabriqué à la main."""

import sys
from collections import Counter
from pathlib import Path

import pandas as pd
import pytest

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

from clean import COLONNES_ATTENDUES, code_region, nettoyer, nettoyer_entete  # noqa: E402


def ligne(**kw):
    base = {c: "" for c in COLONNES_ATTENDUES}
    base.update({
        "AN": "2022", "NO_SEQ_COLL": "2022 _ 1", "MS_ACCDN": "03",
        "HR_ACCDN": "16:00:00-19:59:00", "JR_SEMN_ACCDN": "SEM",
        "GRAVITE": "Léger", "NB_VICTIMES_TOTAL": "1",
        "NB_VEH_IMPLIQUES_ACCDN": "2", "REG_ADM": "Capitale-Nationale (03)",
        "VITESSE_AUTOR": " 50", "CD_GENRE_ACCDN": "véhicule",
        "CD_ETAT_SURFC": "11", "CD_ECLRM": "1", "CD_ENVRN_ACCDN": "3",
        "CD_COND_METEO": "11", "CD_LOCLN_ACCDN": "12",
        "IND_AUTO_CAMION_LEGER": "O", "IND_VEH_LOURD": "N",
        "IND_MOTO_CYCLO": "N", "IND_VELO": "N", "IND_PIETON": "N",
    })
    base.update(kw)
    return base


def test_entete_avec_tabulations():
    assert nettoyer_entete('\t\t\t"REG_ADM"') == "REG_ADM"
    assert nettoyer_entete("AN") == "AN"


@pytest.mark.parametrize("brut, attendu", [
    ("Montréal (06)", "06"),
    ("Saguenay/-Lac-Saint-Jean (02)", "02"),
    ("", None),
])
def test_code_region(brut, attendu):
    assert code_region(brut) == attendu


def test_region_mal_encodee_retrouve_son_nom():
    df = nettoyer(pd.DataFrame([ligne(REG_ADM="Gaspésie/-Îles-de-la-Madeleine (11)")]))
    assert df.loc[0, "region"] == "Gaspésie–Îles-de-la-Madeleine"


def test_vitesse_espace_en_tete():
    j = Counter()
    df = nettoyer(pd.DataFrame([ligne(VITESSE_AUTOR=" 90")]), j)
    assert df.loc[0, "vitesse"] == "90"


def test_vides_deviennent_non_precise():
    df = nettoyer(pd.DataFrame([ligne(CD_COND_METEO="", HR_ACCDN="")]))
    assert df.loc[0, "meteo"] == "Non précisé"
    assert df.loc[0, "heure"] == "Non précisé"


def test_code_9_victimes_compte_comme_minimum_3():
    df = nettoyer(pd.DataFrame([ligne(NB_VICTIMES_TOTAL="9")]))
    assert df.loc[0, "victimes_min"] == 3
    assert bool(df.loc[0, "victimes_3_plus"]) is True


def test_gravite_inconnue_refusee():
    with pytest.raises(ValueError):
        nettoyer(pd.DataFrame([ligne(GRAVITE="Catastrophique")]))


def test_doublons_retires():
    j = Counter()
    df = nettoyer(pd.DataFrame([ligne(), ligne()]), j)
    assert len(df) == 1
    assert j["Doublons d'identifiant retirés"] == 1
