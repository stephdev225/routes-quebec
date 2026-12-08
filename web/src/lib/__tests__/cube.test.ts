import { describe, expect, it } from "vitest";
import { garde, parAnnee, parFacette, totaux, type Cube } from "../cube";
import { ecrireFiltres, FILTRES_VIDES, lireFiltres } from "../filtres";
import { unSur } from "../format";

// Mini-cube : 2 années, 2 régions, 4 gravités, une facette « meteo » à 2 valeurs.
const cube: Cube = {
  dims: {
    annee: [2021, 2022],
    region: ["Capitale-Nationale", "Montréal"],
    gravite: ["Mortel ou grave", "Léger", "Dommages matériels seulement", "Sous le seuil"],
    meteo: ["Clair", "Neige"],
  },
  base: [
    [0, 0, 0, 2, 3, 0],
    [0, 0, 2, 98, 0, 0],
    [1, 1, 0, 5, 6, 1],
    [1, 1, 1, 45, 50, 0],
    [1, 1, 3, 1000, 0, 0],
  ],
  facettes: {
    meteo: [
      [0, 0, 0, 0, 2],
      [0, 0, 2, 1, 98],
      [1, 1, 0, 0, 5],
      [1, 1, 1, 1, 45],
      [1, 1, 3, 1, 1000],
    ],
  },
  meta: { genere_le: "", accidents: 0, source: "", licence: "", url: "" },
};

describe("filtrage", () => {
  it("exclut les dommages sous le seuil par défaut", () => {
    expect(garde([1, 1, 3, 1000], FILTRES_VIDES)).toBe(false);
    expect(garde([1, 1, 3, 1000], { ...FILTRES_VIDES, inclureSousSeuil: true })).toBe(true);
  });

  it("additionne le bilan routier", () => {
    const t = totaux(cube, FILTRES_VIDES);
    expect(t.accidents).toBe(150);
    expect(t.mortelGrave).toBe(7);
    expect(t.leger).toBe(45);
    expect(t.victimesMin).toBe(59);
  });

  it("filtre par région", () => {
    expect(totaux(cube, { ...FILTRES_VIDES, regions: [0] }).accidents).toBe(100);
  });
});

describe("répartitions", () => {
  it("calcule la part mortelle ou grave par catégorie", () => {
    const [clair, neige] = parFacette(cube, "meteo", FILTRES_VIDES);
    expect(clair.accidents).toBe(7);
    expect(clair.taux).toBeCloseTo(100);
    expect(neige.accidents).toBe(143);
    expect(neige.taux).toBe(0);
  });

  it("ignore le filtre d'années pour l'évolution annuelle", () => {
    const annees = parAnnee(cube, { ...FILTRES_VIDES, annees: [0] });
    expect(annees.map((a) => a.accidents)).toEqual([100, 50]);
  });
});

describe("URL", () => {
  it("fait l'aller-retour des filtres", () => {
    const f = { annees: [1], regions: [0], inclureSousSeuil: true };
    const url = ecrireFiltres(f, cube);
    expect(url).toBe("?annees=2022&regions=01&seuil=1");
    expect(lireFiltres(new URLSearchParams(url), cube)).toEqual(f);
  });

  it("ignore les valeurs invalides", () => {
    expect(lireFiltres(new URLSearchParams("annees=1999&regions=99"), cube)).toEqual(FILTRES_VIDES);
  });
});

describe("format", () => {
  it("exprime un taux en « 1 sur N »", () => {
    expect(unSur(2)).toBe("1 sur 50");
  });
});
