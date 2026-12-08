import type { Barre } from "@/lib/cube";
import { nombre, pourcent } from "@/lib/format";
import type { Mode } from "./Barres";

interface Props {
  barres: Barre[];
  mode: Mode;
  /** Libellés courts sous les colonnes (ex. « jan. »). */
  court?: (libelle: string) => string;
  /** Index des colonnes à mettre en évidence. */
  selection?: number[];
  titre: string;
}

const H = 180;
const BAS = 26;

/** Histogramme vertical en SVG, sans bibliothèque. */
export default function Colonnes({ barres, mode, court = (s) => s, selection = [], titre }: Props) {
  const valeur = (b: Barre) => (mode === "volume" ? b.accidents : b.taux);
  const max = Math.max(...barres.map(valeur), 1e-9);
  const n = barres.length;
  const pas = 100 / n;
  const largeur = pas * 0.68;

  return (
    <figure>
      <svg viewBox={`0 0 100 ${H + BAS}`} preserveAspectRatio="none" className="h-56 w-full overflow-visible" role="img" aria-label={titre}>
        <line x1="0" x2="100" y1={H} y2={H} stroke="var(--color-trait)" vectorEffect="non-scaling-stroke" />
        {barres.map((b, i) => {
          const h = (valeur(b) / max) * (H - 18);
          const actif = selection.length === 0 || selection.includes(i);
          const couleur = mode === "volume" ? "var(--color-petrole)" : "var(--color-signal)";
          return (
            <rect
              key={b.libelle}
              className="colonne"
              x={i * pas + (pas - largeur) / 2}
              y={H - h}
              width={largeur}
              height={h}
              rx="0.6"
              fill={couleur}
              opacity={actif ? 1 : 0.25}
            >
              <title>{`${b.libelle} : ${mode === "volume" ? nombre(b.accidents) + " accidents" : pourcent(b.taux) + " mortels ou graves"}`}</title>
            </rect>
          );
        })}
      </svg>
      <div className="grid text-center text-[11px] text-gris sm:text-xs" style={{ gridTemplateColumns: `repeat(${n}, minmax(0, 1fr))` }}>
        {barres.map((b) => (
          <span key={b.libelle} className="truncate">
            {court(b.libelle)}
          </span>
        ))}
      </div>
      <div className="mt-1 grid text-center text-[10px] font-medium sm:text-xs" style={{ gridTemplateColumns: `repeat(${n}, minmax(0, 1fr))` }}>
        {barres.map((b) => (
          <span key={b.libelle} className="truncate">
            {mode === "volume" ? (b.accidents >= 10000 ? `${nombre(b.accidents / 1000)} k` : nombre(b.accidents)) : pourcent(b.taux)}
          </span>
        ))}
      </div>
    </figure>
  );
}
