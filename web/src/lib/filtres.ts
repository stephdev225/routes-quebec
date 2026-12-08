import type { Cube, Filtres } from "./cube";

/**
 * Les filtres vivent dans l'URL (?annees=2021,2022&regions=03&seuil=1)
 * pour qu'une vue précise puisse être partagée par simple lien.
 * Les régions utilisent leur code officiel (01 à 17).
 */

export const FILTRES_VIDES: Filtres = { annees: [], regions: [], inclureSousSeuil: false };

export function lireFiltres(params: URLSearchParams, cube: Cube): Filtres {
  const annees = (params.get("annees") ?? "")
    .split(",")
    .map((a) => cube.dims.annee.indexOf(Number(a)))
    .filter((i) => i >= 0);
  const regions = (params.get("regions") ?? "")
    .split(",")
    .map((c) => Number(c) - 1)
    .filter((i) => Number.isInteger(i) && i >= 0 && i < 17);
  return { annees, regions, inclureSousSeuil: params.get("seuil") === "1" };
}

export function ecrireFiltres(f: Filtres, cube: Cube): string {
  const p = new URLSearchParams();
  if (f.annees.length) p.set("annees", f.annees.map((i) => cube.dims.annee[i]).sort().join(","));
  if (f.regions.length)
    p.set("regions", f.regions.map((i) => String(i + 1).padStart(2, "0")).sort().join(","));
  if (f.inclureSousSeuil) p.set("seuil", "1");
  const s = p.toString();
  return s ? `?${s}` : "";
}
