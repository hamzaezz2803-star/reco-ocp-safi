import type { Solde, Statistiques, Transaction } from "@/types";
import { exigerAdmin } from "./acces";
import { ErreurApi } from "./erreurs";
import { attendre, depuisCentimes, versCentimes } from "./outils";
import { lireDonnees, type Donnees } from "./stockage";

const DUREE_30_JOURS_MS = 30 * 24 * 60 * 60 * 1000;

export function trouverSolde(donnees: Donnees, matricule: string): Solde {
  const solde = donnees.soldes.find((s) => s.matricule === matricule);
  if (solde === undefined) throw new ErreurApi("MATRICULE_INCONNU");
  return solde;
}

function sommeCentimes(montants: number[]): number {
  return montants.reduce((total, montant) => total + versCentimes(montant), 0);
}

export async function getSoldes(): Promise<Solde[]> {
  await attendre();
  const donnees = lireDonnees();
  exigerAdmin(donnees);
  return donnees.soldes;
}

export async function getSolde(matricule: string): Promise<Solde> {
  await attendre();
  const donnees = lireDonnees();
  exigerAdmin(donnees);
  return trouverSolde(donnees, matricule);
}

function totalParType(transactions: Transaction[], type: Transaction["type"]): number {
  const montants = transactions.filter((t) => t.type === type).map((t) => t.montant);
  return depuisCentimes(sommeCentimes(montants));
}

export async function getStats(): Promise<Statistiques> {
  await attendre();
  const donnees = lireDonnees();
  exigerAdmin(donnees);

  const debutPeriode = Date.now() - DUREE_30_JOURS_MS;
  const recentes = donnees.transactions.filter((t) => new Date(t.date).getTime() >= debutPeriode);
  const soldeTotalCentimes = sommeCentimes(donnees.soldes.map((s) => s.solde));
  const nombreSoldes = donnees.soldes.length;

  return {
    nombreCollaborateurs: donnees.collaborateurs.length,
    collaborateursActifs: donnees.collaborateurs.filter((c) => c.actif).length,
    soldeTotal: depuisCentimes(soldeTotalCentimes),
    soldeMoyen: nombreSoldes === 0 ? 0 : depuisCentimes(Math.round(soldeTotalCentimes / nombreSoldes)),
    totalCredits30Jours: totalParType(recentes, "CREDIT"),
    totalDebits30Jours: totalParType(recentes, "DEBIT"),
    nombreTransactions30Jours: recentes.length,
  };
}
