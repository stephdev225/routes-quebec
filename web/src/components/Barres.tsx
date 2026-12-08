import type { Barre } from "@/lib/cube";
import { nombre, pourcent } from "@/lib/format";

export type Mode = "volume" | "gravite";

interface Props {
  barres: Barre[];
  mode: Mode;
  /** Masque « Non précisé » et les catégories vides. */
  masquerInconnu?: boolean;
  trier?: boolean;
  /** Taux moyen, tracé en repère quand on affiche la gravité. */
  moyenne?: number;
}

/**
 * Barres horizontales accessibles. En mode « gravite », la longueur suit la
 * part d'accidents mortels ou graves, ce qui fait souvent apparaître un tout
 * autre classement que le volume.
 */
export default function Barres({ barres, mode, masquerInconnu = true, trier = false, moyenne }: Props) {
  let lignes = barres.filter((b) => b.accidents > 0 && !(masquerInconnu && b.libelle === "Non précisé"));
  if (trier) lignes = [...lignes].sort((a, b) => (mode === "volume" ? b.accidents - a.accidents : b.taux - a.taux));
  const valeur = (b: Barre) => (mode === "volume" ? b.accidents : b.taux);
  const max = Math.max(...lignes.map(valeur), mode === "gravite" ? (moyenne ?? 0) : 0, 1e-9);

  if (!lignes.length) return <p className="text-sm text-gris">Aucun accident pour ces filtres.</p>;

  return (
    <ul className="relative space-y-2.5">
      {lignes.map((b) => {
        const largeur = (valeur(b) / max) * 100;
        return (
          <li key={b.libelle} className="grid grid-cols-[minmax(0,9.5rem)_1fr] items-center gap-3 text-sm sm:grid-cols-[minmax(0,12rem)_1fr]">
            <span className="truncate text-gris" title={b.libelle}>
              {b.libelle}
            </span>
            <span className="flex items-center gap-2">
              <span className="relative h-5 flex-1">
                <span
                  className={`barre absolute inset-y-0 left-0 rounded-sm ${mode === "volume" ? "bg-petrole" : "bg-signal"}`}
                  style={{ width: `${Math.max(largeur, 0.6)}%` }}
                />
                {mode === "gravite" && moyenne !== undefined && (
                  <span
                    aria-hidden
                    className="absolute -inset-y-1 w-px bg-encre/60"
                    style={{ left: `${(moyenne / max) * 100}%` }}
                  />
                )}
              </span>
              <span className="w-20 shrink-0 text-right font-medium tabular-nums">
                {mode === "volume" ? nombre(b.accidents) : pourcent(b.taux)}
              </span>
            </span>
          </li>
        );
      })}
    </ul>
  );
}
