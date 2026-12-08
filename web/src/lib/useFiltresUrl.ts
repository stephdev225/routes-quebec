"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useCallback, useMemo } from "react";
import type { Cube, Filtres } from "./cube";
import { ecrireFiltres, FILTRES_VIDES, lireFiltres } from "./filtres";

/** Filtres synchronisés avec l'URL, sans ajouter d'entrée d'historique à chaque clic. */
export function useFiltresUrl(cube: Cube | null): [Filtres, (f: Filtres) => void] {
  const params = useSearchParams();
  const router = useRouter();
  const chemin = usePathname();

  const filtres = useMemo(
    () => (cube ? lireFiltres(new URLSearchParams(params.toString()), cube) : FILTRES_VIDES),
    [cube, params],
  );

  const changer = useCallback(
    (f: Filtres) => {
      if (!cube) return;
      router.replace(`${chemin}${ecrireFiltres(f, cube)}`, { scroll: false });
    },
    [cube, chemin, router],
  );

  return [filtres, changer];
}
