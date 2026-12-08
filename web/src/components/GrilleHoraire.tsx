import { pourcent } from "@/lib/format";
import type { Mode } from "./Barres";

interface Props {
  heures: string[];
  jours: string[];
  acc: number[][];
  mg: number[][];
  mode: Mode;
  /** Nombre d'années couvertes, pour ramener les comptes à une moyenne par jour. */
  nbAnnees: number;
}

/**
 * Grille heure × type de jour. En volume, on divise par le nombre de jours
 * (5 en semaine, 2 la fin de semaine) : sans ça, la semaine écraserait tout.
 */
export default function GrilleHoraire({ heures, jours, acc, mg, mode, nbAnnees }: Props) {
  const semaines = (nbAnnees * 365.25) / 7;
  const nbJours = (j: string) => (j === "Semaine" ? 5 : 2) * semaines;
  const colonnes = jours.map((j, ji) => ({ j, ji })).filter(({ j }) => j !== "Non précisé");
  const lignes = heures.map((h, hi) => ({ h, hi })).filter(({ h }) => h !== "Non précisé");

  const valeur = (hi: number, ji: number) =>
    mode === "volume" ? acc[hi][ji] / nbJours(jours[ji]) : acc[hi][ji] ? (mg[hi][ji] / acc[hi][ji]) * 100 : 0;

  let max = 1e-9;
  for (const { hi } of lignes) for (const { ji } of colonnes) max = Math.max(max, valeur(hi, ji));

  return (
    <table className="w-full border-separate border-spacing-1 text-sm tabular-nums">
      <caption className="sr-only">
        {mode === "volume" ? "Accidents par jour selon l'heure et le type de jour" : "Part d'accidents mortels ou graves selon l'heure et le type de jour"}
      </caption>
      <thead>
        <tr>
          <th scope="col" className="w-24 text-left font-normal text-gris">
            <span className="sr-only">Heure</span>
          </th>
          {colonnes.map(({ j }) => (
            <th key={j} scope="col" className="pb-1 text-left text-xs font-medium text-gris">
              {j}
              <span className="block font-normal">{mode === "volume" ? "par jour, en moyenne" : "mortels ou graves"}</span>
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {lignes.map(({ h, hi }) => (
          <tr key={h}>
            <th scope="row" className="pr-2 text-left text-xs font-normal whitespace-nowrap text-gris">
              {h}
            </th>
            {colonnes.map(({ ji }) => {
              const v = valeur(hi, ji);
              const intensite = 0.08 + 0.92 * (v / max);
              const fond = mode === "volume" ? "31, 78, 95" : "194, 65, 12";
              return (
                <td
                  key={ji}
                  className="h-10 rounded-sm px-2 text-right font-medium"
                  style={{ background: `rgba(${fond}, ${intensite})`, color: intensite > 0.55 ? "#fbfaf6" : "#17191d" }}
                >
                  {mode === "volume" ? v.toLocaleString("fr-CA", { maximumFractionDigits: 1 }) : pourcent(v)}
                </td>
              );
            })}
          </tr>
        ))}
      </tbody>
    </table>
  );
}
