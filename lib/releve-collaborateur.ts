// Relevé de compte d'un collaborateur : bloc d'identité, résumé et historique filtré.
import type { CollaborateurPublic, Transaction, TypeTransaction } from "@/types";
import { cleJour, dateDepuisCle } from "./dates";
import { dateLocalePourExcel } from "./export-excel-styles";
import { genererRapportExcel, type BlocInformations, type ColonneRapport, type LigneInformation } from "./export-excel";
import { formaterDate, formaterDateHeure, libelleOperation, libelleSource, libelleTypeTransaction } from "./format";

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

// Version remise au collaborateur : termes simples, sans source technique ni référence interne.
const COLONNES_COLLABORATEUR: ColonneRapport<Transaction>[] = [
  { entete: "Date", largeur: 18, format: "date", valeur: (t) => dateLocalePourExcel(t.date) },
  {
    entete: "Opération",
    largeur: 16,
    valeur: (t) => libelleOperation(t.type),
    style: (t) => (t.type === "CREDIT" ? "credit" : "debit"),
  },
  { entete: "Libellé", largeur: 34, valeur: (t) => t.libelle },
  { entete: "Montant", largeur: 16, format: "montant", valeur: (t) => t.montant },
  { entete: "Solde après", largeur: 16, format: "montant", valeur: (t) => t.soldeApres },
];

type VersionReleve = "admin" | "collaborateur";

// Les totaux s'affichent sous la colonne « Montant », leur libellé dans la colonne juste avant.
const VERSIONS: Record<
  VersionReleve,
  { colonnes: ColonneRapport<Transaction>[]; colonneTotaux: number; totalCredit: string; totalDebit: string; filtres: Record<TypeTransaction | "", string> }
> = {
  admin: {
    colonnes: COLONNES_TRANSACTIONS,
    colonneTotaux: 2,
    totalCredit: "Total crédité",
    totalDebit: "Total débité",
    filtres: { "": "Tous les types", CREDIT: "Crédits uniquement", DEBIT: "Débits uniquement" },
  },
  collaborateur: {
    colonnes: COLONNES_COLLABORATEUR,
    colonneTotaux: 3,
    totalCredit: "Total rechargé",
    totalDebit: "Total dépensé",
    filtres: { "": "Toutes les opérations", CREDIT: "Rechargements uniquement", DEBIT: "Dépenses uniquement" },
  },
};

export interface DonneesReleve {
  // « collaborateur » pour le relevé téléchargé depuis l'espace collaborateur.
  version: VersionReleve;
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

function totaux(transactions: Transaction[], version: VersionReleve): LigneInformation[] {
  const { totalCredit, totalDebit } = VERSIONS[version];
  return [
    { libelle: totalCredit, valeur: total(transactions, "CREDIT"), format: "montant", style: "credit" },
    { libelle: totalDebit, valeur: total(transactions, "DEBIT"), format: "montant", style: "debit" },
  ];
}

function blocResume({ version, solde, transactions, dateDebut, dateFin, type }: DonneesReleve): BlocInformations {
  return {
    titre: "Résumé",
    lignes: [
      { libelle: "Solde actuel", valeur: solde, format: "montant", style: "grand" },
      { libelle: "Période exportée", valeur: libellePeriode(dateDebut, dateFin) },
      { libelle: "Type d'opérations", valeur: VERSIONS[version].filtres[type] },
      { libelle: "Nombre d'opérations", valeur: transactions.length },
      ...totaux(transactions, version),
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
  const { transactions, version } = donnees;
  return genererRapportExcel({
    titre: "Relevé de compte collaborateur",
    nomOnglet: "Relevé",
    blocs: [blocCollaborateur(donnees.collaborateur), blocResume(donnees)],
    colonnes: VERSIONS[version].colonnes,
    lignes: transactions,
    totaux: totaux(transactions, version),
    colonneTotaux: VERSIONS[version].colonneTotaux,
    exportePar: donnees.exportePar,
  });
}
