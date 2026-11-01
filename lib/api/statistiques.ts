import type { ActiviteJour, Statistiques, TotalOperations, Transaction, TypeTransaction } from "@/types";
import { cleJour, derniersJours } from "@/lib/dates";
import { exigerAdmin } from "./acces";
import { attendre, depuisCentimes, versCentimes } from "./outils";
import { lireDonnees } from "./stockage";

const NOMBRE_JOURS_ACTIVITE = 7;

function sommeCentimes(montants: number[]): number {
  return montants.reduce((total, montant) => total + versCentimes(montant), 0);
}

function totaliser(transactions: Transaction[], type: TypeTransaction): TotalOperations {
  const montants = transactions.filter((t) => t.type === type).map((t) => t.montant);
  return { nombre: montants.length, montant: depuisCentimes(sommeCentimes(montants)) };
}

// Regroupe les transactions par jour local, une seule passe sur l'historique.
function grouperParJour(transactions: Transaction[]): Map<string, Transaction[]> {
  const parJour = new Map<string, Transaction[]>();
  for (const transaction of transactions) {
    const jour = cleJour(new Date(transaction.date));
    parJour.set(jour, [...(parJour.get(jour) ?? []), transaction]);
  }
  return parJour;
}

function activiteDuJour(jour: string, parJour: Map<string, Transaction[]>): ActiviteJour {
  const transactions = parJour.get(jour) ?? [];
  return { jour, credits: totaliser(transactions, "CREDIT"), debits: totaliser(transactions, "DEBIT") };
}

export async function getStats(): Promise<Statistiques> {
  await attendre();
  const donnees = lireDonnees();
  exigerAdmin(donnees);

  const parJour = grouperParJour(donnees.transactions);
  const activite7Jours = derniersJours(NOMBRE_JOURS_ACTIVITE).map((jour) => activiteDuJour(jour, parJour));
  const aujourdHui = activite7Jours[activite7Jours.length - 1];
  const soldeTotalCentimes = sommeCentimes(donnees.soldes.map((s) => s.solde));
  const nombreSoldes = donnees.soldes.length;

  return {
    nombreCollaborateurs: donnees.collaborateurs.length,
    collaborateursActifs: donnees.collaborateurs.filter((c) => c.actif).length,
    soldeTotal: depuisCentimes(soldeTotalCentimes),
    soldeMoyen: nombreSoldes === 0 ? 0 : depuisCentimes(Math.round(soldeTotalCentimes / nombreSoldes)),
    creditsDuJour: aujourdHui.credits,
    debitsDuJour: aujourdHui.debits,
    activite7Jours,
  };
}
