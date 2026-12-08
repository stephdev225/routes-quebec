"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const LIENS: { href: string; label: string; court?: string }[] = [
  { href: "/", label: "Tableau de bord" },
  { href: "/regions", label: "Régions" },
  { href: "/qualite", label: "Qualité des données", court: "Qualité" },
  { href: "/methodologie", label: "Méthodologie", court: "Méthode" },
];

export default function Nav() {
  const chemin = usePathname();
  return (
    <header className="sticky top-0 z-40 border-b border-trait bg-papier">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-x-4 gap-y-2 px-4 py-3 sm:px-6">
        <Link href="/" className="font-titre text-lg font-semibold tracking-tight whitespace-nowrap">
          Routes du Québec
        </Link>
        <nav aria-label="Navigation principale" className="-mx-2 w-[calc(100%+1rem)] overflow-x-auto sm:mx-0 sm:w-auto">
          <ul className="flex gap-1 text-sm whitespace-nowrap">
            {LIENS.map((l) => {
              const actif = l.href === "/" ? chemin === "/" : chemin.startsWith(l.href);
              return (
                <li key={l.href}>
                  <Link
                    href={l.href}
                    aria-current={actif ? "page" : undefined}
                    className={`block rounded px-2 py-1.5 ${
                      actif ? "bg-encre text-papier" : "text-gris hover:text-encre"
                    }`}
                  >
                    {l.court ? (
                      <>
                        <span className="sm:hidden">{l.court}</span>
                        <span className="hidden sm:inline">{l.label}</span>
                      </>
                    ) : (
                      l.label
                    )}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
      </div>
    </header>
  );
}
