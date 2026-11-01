"use client";

import { useEffect, useState } from "react";
import type { Solde, Transaction } from "@/types";
import { getMesTransactions, getMonSolde } from "@/lib/api";
import { messageErreur } from "@/lib/navigation";

export interface MonCompte {
  solde: Solde;
  // Toutes mes opérations, des plus récentes aux plus anciennes.
  operations: Transaction[];
}

// Solde et opérations du collaborateur connecté. Le matricule vient de la session, côté API :
// aucune page ne le transmet.
export function useMonCompte() {
  const [compte, setCompte] = useState<MonCompte | null>(null);
  const [erreur, setErreur] = useState<string | null>(null);

  useEffect(() => {
    let annule = false;
    Promise.all([getMonSolde(), getMesTransactions()])
      .then(([solde, operations]) => !annule && setCompte({ solde, operations }))
      .catch((exception: unknown) => !annule && setErreur(messageErreur(exception)));
    return () => {
      annule = true;
    };
  }, []);

  return { compte, erreur };
}
