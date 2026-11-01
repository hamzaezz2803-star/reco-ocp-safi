"use client";

import { useSyncExternalStore } from "react";

const CLE_SIDEBAR_REDUITE = "reco-solde:sidebar-reduite";

// Valeur gardée en mémoire si localStorage est indisponible.
let reduiteEnMemoire = false;
const abonnes = new Set<() => void>();

function lireReduite(): boolean {
  try {
    return localStorage.getItem(CLE_SIDEBAR_REDUITE) === "oui";
  } catch {
    return reduiteEnMemoire;
  }
}

function enregistrerReduite(reduite: boolean): void {
  reduiteEnMemoire = reduite;
  try {
    localStorage.setItem(CLE_SIDEBAR_REDUITE, reduite ? "oui" : "non");
  } catch {
    // Stockage indisponible : l'état reste valable jusqu'au rechargement.
  }
  abonnes.forEach((rappel) => rappel());
}

function abonner(rappel: () => void): () => void {
  abonnes.add(rappel);
  return () => abonnes.delete(rappel);
}

function reduiteServeur(): boolean {
  return false;
}

// État réduit / ouvert de la barre latérale admin (bureau uniquement), conservé entre les visites.
export function useSidebarReduite() {
  const reduite = useSyncExternalStore(abonner, lireReduite, reduiteServeur);
  const basculerReduite = () => enregistrerReduite(!reduite);
  return { reduite, basculerReduite };
}
