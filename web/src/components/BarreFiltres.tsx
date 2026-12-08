"use client";

import type { Cube, Filtres } from "@/lib/cube";
import { FILTRES_VIDES } from "@/lib/filtres";

interface Props {
  cube: Cube;
  filtres: Filtres;
  onChange: (f: Filtres) => void;
  /** La page Régions compare toutes les régions : on y masque ce filtre. */
  sansRegion?: boolean;
}

export default function BarreFiltres({ cube, filtres, onChange, sansRegion = false }: Props) {
  const basculerAnnee = (i: number) => {
    const annees = filtres.annees.includes(i) ? filtres.annees.filter((a) => a !== i) : [...filtres.annees, i];
    onChange({ ...filtres, annees: annees.length === cube.dims.annee.length ? [] : annees });
  };
  const actif = filtres.annees.length || filtres.regions.length || filtres.inclureSousSeuil;

  return (
    <div className="flex flex-col gap-4 rounded-md border border-trait bg-carte p-4 lg:flex-row lg:flex-wrap lg:items-end">
      <fieldset>
        <legend className="mb-1.5 text-xs font-medium tracking-wide text-gris uppercase">Années</legend>
        <div className="flex flex-wrap gap-1.5">
          {cube.dims.annee.map((a, i) => {
            const coche = filtres.annees.length === 0 || filtres.annees.includes(i);
            return (
              <button
                key={a}
                type="button"
                aria-pressed={filtres.annees.includes(i)}
                onClick={() => basculerAnnee(i)}
                className={`rounded border px-2.5 py-1 text-sm ${
                  filtres.annees.includes(i)
                    ? "border-encre bg-encre text-papier"
                    : coche
                      ? "border-trait bg-papier hover:border-encre"
                      : "border-trait text-gris"
                }`}
              >
                {a}
              </button>
            );
          })}
        </div>
      </fieldset>

      {!sansRegion && (
        <label className="flex flex-col text-sm">
          <span className="mb-1.5 text-xs font-medium tracking-wide text-gris uppercase">Région administrative</span>
          <select
            value={filtres.regions[0] ?? ""}
            onChange={(e) => onChange({ ...filtres, regions: e.target.value === "" ? [] : [Number(e.target.value)] })}
            className="min-w-56 rounded border border-trait bg-papier px-2 py-1.5"
          >
            <option value="">Tout le Québec</option>
            {cube.dims.region.slice(0, 17).map((r, i) => (
              <option key={r} value={i}>
                {r} ({String(i + 1).padStart(2, "0")})
              </option>
            ))}
          </select>
        </label>
      )}

      <label className="flex items-center gap-2 text-sm lg:pb-1.5">
        <input
          type="checkbox"
          checked={filtres.inclureSousSeuil}
          onChange={(e) => onChange({ ...filtres, inclureSousSeuil: e.target.checked })}
          className="size-4 accent-encre"
        />
        <span>
          Inclure les dommages sous le seuil de 2 000 $
          <span className="block text-xs text-gris">Exclus du bilan routier officiel</span>
        </span>
      </label>

      {actif ? (
        <button type="button" onClick={() => onChange(FILTRES_VIDES)} className="text-sm underline underline-offset-2 lg:ml-auto lg:pb-1.5">
          Réinitialiser
        </button>
      ) : null}
    </div>
  );
}
