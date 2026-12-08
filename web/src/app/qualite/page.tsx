import type { Metadata } from "next";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import Retour from "@/components/Retour";
import { nombre, pourcent } from "@/lib/format";

export const metadata: Metadata = { title: "Qualité des données" };

interface Constat {
  regle: string;
  statut: string;
  colonne: string;
  compte: number;
  sur: number;
}
interface Profil {
  annee: number;
  lignes: number;
  version_tabalyst: string | null;
  entetes_avec_tabulation: string[];
  doublons: number;
  cellules_vides: number;
  cellules: number;
  constats: Constat[];
}
interface Qualite {
  journal: { correction: string; lignes: number }[];
  profils: Profil[];
}

const REGLES: Record<string, string> = {
  mixed_types: "Types mélangés",
  minority_pattern: "Motif minoritaire",
  missing_values: "Valeurs manquantes",
  trimmed_cells: "Espaces en trop",
  constant_column: "Colonne constante",
};

// Ce que j'ai conclu de chaque signalement, après vérification dans la documentation.
const LECTURE: Record<string, string> = {
  "mixed_types:MS_ACCDN":
    "Faux positif utile : les mois 01 à 09 gardent leur zéro et sont lus comme du texte, 10 à 12 comme des nombres. C'est un code à deux chiffres, je le traite comme tel.",
  "mixed_types:VITESSE_AUTOR":
    "Réel : la valeur « <50 » côtoie des nombres. Je garde la vitesse comme une catégorie plutôt qu'un nombre.",
  "minority_pattern:NO_SEQ_COLL":
    "Identifiants à numéro court (ex. 2022 _ 112). Format attendu, rien à corriger ; j'en retire seulement les espaces.",
};

function lire(): Qualite {
  return JSON.parse(readFileSync(join(process.cwd(), "public", "data", "qualite.json"), "utf8"));
}

export default function PageQualite() {
  const q = lire();
  const anomalies = new Map<string, { regle: string; colonne: string; parAnnee: Record<number, number> }>();
  for (const p of q.profils)
    for (const c of p.constats.filter((c) => c.statut === "candidate_anomaly")) {
      const cle = `${c.regle}:${c.colonne}`;
      const a = anomalies.get(cle) ?? { regle: c.regle, colonne: c.colonne, parAnnee: {} };
      a.parAnnee[p.annee] = c.compte;
      anomalies.set(cle, a);
    }
  const total = q.profils.reduce((s, p) => s + p.lignes, 0);
  const vides = q.profils.reduce((s, p) => s + p.cellules_vides, 0);
  const cellules = q.profils.reduce((s, p) => s + p.cellules, 0);
  const version = q.profils[0]?.version_tabalyst;

  return (
    <article className="max-w-4xl">
      <header className="pt-10 pb-8">
        <Retour />
        <h1 className="mt-6 font-titre text-4xl font-semibold tracking-tight sm:text-5xl">Avant les graphiques, le ménage</h1>
        <p className="mt-4 text-lg text-gris">
          Un tableau de bord ne vaut que ce que valent ses données. Avant d&apos;écrire une ligne d&apos;interface, j&apos;ai
          profilé chacun des cinq fichiers avec{" "}
          <a href="https://tabalyst.com/fr/" target="_blank" rel="noreferrer" className="text-encre underline underline-offset-2">
            Tabalyst
          </a>
          , un outil open source de profilage de données, puis j&apos;ai décidé quoi corriger, et comment.
        </p>
      </header>

      <section className="grid grid-cols-2 gap-6 border-y border-trait py-6 sm:grid-cols-4">
        <div>
          <p className="font-titre text-3xl font-semibold">{nombre(total)}</p>
          <p className="text-sm text-gris">lignes lues</p>
        </div>
        <div>
          <p className="font-titre text-3xl font-semibold">{q.profils.reduce((s, p) => s + p.doublons, 0)}</p>
          <p className="text-sm text-gris">doublons exacts</p>
        </div>
        <div>
          <p className="font-titre text-3xl font-semibold">{pourcent((vides / cellules) * 100)}</p>
          <p className="text-sm text-gris">de cellules vides</p>
        </div>
        <div>
          <p className="font-titre text-3xl font-semibold">{q.profils[0]?.entetes_avec_tabulation.length ?? 0}</p>
          <p className="text-sm text-gris">en-têtes abîmés par fichier</p>
        </div>
      </section>

      <section className="mt-12">
        <h2 className="font-titre text-2xl font-semibold">Ce que le profilage a signalé</h2>
        <p className="mt-2 text-gris">Les anomalies possibles relevées par Tabalyst, et ma lecture de chacune.</p>
        <div className="mt-6 space-y-4">
          {[...anomalies.entries()].map(([cle, a]) => (
            <div key={cle} className="rounded-md border border-trait bg-carte p-5">
              <p className="text-xs font-medium tracking-wide text-signal uppercase">{REGLES[a.regle] ?? a.regle}</p>
              <p className="mt-1 font-mono text-sm">{a.colonne}</p>
              <p className="mt-2 text-sm">{LECTURE[cle] ?? "À examiner."}</p>
              <p className="mt-3 text-xs text-gris">
                Occurrences :{" "}
                {Object.entries(a.parAnnee)
                  .map(([an, n]) => `${an} : ${nombre(n)}`)
                  .join(", ")}
              </p>
            </div>
          ))}
          <div className="rounded-md border border-trait bg-carte p-5">
            <p className="text-xs font-medium tracking-wide text-signal uppercase">Trouvé en lisant le profil</p>
            <p className="mt-1 font-mono text-sm">{q.profils[0]?.entetes_avec_tabulation.map((h) => JSON.stringify(h)).join("  ")}</p>
            <p className="mt-2 text-sm">
              Trois noms de colonnes contiennent des tabulations et des guillemets en trop, dans les cinq fichiers. Un
              code qui cherche la colonne « REG_ADM » ne la trouve pas. Je nettoie les en-têtes avant toute lecture.
            </p>
          </div>
        </div>
      </section>

      <section className="mt-12">
        <h2 className="font-titre text-2xl font-semibold">Le journal du nettoyage</h2>
        <p className="mt-2 text-gris">Chaque correction appliquée par le script, avec le nombre de valeurs touchées sur les cinq ans.</p>
        <div className="mt-6 overflow-x-auto">
          <table className="w-full text-sm tabular-nums">
            <thead className="border-b border-encre">
              <tr>
                <th scope="col" className="py-2 text-left font-medium">Correction</th>
                <th scope="col" className="py-2 pl-4 text-right font-medium">Valeurs</th>
              </tr>
            </thead>
            <tbody>
              {q.journal.map((j) => (
                <tr key={j.correction} className="border-b border-trait">
                  <td className="py-2.5 pr-4">{j.correction}</td>
                  <td className="py-2.5 pl-4 text-right whitespace-nowrap">{nombre(j.lignes)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="mt-12">
        <h2 className="font-titre text-2xl font-semibold">Les rapports de profilage complets</h2>
        <p className="mt-2 text-gris">
          Générés tels quels par Tabalyst {version ? `${version} ` : ""}sur les fichiers bruts de la SAAQ.
        </p>
        <ul className="mt-5 flex flex-wrap gap-2">
          {q.profils.map((p) => (
            <li key={p.annee}>
              <a
                href={`/profils/tabalyst-${p.annee}.html`}
                target="_blank"
                rel="noreferrer"
                className="inline-block rounded border border-encre px-3 py-1.5 text-sm hover:bg-encre hover:text-papier"
              >
                Rapport {p.annee}
              </a>
            </li>
          ))}
        </ul>
        <p className="mt-6 text-sm text-gris">
          Tabalyst est un projet open source de Loribel Labs, sous licence MPL-2.0. Ce site n&apos;y est pas affilié ;
          il s&apos;en sert comme outil.
        </p>
      </section>
    </article>
  );
}
