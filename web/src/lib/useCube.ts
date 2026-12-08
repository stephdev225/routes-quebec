"use client";

import { useEffect, useState } from "react";
import type { Cube } from "./cube";

let cache: Promise<Cube> | null = null;

function charger(): Promise<Cube> {
  cache ??= fetch("/data/cube.json").then((r) => {
    if (!r.ok) throw new Error(`Données indisponibles (${r.status})`);
    return r.json() as Promise<Cube>;
  });
  return cache;
}

/** Charge le cube une seule fois par visite, partagé entre les pages. */
export function useCube(): { cube: Cube | null; erreur: string | null } {
  const [cube, setCube] = useState<Cube | null>(null);
  const [erreur, setErreur] = useState<string | null>(null);
  useEffect(() => {
    let actif = true;
    charger()
      .then((c) => actif && setCube(c))
      .catch((e: Error) => {
        cache = null;
        if (actif) setErreur(e.message);
      });
    return () => {
      actif = false;
    };
  }, []);
  return { cube, erreur };
}
