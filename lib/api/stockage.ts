// Persistance de démo dans localStorage, avec repli en mémoire si le stockage
// est indisponible (navigation privée, rendu serveur, quota dépassé...).
import type { Collaborateur, Session, Solde, Transaction, Utilisateur } from "@/types";
import * as donneesFictives from "@/lib/mock-data";

export interface Donnees {
  collaborateurs: Collaborateur[];
  soldes: Solde[];
  transactions: Transaction[];
  utilisateurs: Utilisateur[];
}

// Changer la version invalide les données déjà enregistrées chez les testeurs.
const CLE_DONNEES = "reco-solde:donnees:v2";
const CLE_SESSION = "reco-solde:session:v1";

let donneesEnMemoire: Donnees = creerDonneesInitiales();
let sessionEnMemoire: Session | null = null;

function creerDonneesInitiales(): Donnees {
  return structuredClone({
    collaborateurs: donneesFictives.collaborateurs,
    soldes: donneesFictives.soldes,
    transactions: donneesFictives.transactions,
    utilisateurs: donneesFictives.utilisateurs,
  });
}

function lireStockage<T>(cle: string): T | null {
  try {
    const brut = window.localStorage.getItem(cle);
    return brut === null ? null : (JSON.parse(brut) as T);
  } catch {
    return null;
  }
}

function ecrireStockage(cle: string, valeur: unknown): void {
  try {
    if (valeur === null) window.localStorage.removeItem(cle);
    else window.localStorage.setItem(cle, JSON.stringify(valeur));
  } catch {
    // Stockage indisponible : la copie en mémoire reste la référence.
  }
}

// Renvoie toujours une copie : les appelants peuvent la modifier sans effet de bord.
export function lireDonnees(): Donnees {
  return lireStockage<Donnees>(CLE_DONNEES) ?? structuredClone(donneesEnMemoire);
}

export function enregistrerDonnees(donnees: Donnees): void {
  donneesEnMemoire = structuredClone(donnees);
  ecrireStockage(CLE_DONNEES, donnees);
}

// Applique une modification puis l'enregistre ; rien n'est enregistré si elle lève une erreur.
export function modifierDonnees<T>(modification: (donnees: Donnees) => T): T {
  const donnees = lireDonnees();
  const resultat = modification(donnees);
  enregistrerDonnees(donnees);
  return resultat;
}

export function remettreDonneesInitiales(): void {
  enregistrerDonnees(creerDonneesInitiales());
}

export function lireSession(): Session | null {
  return lireStockage<Session>(CLE_SESSION) ?? sessionEnMemoire;
}

export function enregistrerSession(session: Session | null): void {
  sessionEnMemoire = session;
  ecrireStockage(CLE_SESSION, session);
}
