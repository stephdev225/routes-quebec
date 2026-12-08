import type { Metadata, Viewport } from "next";
import "@fontsource-variable/inter";
import "@fontsource-variable/fraunces";
import Nav from "@/components/Nav";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL("https://routes-quebec.vercel.app"),
  title: { default: "Routes du Québec : 584 000 accidents à la loupe", template: "%s · Routes du Québec" },
  description:
    "Tableau de bord interactif des rapports d'accident de la SAAQ, 2018 à 2022 : gravité, régions, heures, météo et usagers vulnérables. Données ouvertes, nettoyage documenté.",
  authors: [{ name: "Stéphane Kouamé" }],
  openGraph: {
    title: "Routes du Québec",
    description: "Les rapports d'accident de la SAAQ, 2018 à 2022, nettoyés et explorables.",
    locale: "fr_CA",
    type: "website",
  },
};

export const viewport: Viewport = { themeColor: "#f4f1ea" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr-CA">
      <body className="min-h-dvh">
        <a
          href="#contenu"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:bg-encre focus:px-3 focus:py-2 focus:text-papier"
        >
          Aller au contenu
        </a>
        <Nav />
        <main id="contenu" className="mx-auto max-w-6xl px-4 pb-20 sm:px-6">
          {children}
        </main>
        <footer className="border-t border-trait">
          <div className="mx-auto flex max-w-6xl flex-col gap-2 px-4 py-8 text-sm text-gris sm:flex-row sm:justify-between sm:px-6">
            <p>
              Données : Société de l&apos;assurance automobile du Québec (SAAQ),{" "}
              <a
                className="underline underline-offset-2 hover:text-encre"
                href="https://www.donneesquebec.ca/recherche/dataset/rapports-d-accident"
                target="_blank"
                rel="noreferrer"
              >
                Rapports d&apos;accident
              </a>
              , Données Québec, licence CC BY 4.0.
            </p>
            <p>Conception et développement : Stéphane Kouamé</p>
          </div>
        </footer>
      </body>
    </html>
  );
}
