"use client";

import { useCallback, useState } from "react";
import type { NatureReponse, ReponseSimulee, RequeteRechargement } from "@/lib/simulation-reco";
import { formaterMontant } from "@/lib/format";

const CLE_JOURNAL = "reco-solde:journal-reco";
const TAILLE_MAXIMALE = 20;

export interface EntreeJournal {
  id: string;
  date: string;
  transactionId: string;
  matricule: string;
  // null si le montant saisi n'était pas un nombre.
  montant: number | null;
  codeHttp: number;
  nature: NatureReponse;
  resultat: string;
}

// Journal propre à l'onglet (sessionStorage) : conservé en changeant de page, oublié à la fermeture.
function lireJournal(): EntreeJournal[] {
  try {
    const brut = sessionStorage.getItem(CLE_JOURNAL);
    return brut ? (JSON.parse(brut) as EntreeJournal[]) : [];
  } catch {
    return [];
  }
}

function enregistrerJournal(entrees: EntreeJournal[]): void {
  try {
    sessionStorage.setItem(CLE_JOURNAL, JSON.stringify(entrees));
  } catch {
    // Stockage indisponible : le journal reste en mémoire jusqu'au rechargement.
  }
}

function resumerResultat(reponse: ReponseSimulee): string {
  if (reponse.nature === "dejaTraite") return "Déjà traité : aucun nouveau crédit";
  if (reponse.nature === "succes" && reponse.nouveauSolde !== undefined) {
    return `Crédité, nouveau solde ${formaterMontant(reponse.nouveauSolde)}`;
  }
  return String(reponse.corps.erreur ?? "Erreur");
}

export function useJournalEnvois() {
  // La page n'est rendue que dans le navigateur (après vérification de session) : lecture directe.
  const [entrees, setEntrees] = useState<EntreeJournal[]>(lireJournal);

  const ajouter = useCallback((requete: RequeteRechargement, reponse: ReponseSimulee) => {
    const entree: EntreeJournal = {
      id: crypto.randomUUID(),
      date: new Date().toISOString(),
      transactionId: requete.transactionId,
      matricule: requete.matricule,
      montant: Number.isFinite(requete.montant) ? requete.montant : null,
      codeHttp: reponse.codeHttp,
      nature: reponse.nature,
      resultat: resumerResultat(reponse),
    };
    setEntrees((actuelles) => {
      const suivantes = [entree, ...actuelles].slice(0, TAILLE_MAXIMALE);
      enregistrerJournal(suivantes);
      return suivantes;
    });
  }, []);

  const vider = useCallback(() => {
    enregistrerJournal([]);
    setEntrees([]);
  }, []);

  return { entrees, ajouter, vider };
}
