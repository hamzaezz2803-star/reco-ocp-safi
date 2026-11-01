"use client";

import { useCallback, useEffect, useState } from "react";
import type { CollaborateurPublic } from "@/types";
import { getCollaborateurs, getSoldes } from "@/lib/api";
import { messageErreur } from "@/lib/navigation";

// Ligne du tableau : le collaborateur et son solde, réunis côté page.
export interface LigneCollaborateur extends CollaborateurPublic {
  solde: number;
}

// Charge les collaborateurs et leurs soldes, puis tient la liste à jour après chaque action.
export function useCollaborateurs() {
  const [lignes, setLignes] = useState<LigneCollaborateur[] | null>(null);
  const [erreur, setErreur] = useState<string | null>(null);

  const recharger = useCallback(async () => {
    try {
      const [collaborateurs, soldes] = await Promise.all([getCollaborateurs(), getSoldes()]);
      const soldeParMatricule = new Map(soldes.map((s) => [s.matricule, s.solde]));
      setLignes(collaborateurs.map((c) => ({ ...c, solde: soldeParMatricule.get(c.matricule) ?? 0 })));
      setErreur(null);
    } catch (exception) {
      setErreur(messageErreur(exception));
    }
  }, []);

  useEffect(() => {
    // Chargement initial : l'état n'est mis à jour qu'après la réponse de l'API.
    void recharger();
  }, [recharger]);

  // Après un ajout ou une modification : met à jour la ligne sans tout recharger.
  const enregistrerLigne = useCallback((collaborateur: CollaborateurPublic) => {
    setLignes((actuelles) => {
      if (actuelles === null) return actuelles;
      const existante = actuelles.find((l) => l.matricule === collaborateur.matricule);
      if (existante === undefined) return [...actuelles, { ...collaborateur, solde: 0 }];
      return actuelles.map((l) => (l.matricule === collaborateur.matricule ? { ...collaborateur, solde: l.solde } : l));
    });
  }, []);

  return { lignes, erreur, recharger, enregistrerLigne };
}
