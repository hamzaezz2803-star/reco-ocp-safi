// Fonctions de l'espace collaborateur : le matricule vient toujours de la session,
// un collaborateur ne peut donc jamais lire les données d'un autre.
import type { CollaborateurPublic, FiltresMesTransactions, Solde, Transaction } from "@/types";
import { exigerCollaborateur } from "./acces";
import { attendre, sansMotDePasseCollaborateur } from "./outils";
import { trouverSolde } from "./soldes";
import { lireDonnees } from "./stockage";
import { filtrerTransactions } from "./transactions";

export async function getMonSolde(): Promise<Solde> {
  await attendre();
  const donnees = lireDonnees();
  const collaborateur = exigerCollaborateur(donnees);
  return trouverSolde(donnees, collaborateur.matricule);
}

export async function getMesTransactions(filtres: FiltresMesTransactions = {}): Promise<Transaction[]> {
  await attendre();
  const donnees = lireDonnees();
  const collaborateur = exigerCollaborateur(donnees);
  // Le matricule de la session est placé en dernier : il écrase toute valeur glissée dans les filtres.
  return filtrerTransactions(donnees.transactions, { ...filtres, matricule: collaborateur.matricule });
}

// Informations du collaborateur connecté, sans mot de passe.
export async function getMonCompte(): Promise<CollaborateurPublic> {
  await attendre();
  return sansMotDePasseCollaborateur(exigerCollaborateur(lireDonnees()));
}
