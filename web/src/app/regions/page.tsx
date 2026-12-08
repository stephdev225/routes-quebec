import type { Metadata } from "next";
import { Suspense } from "react";
import Regions from "@/components/Regions";
import Retour from "@/components/Retour";
import { Chargement } from "@/components/Ui";

export const metadata: Metadata = { title: "Régions" };

export default function PageRegions() {
  return (
    <>
      <header className="pt-10 pb-8">
        <Retour />
        <h1 className="mt-6 font-titre text-4xl font-semibold tracking-tight sm:text-5xl">Les 17 régions, côte à côte</h1>
        <p className="mt-4 max-w-2xl text-lg text-gris">
          Montréal compte le plus d&apos;accidents. Ce n&apos;est pas là qu&apos;ils sont le plus souvent graves.
        </p>
      </header>
      <Suspense fallback={<Chargement />}>
        <Regions />
      </Suspense>
    </>
  );
}
