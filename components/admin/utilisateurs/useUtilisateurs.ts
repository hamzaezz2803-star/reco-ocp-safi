"use client";

import { useCallback, useEffect, useState } from "react";
import type { UtilisateurPublic } from "@/types";
import { getUtilisateurs } from "@/lib/api";
import { messageErreur } from "@/lib/navigation";

// Charge les comptes administrateurs, puis tient la liste à jour après chaque action.
export function useUtilisateurs() {
  const [utilisateurs, setUtilisateurs] = useState<UtilisateurPublic[] | null>(null);
  const [erreur, setErreur] = useState<string | null>(null);

  useEffect(() => {
    let annule = false;
    getUtilisateurs()
      .then((liste) => !annule && setUtilisateurs(liste))
      .catch((exception: unknown) => !annule && setErreur(messageErreur(exception)));
    return () => {
      annule = true;
    };
  }, []);

  const enregistrerUtilisateur = useCallback((utilisateur: UtilisateurPublic) => {
    setUtilisateurs((actuels) => {
      if (actuels === null) return actuels;
      const existe = actuels.some((u) => u.id === utilisateur.id);
      return existe ? actuels.map((u) => (u.id === utilisateur.id ? utilisateur : u)) : [...actuels, utilisateur];
    });
  }, []);

  return { utilisateurs, erreur, enregistrerUtilisateur };
}
