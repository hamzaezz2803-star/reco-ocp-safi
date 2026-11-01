import type {
  FiltresTransactions,
  OperationCredit,
  OperationDebit,
  ResultatCredit,
  SourceTransaction,
  Transaction,
  TransactionDetaillee,
  TypeTransaction,
} from "@/types";
import { exigerAdmin, trouverCollaborateur } from "./acces";
import { ErreurApi } from "./erreurs";
import { attendre, depuisCentimes, texteNonVide, verifierMontant, versCentimes } from "./outils";
import { trouverSolde } from "./soldes";
import { lireDonnees, modifierDonnees, type Donnees } from "./stockage";

const LIBELLE_CREDIT_PAR_DEFAUT = "Alimentation RECO";

// Une date courte (AAAA-MM-JJ) couvre toute la journée : on compare sur la même longueur.
function correspondAuxFiltres(transaction: Transaction, filtres: FiltresTransactions): boolean {
  const { matricule, type, source, dateDebut, dateFin, recherche } = filtres;
  const texte = recherche?.trim().toLowerCase();
  return (
    (matricule === undefined || transaction.matricule === matricule) &&
    (type === undefined || transaction.type === type) &&
    (source === undefined || transaction.source === source) &&
    (dateDebut === undefined || transaction.date.slice(0, dateDebut.length) >= dateDebut) &&
    (dateFin === undefined || transaction.date.slice(0, dateFin.length) <= dateFin) &&
    (!texte ||
      transaction.libelle.toLowerCase().includes(texte) ||
      transaction.reference.toLowerCase().includes(texte))
  );
}

// Les plus récentes en premier, tronquées à `limite` si elle est fournie.
export function filtrerTransactions(transactions: Transaction[], filtres: FiltresTransactions): Transaction[] {
  const triees = transactions
    .filter((transaction) => correspondAuxFiltres(transaction, filtres))
    .sort((a, b) => b.date.localeCompare(a.date));
  return filtres.limite === undefined ? triees : triees.slice(0, Math.max(0, filtres.limite));
}

function ajouterNomCollaborateur(donnees: Donnees, transaction: Transaction): TransactionDetaillee {
  const collaborateur = donnees.collaborateurs.find((c) => c.matricule === transaction.matricule);
  const nomCollaborateur = collaborateur ? `${collaborateur.prenom} ${collaborateur.nom}` : "Collaborateur inconnu";
  return { ...transaction, nomCollaborateur };
}

function prochainNumero(transactions: Transaction[]): string {
  const plusGrand = transactions.reduce((max, t) => Math.max(max, Number(t.id.replace("TRX-", "")) || 0), 0);
  return String(plusGrand + 1).padStart(5, "0");
}

interface NouvelleOperation {
  matricule: string;
  type: TypeTransaction;
  source: SourceTransaction;
  montant: number;
  libelle: string;
  reference?: string;
}

// Seul endroit qui modifie un solde : la transaction et le solde restent toujours alignés.
function appliquerOperation(donnees: Donnees, operation: NouvelleOperation): Transaction {
  const solde = trouverSolde(donnees, operation.matricule);
  const signe = operation.type === "CREDIT" ? 1 : -1;
  const nouveauSoldeCentimes = versCentimes(solde.solde) + signe * versCentimes(operation.montant);
  const maintenant = new Date().toISOString();
  const numero = prochainNumero(donnees.transactions);

  const transaction: Transaction = {
    id: `TRX-${numero}`,
    matricule: operation.matricule,
    type: operation.type,
    montant: operation.montant,
    soldeApres: depuisCentimes(nouveauSoldeCentimes),
    source: operation.source,
    reference: operation.reference ?? `PLT-${maintenant.slice(0, 10).replaceAll("-", "")}-${numero}`,
    libelle: operation.libelle,
    date: maintenant,
  };
  donnees.transactions.push(transaction);
  solde.solde = transaction.soldeApres;
  solde.derniereMaj = maintenant;
  return transaction;
}

export async function getTransactions(filtres: FiltresTransactions = {}): Promise<TransactionDetaillee[]> {
  await attendre();
  const donnees = lireDonnees();
  exigerAdmin(donnees);
  return filtrerTransactions(donnees.transactions, filtres).map((t) => ajouterNomCollaborateur(donnees, t));
}

// Simule le webhook RECO (déclenché ici par un admin). Si RECO renvoie un
// transactionId déjà reçu, on renvoie la transaction existante sans recréditer.
export async function crediter(operation: OperationCredit): Promise<ResultatCredit> {
  await attendre();
  return modifierDonnees((donnees) => {
    exigerAdmin(donnees);
    const transactionId = operation.transactionId.trim();
    if (!texteNonVide(transactionId)) throw new ErreurApi("CHAMPS_INVALIDES");

    const dejaRecue = donnees.transactions.find((t) => t.source === "RECO" && t.reference === transactionId);
    if (dejaRecue !== undefined) return { transaction: dejaRecue, dejaTraite: true };

    verifierMontant(operation.montant);
    // Un compte désactivé ne reçoit plus de rechargement : RECO est prévenu par l'erreur.
    if (!trouverCollaborateur(donnees, operation.matricule).actif) throw new ErreurApi("COMPTE_DESACTIVE");
    const transaction = appliquerOperation(donnees, {
      matricule: operation.matricule,
      type: "CREDIT",
      source: "RECO",
      montant: operation.montant,
      libelle: operation.libelle?.trim() || LIBELLE_CREDIT_PAR_DEFAUT,
      reference: transactionId,
    });
    return { transaction, dejaTraite: false };
  });
}

export async function debiter(operation: OperationDebit): Promise<Transaction> {
  await attendre();
  return modifierDonnees((donnees) => {
    exigerAdmin(donnees);
    verifierMontant(operation.montant);
    if (!texteNonVide(operation.libelle)) throw new ErreurApi("CHAMPS_INVALIDES");

    const collaborateur = trouverCollaborateur(donnees, operation.matricule);
    if (!collaborateur.actif) throw new ErreurApi("COMPTE_DESACTIVE");
    const solde = trouverSolde(donnees, operation.matricule);
    if (versCentimes(operation.montant) > versCentimes(solde.solde)) {
      throw new ErreurApi("SOLDE_INSUFFISANT");
    }

    return appliquerOperation(donnees, {
      matricule: operation.matricule,
      type: "DEBIT",
      source: "PLATEFORME",
      montant: operation.montant,
      libelle: operation.libelle.trim(),
    });
  });
}
