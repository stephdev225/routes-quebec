import type { ReactNode } from "react";
import type { Mode } from "./Barres";

export function Bloc({ titre, note, children, className = "" }: { titre: string; note?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <section className={`rounded-md border border-trait bg-carte p-5 sm:p-6 ${className}`}>
      <h2 className="font-titre text-xl font-semibold tracking-tight">{titre}</h2>
      {note && <p className="mt-1 mb-5 max-w-prose text-sm text-gris">{note}</p>}
      {!note && <div className="mb-5" />}
      {children}
    </section>
  );
}

export function Kpi({ valeur, libelle, detail, accent = false }: { valeur: string; libelle: string; detail?: string; accent?: boolean }) {
  return (
    <div className="border-t-2 border-encre pt-3">
      <p className={`font-titre text-3xl font-semibold tracking-tight sm:text-4xl ${accent ? "text-signal" : ""}`}>{valeur}</p>
      <p className="mt-1 text-sm font-medium">{libelle}</p>
      {detail && <p className="mt-0.5 text-xs text-gris">{detail}</p>}
    </div>
  );
}

export function SelecteurMode({ mode, onChange }: { mode: Mode; onChange: (m: Mode) => void }) {
  const options: { v: Mode; l: string }[] = [
    { v: "volume", l: "Nombre d'accidents" },
    { v: "gravite", l: "Part mortelle ou grave" },
  ];
  return (
    <div role="radiogroup" aria-label="Mesure affichée" className="inline-flex rounded-md border border-encre p-0.5 text-sm">
      {options.map((o) => (
        <button
          key={o.v}
          type="button"
          role="radio"
          aria-checked={mode === o.v}
          onClick={() => onChange(o.v)}
          className={`rounded px-3 py-1.5 ${mode === o.v ? (o.v === "volume" ? "bg-petrole text-white" : "bg-signal text-white") : "text-encre hover:bg-trait/50"}`}
        >
          {o.l}
        </button>
      ))}
    </div>
  );
}

export function Chargement() {
  return (
    <div aria-busy="true" aria-live="polite" className="py-24 text-center text-gris">
      Chargement des données…
    </div>
  );
}

export function Erreur({ message }: { message: string }) {
  return (
    <div role="alert" className="my-16 rounded-md border border-signal bg-signal-clair/40 p-5">
      <p className="font-medium">Impossible de charger les données.</p>
      <p className="mt-1 text-sm text-gris">{message}. Rechargez la page pour réessayer.</p>
    </div>
  );
}
