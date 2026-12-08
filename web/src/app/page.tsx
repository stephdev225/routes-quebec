import { Suspense } from "react";
import TableauDeBord from "@/components/TableauDeBord";
import { Chargement } from "@/components/Ui";

export default function Accueil() {
  return (
    <>
      <header className="pt-12 pb-8 sm:pt-16">
        <p className="text-xs font-medium tracking-[0.18em] text-signal uppercase">Données ouvertes de la SAAQ, 2018 à 2022</p>
        <h1 className="mt-3 max-w-3xl font-titre text-4xl leading-[1.05] font-semibold tracking-tight text-balance sm:text-6xl">
          584 000 rapports d&apos;accident, et ce qu&apos;ils racontent
        </h1>
        <p className="mt-5 max-w-2xl text-lg text-gris">
          Chaque accident constaté par la police au Québec donne lieu à un rapport. J&apos;ai profilé, nettoyé et agrégé
          cinq années de ces rapports pour qu&apos;on puisse les explorer par région, par heure, par météo et par type
          d&apos;usager, sans télécharger 110 Mo de fichiers.
        </p>
      </header>
      <Suspense fallback={<Chargement />}>
        <TableauDeBord />
      </Suspense>
    </>
  );
}
