/**
 * Lecture et agrégation du « cube » produit par pipeline/aggregate.py.
 *
 * Chaque ligne d'une facette est [annee, region, gravite, valeur, compte],
 * où les quatre premiers éléments sont des index dans `dims`.
 * Filtrer revient à garder les lignes dont les index sont sélectionnés,
 * puis à additionner les comptes. Tout est pur et testable.
 */

export type Ligne = number[];

export interface Cube {
  dims: {
    annee: number[];
    region: string[];
    gravite: string[];
    [facette: string]: (string | number)[];
  };
  /** [annee, region, gravite, accidents, victimes_min, accidents_3_victimes_plus] */
  base: Ligne[];
  facettes: Record<string, Ligne[]>;
  meta: { genere_le: string; accidents: number; source: string; licence: string; url: string };
}

export interface Filtres {
  annees: number[]; // index dans dims.annee ; vide = toutes
  regions: number[]; // index dans dims.region ; vide = toutes
  inclureSousSeuil: boolean;
}

/** Index de la gravité « Mortel ou grave » (premier dans l'ordre officiel). */
export const MORTEL_GRAVE = 0;
/** Index de la gravité exclue du bilan routier officiel. */
export const SOUS_SEUIL = 3;

export function garde(l: Ligne, f: Filtres): boolean {
  if (f.annees.length && !f.annees.includes(l[0])) return false;
  if (f.regions.length && !f.regions.includes(l[1])) return false;
  if (!f.inclureSousSeuil && l[2] === SOUS_SEUIL) return false;
  return true;
}

export interface Totaux {
  accidents: number;
  mortelGrave: number;
  leger: number;
  materiel: number;
  victimesMin: number;
}

export function totaux(cube: Cube, f: Filtres): Totaux {
  const t: Totaux = { accidents: 0, mortelGrave: 0, leger: 0, materiel: 0, victimesMin: 0 };
  for (const l of cube.base) {
    if (!garde(l, f)) continue;
    t.accidents += l[3];
    t.victimesMin += l[4];
    if (l[2] === 0) t.mortelGrave += l[3];
    else if (l[2] === 1) t.leger += l[3];
    else t.materiel += l[3];
  }
  return t;
}

export interface Barre {
  libelle: string;
  accidents: number;
  mortelGrave: number;
  /** Part des accidents « mortel ou grave », en %. */
  taux: number;
}

function versBarres(libelles: (string | number)[], acc: number[], mg: number[]): Barre[] {
  return libelles.map((lib, i) => ({
    libelle: String(lib),
    accidents: acc[i],
    mortelGrave: mg[i],
    taux: acc[i] ? (mg[i] / acc[i]) * 100 : 0,
  }));
}

/** Répartition selon une facette (mois, météo, vitesse...). */
export function parFacette(cube: Cube, nom: string, f: Filtres): Barre[] {
  const libelles = cube.dims[nom];
  const acc = new Array(libelles.length).fill(0);
  const mg = new Array(libelles.length).fill(0);
  for (const l of cube.facettes[nom]) {
    if (!garde(l, f)) continue;
    acc[l[3]] += l[4];
    if (l[2] === MORTEL_GRAVE) mg[l[3]] += l[4];
  }
  return versBarres(libelles, acc, mg);
}

/** Évolution annuelle : ignore le filtre d'années, garde les autres. */
export function parAnnee(cube: Cube, f: Filtres): Barre[] {
  const n = cube.dims.annee.length;
  const acc = new Array(n).fill(0);
  const mg = new Array(n).fill(0);
  const sansAnnee = { ...f, annees: [] };
  for (const l of cube.base) {
    if (!garde(l, sansAnnee)) continue;
    acc[l[0]] += l[3];
    if (l[2] === MORTEL_GRAVE) mg[l[0]] += l[3];
  }
  return versBarres(cube.dims.annee, acc, mg);
}

/** Classement des régions : ignore le filtre de régions, garde les autres. */
export function parRegion(cube: Cube, f: Filtres): Barre[] {
  const n = cube.dims.region.length;
  const acc = new Array(n).fill(0);
  const mg = new Array(n).fill(0);
  const sansRegion = { ...f, regions: [] };
  for (const l of cube.base) {
    if (!garde(l, sansRegion)) continue;
    acc[l[1]] += l[3];
    if (l[2] === MORTEL_GRAVE) mg[l[1]] += l[3];
  }
  return versBarres(cube.dims.region, acc, mg);
}

/** Grille heure × type de jour : [heure][jour] = accidents. */
export function grilleHoraire(cube: Cube, f: Filtres): { acc: number[][]; mg: number[][] } {
  const H = cube.dims.heure.length;
  const J = cube.dims.jour.length;
  const acc = Array.from({ length: H }, () => new Array(J).fill(0));
  const mg = Array.from({ length: H }, () => new Array(J).fill(0));
  for (const l of cube.facettes.heure_jour) {
    if (!garde(l, f)) continue;
    acc[l[3]][l[4]] += l[5];
    if (l[2] === MORTEL_GRAVE) mg[l[3]][l[4]] += l[5];
  }
  return { acc, mg };
}
