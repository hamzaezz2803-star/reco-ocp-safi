"use client";

import { useCallback, useEffect, useState } from "react";
import type { CollaborateurPublic } from "@/types";
import { getCollaborateurs, getSoldes } from "@/lib/api";
import { messageErreur } from "@/lib/navigation";

// Ligne du tableau : le collaborateur et son solde, réunis côté page.
export interface LigneCollaborateur extends CollaborateurPublic {
  solde: number;
}

async function chargerLignes(): Promise<LigneCollaborateur[]> {
  const [collaborateurs, soldes] = await Promise.all([getCollaborateurs(), getSoldes()]);
  const soldeParMatricule = new Map(soldes.map((s) => [s.matricule, s.solde]));
  return collaborateurs.map((c) => ({ ...c, solde: soldeParMatricule.get(c.matricule) ?? 0 }));
}

// Charge les collaborateurs et leurs soldes, puis tient la liste à jour après chaque action.
export function useCollaborateurs() {
  const [lignes, setLignes] = useState<LigneCollaborateur[] | null>(null);
  const [erreur, setErreur] = useState<string | null>(null);

  useEffect(() => {
    let annule = false;
    chargerLignes()
      .then((resultat) => !annule && setLignes(resultat))
      .catch((exception: unknown) => !annule && setErreur(messageErreur(exception)));
    return () => {
      annule = true;
    };
  }, []);

  // Après un import : la liste entière peut avoir changé.
  const recharger = useCallback(async () => {
    setLignes(await chargerLignes());
  }, []);

  // Après un ajout ou une modification : met à jour la ligne sans tout recharger.
  const enregistrerLigne = useCallback((collaborateur: CollaborateurPublic) => {
    setLignes((actuelles) => {
      if (actuelles === null) return actuelles;
      const existante = actuelles.find((l) => l.matricule === collaborateur.matricule);
      if (existante === undefined) return [...actuelles, { ...collaborateur, solde: 0 }];
      return actuelles.map((l) => (l.matricule === collaborateur.matricule ? { ...collaborateur, solde: l.solde } : l));
    });
  }, []);

  // Après un crédit ou un débit : seul le solde de la ligne change.
  const mettreAJourSolde = useCallback((matricule: string, solde: number) => {
    setLignes((actuelles) => actuelles?.map((l) => (l.matricule === matricule ? { ...l, solde } : l)) ?? actuelles);
  }, []);

  return { lignes, erreur, recharger, enregistrerLigne, mettreAJourSolde };
}
