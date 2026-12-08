import type { Cube, Filtres } from "./cube";
import { parFacette, totaux } from "./cube";

export interface Constat {
  facette: string;
  libelle: string;
  taux: number;
  ratio: number;
  accidents: number;
}

const NOMS: Record<string, string> = {
  genre: "Genre d'accident",
  usager: "Usager impliqué",
  vitesse: "Vitesse autorisée",
  eclairage: "Éclairage",
  environnement: "Secteur",
  meteo: "Météo",
  heure: "Heure",
  surface: "Chaussée",
};

const SYNONYMES: Record<string, string> = { Cycliste: "Vélo", Piéton: "Piéton" };

/**
 * Cherche, pour les filtres en cours, les situations où un accident a le plus
 * de chances d'être mortel ou grave par rapport à la moyenne.
 * Un seuil minimal d'accidents écarte les catégories trop petites pour conclure.
 */
export function constats(cube: Cube, f: Filtres, combien = 3, minimum = 150): Constat[] {
  const t = totaux(cube, f);
  if (!t.accidents || !t.mortelGrave) return [];
  const moyenne = (t.mortelGrave / t.accidents) * 100;
  const tous: Constat[] = [];
  for (const nom of Object.keys(NOMS)) {
    for (const b of parFacette(cube, nom, f)) {
      if (b.libelle === "Non précisé" || b.libelle === "Autre" || b.accidents < minimum) continue;
      tous.push({ facette: NOMS[nom], libelle: b.libelle, taux: b.taux, ratio: b.taux / moyenne, accidents: b.accidents });
    }
  }
  // Un seul constat par facette et par sujet, pour varier les angles :
  // « Piéton » existe à la fois comme usager et comme genre d'accident.
  const facettes = new Set<string>();
  const sujets = new Set<string>();
  const sujet = (l: string) => SYNONYMES[l] ?? l;
  return tous
    .sort((a, b) => b.ratio - a.ratio)
    .filter((c) => {
      if (facettes.has(c.facette) || sujets.has(sujet(c.libelle))) return false;
      facettes.add(c.facette);
      sujets.add(sujet(c.libelle));
      return true;
    })
    .slice(0, combien);
}
