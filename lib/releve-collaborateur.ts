// Relevé de compte d'un collaborateur : bloc d'identité, résumé et historique filtré.
import type { CollaborateurPublic, Transaction, TypeTransaction } from "@/types";
import { cleJour, dateDepuisCle } from "./dates";
import { dateLocalePourExcel } from "./export-excel-styles";
import { genererRapportExcel, type BlocInformations, type ColonneRapport } from "./export-excel";
import { formaterDate, formaterDateHeure, libelleSource, libelleTypeTransaction } from "./format";

// Colonnes d'un historique de transactions : réutilisables pour l'export de /admin/transactions.
export const COLONNES_TRANSACTIONS: ColonneRapport<Transaction>[] = [
  { entete: "Date", largeur: 18, format: "date", valeur: (t) => dateLocalePourExcel(t.date) },
  {
    entete: "Type",
    largeur: 14,
    valeur: (t) => libelleTypeTransaction(t.type),
    style: (t) => (t.type === "CREDIT" ? "credit" : "debit"),
  },
  { entete: "Montant", largeur: 16, format: "montant", valeur: (t) => t.montant },
  { entete: "Solde après", largeur: 16, format: "montant", valeur: (t) => t.soldeApres },
  { entete: "Source", largeur: 12, valeur: (t) => libelleSource(t.source) },
  { entete: "Référence", largeur: 24, valeur: (t) => t.reference },
  { entete: "Libellé", largeur: 32, valeur: (t) => t.libelle },
];
// Les totaux s'affichent sous la colonne « Montant », libellé dans la colonne « Type ».
const COLONNE_TOTAUX = 2;

export interface DonneesReleve {
  collaborateur: CollaborateurPublic;
  solde: number;
  // Transactions déjà filtrées et triées comme à l'écran.
  transactions: Transaction[];
  dateDebut: string;
  dateFin: string;
  type: TypeTransaction | "";
  exportePar: string;
}

function total(transactions: Transaction[], type: TypeTransaction): number {
  const centimes = transactions.filter((t) => t.type === type).reduce((somme, t) => somme + Math.round(t.montant * 100), 0);
  return centimes / 100;
}

function libellePeriode(dateDebut: string, dateFin: string): string {
  const debut = dateDebut && formaterDate(dateDepuisCle(dateDebut));
  const fin = dateFin && formaterDate(dateDepuisCle(dateFin));
  if (debut && fin) return `Du ${debut} au ${fin}`;
  if (debut) return `À partir du ${debut}`;
  if (fin) return `Jusqu'au ${fin}`;
  return "Toutes les opérations";
}

const LIBELLES_FILTRE_TYPE = { "": "Tous les types", CREDIT: "Crédits uniquement", DEBIT: "Débits uniquement" };

function blocCollaborateur(collaborateur: CollaborateurPublic): BlocInformations {
  return {
    titre: "Informations du collaborateur",
    lignes: [
      { libelle: "Nom complet", valeur: `${collaborateur.prenom} ${collaborateur.nom}` },
      { libelle: "Matricule", valeur: collaborateur.matricule },
      { libelle: "Service", valeur: collaborateur.service },
      { libelle: "Statut du compte", valeur: collaborateur.actif ? "Actif" : "Désactivé" },
      {
        libelle: "Dernière connexion",
        valeur: collaborateur.derniereConnexion ? formaterDateHeure(collaborateur.derniereConnexion) : "Jamais connecté",
      },
    ],
  };
}

function blocResume({ solde, transactions, dateDebut, dateFin, type }: DonneesReleve): BlocInformations {
  return {
    titre: "Résumé",
    lignes: [
      { libelle: "Solde actuel", valeur: solde, format: "montant", style: "grand" },
      { libelle: "Période exportée", valeur: libellePeriode(dateDebut, dateFin) },
      { libelle: "Type d'opérations", valeur: LIBELLES_FILTRE_TYPE[type] },
      { libelle: "Nombre d'opérations", valeur: transactions.length },
      { libelle: "Total crédité", valeur: total(transactions, "CREDIT"), format: "montant", style: "credit" },
      { libelle: "Total débité", valeur: total(transactions, "DEBIT"), format: "montant", style: "debit" },
    ],
  };
}

// « releve_104215_El-Amrani_2026-11-01.xlsx » : sans accents ni espaces, lisible par tous les systèmes.
export function nomFichierReleve(collaborateur: CollaborateurPublic): string {
  const nom = collaborateur.nom
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .replace(/[^A-Za-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
  return `${["releve", collaborateur.matricule, nom, cleJour(new Date())].filter(Boolean).join("_")}.xlsx`;
}

export function exporterReleveCollaborateur(donnees: DonneesReleve): Promise<Blob> {
  const { transactions } = donnees;
  return genererRapportExcel({
    titre: "Relevé de compte collaborateur",
    nomOnglet: "Relevé",
    blocs: [blocCollaborateur(donnees.collaborateur), blocResume(donnees)],
    colonnes: COLONNES_TRANSACTIONS,
    lignes: transactions,
    totaux: [
      { libelle: "Total crédité", valeur: total(transactions, "CREDIT"), format: "montant", style: "credit" },
      { libelle: "Total débité", valeur: total(transactions, "DEBIT"), format: "montant", style: "debit" },
    ],
    colonneTotaux: COLONNE_TOTAUX,
    exportePar: donnees.exportePar,
  });
}
