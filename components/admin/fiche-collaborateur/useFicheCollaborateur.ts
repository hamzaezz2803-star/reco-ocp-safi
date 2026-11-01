"use client";

import { useCallback, useEffect, useState } from "react";
import type { CollaborateurPublic, Solde, Transaction } from "@/types";
import { estErreurApi, getCollaborateur, getSolde, getTransactions } from "@/lib/api";
import { messageErreur } from "@/lib/navigation";

export interface DonneesFiche {
  collaborateur: CollaborateurPublic;
  solde: Solde;
  // Du plus récent au plus ancien, comme renvoyé par l'API.
  transactions: Transaction[];
}

type EtatFiche =
  | { statut: "chargement" }
  | { statut: "introuvable" }
  | { statut: "erreur"; message: string }
  | { statut: "pret"; donnees: DonneesFiche };

async function chargerFiche(matricule: string): Promise<DonneesFiche> {
  const [collaborateur, solde, transactions] = await Promise.all([
    getCollaborateur(matricule),
    getSolde(matricule),
    getTransactions({ matricule }),
  ]);
  return { collaborateur, solde, transactions };
}

// Charge une fiche une seule fois : le composant est remonté (clé) si le matricule change.
export function useFicheCollaborateur(matricule: string) {
  const [etat, setEtat] = useState<EtatFiche>({ statut: "chargement" });

  useEffect(() => {
    let annule = false;
    chargerFiche(matricule)
      .then((donnees) => !annule && setEtat({ statut: "pret", donnees }))
      .catch((exception: unknown) => {
        if (annule) return;
        const introuvable = estErreurApi(exception) && exception.code === "MATRICULE_INCONNU";
        setEtat(introuvable ? { statut: "introuvable" } : { statut: "erreur", message: messageErreur(exception) });
      });
    return () => {
      annule = true;
    };
  }, [matricule]);

  const modifierDonnees = useCallback((modification: (donnees: DonneesFiche) => DonneesFiche) => {
    setEtat((actuel) => (actuel.statut === "pret" ? { statut: "pret", donnees: modification(actuel.donnees) } : actuel));
  }, []);

  // Après un débit : le solde et l'historique reflètent l'opération sans recharger la page.
  const appliquerDebit = useCallback(
    (transaction: Transaction) =>
      modifierDonnees((donnees) => ({
        ...donnees,
        solde: { ...donnees.solde, solde: transaction.soldeApres, derniereMaj: transaction.date },
        transactions: [transaction, ...donnees.transactions],
      })),
    [modifierDonnees],
  );

  const appliquerCollaborateur = useCallback(
    (collaborateur: CollaborateurPublic) => modifierDonnees((donnees) => ({ ...donnees, collaborateur })),
    [modifierDonnees],
  );

  return { etat, appliquerDebit, appliquerCollaborateur };
}
