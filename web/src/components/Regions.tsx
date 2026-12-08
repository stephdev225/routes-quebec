"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { parRegion, totaux } from "@/lib/cube";
import { nombre, pourcent } from "@/lib/format";
import { useCube } from "@/lib/useCube";
import { useFiltresUrl } from "@/lib/useFiltresUrl";
import BarreFiltres from "./BarreFiltres";
import Barres, { type Mode } from "./Barres";
import { Bloc, Chargement, Erreur, SelecteurMode } from "./Ui";

type Tri = "accidents" | "taux";

export default function Regions() {
  const { cube, erreur } = useCube();
  const [filtres, setFiltres] = useFiltresUrl(cube);
  const [mode, setMode] = useState<Mode>("gravite");
  const [tri, setTri] = useState<Tri>("taux");

  const vue = useMemo(() => {
    if (!cube) return null;
    const t = totaux(cube, { ...filtres, regions: [] });
    const regions = parRegion(cube, filtres)
      .map((b, i) => ({ ...b, code: String(i + 1).padStart(2, "0") }))
      .filter((b) => b.libelle !== "Non précisé");
    return { regions, moyenne: t.accidents ? (t.mortelGrave / t.accidents) * 100 : 0 };
  }, [cube, filtres]);

  if (erreur) return <Erreur message={erreur} />;
  if (!cube || !vue) return <Chargement />;

  const lignes = [...vue.regions].sort((a, b) => (tri === "taux" ? b.taux - a.taux : b.accidents - a.accidents));
  const enTete = (cle: Tri, libelle: string) => (
    <th scope="col" aria-sort={tri === cle ? "descending" : "none"} className="py-2 pl-3 text-right font-medium">
      <button type="button" onClick={() => setTri(cle)} className={`underline-offset-2 hover:underline ${tri === cle ? "text-encre" : "text-gris"}`}>
        {libelle} {tri === cle ? "↓" : ""}
      </button>
    </th>
  );

  return (
    <div className="space-y-6">
      <BarreFiltres cube={cube} filtres={filtres} onChange={setFiltres} sansRegion />
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-gris">
          Moyenne québécoise : <strong className="text-encre">{pourcent(vue.moyenne)}</strong> des accidents sont mortels ou graves. Le trait vertical la repère.
        </p>
        <SelecteurMode mode={mode} onChange={setMode} />
      </div>
      <div className="grid gap-6 lg:grid-cols-[1.1fr_1fr]">
        <Bloc titre={mode === "gravite" ? "Part des accidents mortels ou graves" : "Nombre d'accidents"} note="Les régions éloignées comptent peu d’accidents, mais ceux-ci y sont plus souvent graves. On évoque souvent des routes plus rapides et des secours plus loin : ces données seules ne permettent pas de le confirmer.">
          <Barres barres={vue.regions} mode={mode} trier moyenne={vue.moyenne} />
        </Bloc>
        <Bloc titre="Le détail" note="Cliquez sur une région pour ouvrir son tableau de bord.">
          <div className="overflow-x-auto">
            <table className="w-full text-sm tabular-nums">
              <thead className="border-b border-trait text-gris">
                <tr>
                  <th scope="col" className="py-2 text-left font-medium">Région</th>
                  {enTete("accidents", "Accidents")}
                  <th scope="col" className="py-2 pl-3 text-right font-medium text-gris">Mortels ou graves</th>
                  {enTete("taux", "Part")}
                </tr>
              </thead>
              <tbody>
                {lignes.map((r) => (
                  <tr key={r.code} className="border-b border-trait/60 last:border-0">
                    <td className="py-2">
                      <Link href={`/?regions=${r.code}`} className="hover:underline">
                        {r.libelle}
                      </Link>
                    </td>
                    <td className="py-2 pl-3 text-right">{nombre(r.accidents)}</td>
                    <td className="py-2 pl-3 text-right">{nombre(r.mortelGrave)}</td>
                    <td className={`py-2 pl-3 text-right font-medium ${r.taux > vue.moyenne ? "text-signal" : ""}`}>{pourcent(r.taux)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Bloc>
      </div>
    </div>
  );
}
