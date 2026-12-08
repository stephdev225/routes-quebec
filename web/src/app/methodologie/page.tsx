import type { Metadata } from "next";
import Retour from "@/components/Retour";

export const metadata: Metadata = { title: "Méthodologie" };

const ETAPES = [
  { n: "01", titre: "Profiler", texte: "Tabalyst lit les cinq CSV bruts (110 Mo) et produit un profil par fichier : types, valeurs manquantes, motifs, doublons." },
  { n: "02", titre: "Nettoyer", texte: "Un script Python (pandas) corrige les en-têtes, retire les espaces, traduit les codes en libellés selon la documentation officielle et journalise chaque correction." },
  { n: "03", titre: "Agréger", texte: "Les 584 000 lignes deviennent un cube de comptes par année, région, gravité et dimension : environ 115 Ko compressés." },
  { n: "04", titre: "Explorer", texte: "Le site Next.js filtre et additionne ce cube dans le navigateur. Les filtres vivent dans l'URL : chaque vue se partage par lien." },
];

export default function PageMethodologie() {
  return (
    <article className="max-w-3xl">
      <header className="pt-10 pb-8">
        <Retour />
        <h1 className="mt-6 font-titre text-4xl font-semibold tracking-tight sm:text-5xl">Comment c&apos;est fait</h1>
        <p className="mt-4 text-lg text-gris">Les sources, les définitions, les limites et la chaîne de traitement, pour que chaque chiffre puisse être vérifié.</p>
      </header>

      <section>
        <h2 className="font-titre text-2xl font-semibold">La chaîne de traitement</h2>
        <ol className="mt-6 grid gap-4 sm:grid-cols-2">
          {ETAPES.map((e) => (
            <li key={e.n} className="rounded-md border border-trait bg-carte p-5">
              <p className="font-titre text-sm text-signal">{e.n}</p>
              <p className="mt-1 font-medium">{e.titre}</p>
              <p className="mt-2 text-sm text-gris">{e.texte}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="mt-12 space-y-4">
        <h2 className="font-titre text-2xl font-semibold">La source</h2>
        <p>
          Société de l&apos;assurance automobile du Québec (SAAQ),{" "}
          <a className="underline underline-offset-2" href="https://www.donneesquebec.ca/recherche/dataset/rapports-d-accident" target="_blank" rel="noreferrer">
            Rapports d&apos;accident
          </a>
          , Données Québec, années 2018 à 2022, licence CC BY 4.0. Les données proviennent des rapports remplis par les
          policiers. La SAAQ les a révisées pour respecter la Loi 25 sur la protection des renseignements personnels :
          heures regroupées par tranches de quatre heures, aucune localisation précise.
        </p>
      </section>

      <section className="mt-12">
        <h2 className="font-titre text-2xl font-semibold">Les définitions</h2>
        <dl className="mt-4 divide-y divide-trait border-y border-trait">
          {[
            ["Mortel ou grave", "Au moins une victime décédée dans les 30 jours, ou aucun décès et au moins une victime hospitalisée."],
            ["Léger", "Seulement des blessés légers, sans hospitalisation."],
            ["Dommages matériels seulement", "Aucune victime, dommages estimés au-dessus du seuil de rapportage de 2 000 $."],
            ["Bilan routier", "Les trois catégories ci-dessus. Les dommages sous le seuil en sont exclus par défaut, comme dans les publications de la SAAQ ; un filtre permet de les ajouter."],
            ["Part mortelle ou grave", "Accidents mortels ou graves divisés par l'ensemble des accidents de la sélection. Elle mesure la gravité, pas le risque : sans données de circulation, on ne peut pas calculer un risque par kilomètre parcouru."],
          ].map(([t, d]) => (
            <div key={t} className="grid gap-1 py-3 sm:grid-cols-[13rem_1fr]">
              <dt className="font-medium">{t}</dt>
              <dd className="text-gris">{d}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section className="mt-12 space-y-3">
        <h2 className="font-titre text-2xl font-semibold">Les limites</h2>
        <ul className="list-disc space-y-2 pl-5 text-gris marker:text-signal">
          <li>Le nombre de victimes est plafonné par la source : « 9 » veut dire « 3 ou plus ». Le total affiché est donc un minimum.</li>
          <li>Seuls les accidents rapportés par la police figurent dans les données.</li>
          <li>Les catégories « Non précisé » sont exclues des graphiques mais restent dans les totaux.</li>
          <li>Ce sont des comptes d&apos;accidents, pas des taux par habitant ou par kilomètre : une région populeuse aura logiquement plus d&apos;accidents.</li>
        </ul>
      </section>

      <section className="mt-12 space-y-3">
        <h2 className="font-titre text-2xl font-semibold">Les outils</h2>
        <p className="text-gris">
          Python 3, pandas, pytest et Tabalyst pour les données. Next.js, React, TypeScript et Tailwind CSS pour le site,
          avec des graphiques dessinés en SVG, sans bibliothèque. Vitest pour les tests de la logique d&apos;agrégation,
          GitHub Actions pour l&apos;intégration continue, Vercel pour l&apos;hébergement.
        </p>
      </section>
    </article>
  );
}
