"use client";

import { useCallback, useMemo } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";

// État d'une page (recherche, filtres, tri, page) conservé dans l'URL : il survit au
// rafraîchissement et au bouton Retour. Les valeurs par défaut n'apparaissent pas dans l'URL.
export function useParametresUrl<T extends Record<string, string>>(defauts: T): [T, (modification: Partial<T>) => void] {
  const router = useRouter();
  const chemin = usePathname();
  const parametres = useSearchParams();

  const valeurs = useMemo(() => {
    const lues = { ...defauts };
    for (const cle of Object.keys(defauts) as (keyof T & string)[]) {
      const valeur = parametres.get(cle);
      if (valeur !== null) lues[cle] = valeur as T[typeof cle];
    }
    return lues;
    // `defauts` est une constante de module chez tous les appelants.
  }, [parametres, defauts]);

  const modifier = useCallback(
    (modification: Partial<T>) => {
      const suivants = new URLSearchParams(parametres.toString());
      for (const [cle, valeur] of Object.entries(modification)) {
        if (valeur === undefined || valeur === defauts[cle]) suivants.delete(cle);
        else suivants.set(cle, valeur);
      }
      const requete = suivants.toString();
      // replace : taper une recherche n'empile pas une entrée d'historique par lettre.
      router.replace(requete ? `${chemin}?${requete}` : chemin, { scroll: false });
    },
    [parametres, defauts, chemin, router],
  );

  return [valeurs, modifier];
}
