"use client";

import { useMemo, useState } from "react";
import { grilleHoraire, parAnnee, parFacette, totaux } from "@/lib/cube";
import { constats } from "@/lib/constats";
import { nombre, pourcent, unSur } from "@/lib/format";
import { useCube } from "@/lib/useCube";
import { useFiltresUrl } from "@/lib/useFiltresUrl";
import BarreFiltres from "./BarreFiltres";
import Barres, { type Mode } from "./Barres";
import Colonnes from "./Colonnes";
import GrilleHoraire from "./GrilleHoraire";
import { Bloc, Chargement, Erreur, Kpi, SelecteurMode } from "./Ui";

const FACETTES: { nom: string; titre: string; note: string; trier?: boolean }[] = [
  { nom: "genre", titre: "Genre d'accident", note: "Premier fait physique de l'accident : ce que le véhicule a heurté, ou l'absence de collision.", trier: true },
  { nom: "usager", titre: "Usagers vulnérables", note: "Accidents où au moins un piéton, un vélo, une moto ou un véhicule lourd est impliqué. Une même collision peut compter dans plusieurs lignes.", trier: true },
  { nom: "vitesse", titre: "Vitesse autorisée", note: "Limite affichée sur la route, en km/h. À une intersection, la plus élevée des routes qui se croisent." },
  { nom: "meteo", titre: "Météo", note: "Conditions atmosphériques notées par la police au moment de l'accident.", trier: true },
  { nom: "surface", titre: "État de la chaussée", note: "Surface de roulement au moment de l'accident.", trier: true },
  { nom: "eclairage", titre: "Éclairage", note: "Degré de clarté sur les lieux." },
  { nom: "environnement", titre: "Secteur", note: "Activité dominante du secteur où l'accident s'est produit.", trier: true },
  { nom: "localisation", titre: "Localisation", note: "Où, le long de la route, s'est produit l'impact.", trier: true },
];

const moisCourt = (m: string) => m.slice(0, 3).toLowerCase() + ".";

export default function TableauDeBord() {
  const { cube, erreur } = useCube();
  const [filtres, setFiltres] = useFiltresUrl(cube);
  const [mode, setMode] = useState<Mode>("volume");

  const vue = useMemo(() => {
    if (!cube) return null;
    const t = totaux(cube, filtres);
    return {
      t,
      taux: t.accidents ? (t.mortelGrave / t.accidents) * 100 : 0,
      annees: parAnnee(cube, filtres),
      mois: parFacette(cube, "mois", filtres),
      grille: grilleHoraire(cube, filtres),
      facettes: FACETTES.map((f) => ({ ...f, barres: parFacette(cube, f.nom, filtres) })),
      constats: constats(cube, filtres),
      nbAnnees: filtres.annees.length || cube.dims.annee.length,
    };
  }, [cube, filtres]);

  if (erreur) return <Erreur message={erreur} />;
  if (!cube || !vue) return <Chargement />;

  const { t } = vue;
  const region = filtres.regions.length ? cube.dims.region[filtres.regions[0]] : "Tout le Québec";
  const periode = filtres.annees.length
    ? filtres.annees.map((i) => cube.dims.annee[i]).sort().join(", ")
    : `${cube.dims.annee[0]} à ${cube.dims.annee.at(-1)}`;

  return (
    <div className="space-y-6">
      <BarreFiltres cube={cube} filtres={filtres} onChange={setFiltres} />

      <section aria-labelledby="resume" className="pt-2">
        <h2 id="resume" className="sr-only">
          Résumé
        </h2>
        <p className="mb-5 text-sm text-gris" aria-live="polite">
          {region}, {periode}
          {filtres.inclureSousSeuil ? ", dommages sous le seuil inclus" : ", bilan routier officiel"}
        </p>
        <div className="grid grid-cols-2 gap-x-6 gap-y-8 lg:grid-cols-4">
          <Kpi valeur={nombre(t.accidents)} libelle="accidents déclarés" detail="par les services de police" />
          <Kpi valeur={nombre(t.mortelGrave)} libelle="mortels ou graves" detail={`${pourcent(vue.taux)}, soit ${unSur(vue.taux)}`} accent />
          <Kpi valeur={nombre(t.leger)} libelle="avec blessés légers" detail="sans hospitalisation" />
          <Kpi valeur={nombre(t.victimesMin)} libelle="victimes, au minimum" detail="la source regroupe « 3 ou plus »" />
        </div>
      </section>

      {vue.constats.length > 0 && (
        <section aria-labelledby="constats" className="rounded-md bg-encre p-5 text-papier sm:p-6">
          <h2 id="constats" className="font-titre text-xl font-semibold">
            Là où un accident tourne le plus souvent mal
          </h2>
          <p className="mt-1 text-sm text-papier/70">
            Calculé en direct pour vos filtres. En moyenne, {pourcent(vue.taux)} des accidents sont mortels ou graves.
          </p>
          <ol className="mt-5 grid gap-5 sm:grid-cols-3">
            {vue.constats.map((c) => (
              <li key={c.facette + c.libelle} className="border-t border-papier/30 pt-3">
                <p className="text-xs tracking-wide text-papier/60 uppercase">{c.facette}</p>
                <p className="mt-1 font-medium">{c.libelle}</p>
                <p className="mt-2 font-titre text-3xl font-semibold text-[#f59a6b]">{c.ratio.toLocaleString("fr-CA", { maximumFractionDigits: 1 })} ×</p>
                <p className="text-sm text-papier/70">
                  la moyenne : {pourcent(c.taux)} sur {nombre(c.accidents)} accidents
                </p>
              </li>
            ))}
          </ol>
        </section>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3 pt-4">
        <p className="text-sm text-gris">Les graphiques ci-dessous affichent :</p>
        <SelecteurMode mode={mode} onChange={setMode} />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Bloc titre="D'une année à l'autre" note="La baisse de 2020 coïncide avec la pandémie et la réduction des déplacements.">
          <Colonnes titre="Accidents par année" barres={vue.annees} mode={mode} selection={filtres.annees} />
        </Bloc>
        <Bloc titre="Au fil des mois" note="En volume, l’hiver domine. Passez à la part mortelle ou grave pour voir le portrait s’inverser.">
          <Colonnes titre="Accidents par mois" barres={vue.mois.filter((b) => b.libelle !== "Non précisé")} mode={mode} court={moisCourt} />
        </Bloc>
      </div>

      <Bloc
        titre="Heure et jour de la semaine"
        note={
          mode === "volume"
            ? "Nombre moyen d'accidents par jour, dans chaque tranche de quatre heures."
            : "Part des accidents qui sont mortels ou graves, dans chaque tranche de quatre heures."
        }
      >
        <GrilleHoraire heures={cube.dims.heure as string[]} jours={cube.dims.jour as string[]} acc={vue.grille.acc} mg={vue.grille.mg} mode={mode} nbAnnees={vue.nbAnnees} />
      </Bloc>

      <div className="grid gap-6 lg:grid-cols-2">
        {vue.facettes.map((f) => (
          <Bloc key={f.nom} titre={f.titre} note={f.note}>
            <Barres barres={f.barres} mode={mode} trier={f.trier} moyenne={vue.taux} />
          </Bloc>
        ))}
      </div>
    </div>
  );
}
