"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { DUREE_AVERTISSEMENT_MS, DUREE_INACTIVITE_MS } from "@/lib/config";

const EVENEMENTS_ACTIVITE = ["pointerdown", "pointermove", "keydown", "scroll", "touchstart"] as const;
const INTERVALLE_VERIFICATION_MS = 1000;

// Suit l'activité de l'utilisateur. Renvoie le nombre de secondes restantes une fois
// l'avertissement atteint (null avant), et déclenche `surExpiration` au bout du délai.
// Pendant l'avertissement, seule une action explicite (« Rester connecté ») relance le délai.
export function useInactivite(surExpiration: () => void) {
  // Initialisé au montage (dans l'effet) : le rendu doit rester pur.
  const derniereActivite = useRef(0);
  const avertissementAffiche = useRef(false);
  const [secondesRestantes, setSecondesRestantes] = useState<number | null>(null);

  useEffect(() => {
    derniereActivite.current = Date.now();
    const noterActivite = () => {
      if (!avertissementAffiche.current) derniereActivite.current = Date.now();
    };
    EVENEMENTS_ACTIVITE.forEach((type) => window.addEventListener(type, noterActivite, { passive: true }));

    const minuteur = setInterval(() => {
      const restant = DUREE_INACTIVITE_MS - (Date.now() - derniereActivite.current);
      if (restant <= 0) {
        clearInterval(minuteur);
        surExpiration();
        return;
      }
      const enAvertissement = restant <= DUREE_AVERTISSEMENT_MS;
      avertissementAffiche.current = enAvertissement;
      setSecondesRestantes(enAvertissement ? Math.ceil(restant / 1000) : null);
    }, INTERVALLE_VERIFICATION_MS);

    return () => {
      EVENEMENTS_ACTIVITE.forEach((type) => window.removeEventListener(type, noterActivite));
      clearInterval(minuteur);
    };
  }, [surExpiration]);

  const resterConnecte = useCallback(() => {
    derniereActivite.current = Date.now();
    avertissementAffiche.current = false;
    setSecondesRestantes(null);
  }, []);

  return { secondesRestantes, resterConnecte };
}
