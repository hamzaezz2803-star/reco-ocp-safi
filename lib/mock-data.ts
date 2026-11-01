// Données fictives de démonstration.
// Ne pas importer depuis les pages : passer par lib/api.ts.
import type { Collaborateur, Service, Utilisateur } from "@/types";
import { genererSoldesEtTransactions } from "./generateur-transactions";

const GRAINE_DEMO = 2026;

type FicheCollaborateur = [matricule: string, nom: string, prenom: string, service: Service, actif: boolean];

const FICHES_COLLABORATEURS: FicheCollaborateur[] = [
  ["104215", "El Amrani", "Youssef", "Production", true],
  ["104238", "Benjelloun", "Fatima Zahra", "RH", true],
  ["104251", "Ouazzani", "Mohammed", "Maintenance", true],
  ["104267", "Lahlou", "Khadija", "Logistique", true],
  ["104282", "Tazi", "Hamza", "Production", true],
  ["104296", "Berrada", "Salma", "Qualité", true],
  ["104310", "Chraibi", "Abdelilah", "Sécurité", true],
  ["104324", "Alaoui", "Imane", "Finance", true],
  ["104339", "Bennani", "Rachid", "Maintenance", true],
  ["104353", "El Fassi", "Nadia", "Production", true],
  ["104368", "Kettani", "Omar", "Logistique", true],
  ["104372", "Sebti", "Meryem", "RH", true],
  ["104387", "Bouzidi", "Abdelkader", "Production", false],
  ["104401", "Naciri", "Hajar", "Qualité", true],
  ["104416", "Rami", "Said", "Sécurité", true],
  ["104430", "Moussaoui", "Zineb", "Maintenance", true],
  ["104445", "Haddaoui", "Mustapha", "Production", true],
  ["104459", "Idrissi", "Loubna", "Logistique", true],
  ["104463", "Benkirane", "Adil", "Maintenance", true],
  ["104478", "Zerouali", "Sanae", "Finance", true],
  ["104482", "Belhaj", "Khalid", "Production", true],
  ["104497", "Cherkaoui", "Asmae", "RH", true],
  ["104501", "Amrani", "Noureddine", "Sécurité", true],
  ["104516", "Filali", "Houda", "Production", true],
  ["104520", "Tahiri", "Brahim", "Logistique", false],
  ["104535", "Sqalli", "Ghizlane", "Qualité", true],
  ["104549", "Ait Benali", "Hassan", "Maintenance", true],
  ["104554", "Mansouri", "Kawtar", "Production", true],
  ["104568", "Ziani", "Ayoub", "Sécurité", true],
  ["104573", "Rhazi", "Samira", "Logistique", true],
];

// Mot de passe initial = matricule, à changer à la première connexion.
function creerCollaborateur([matricule, nom, prenom, service, actif]: FicheCollaborateur): Collaborateur {
  return {
    matricule,
    nom,
    prenom,
    service,
    actif,
    motDePasse: matricule,
    doitChangerMotDePasse: true,
    derniereConnexion: null,
  };
}

export const collaborateurs: Collaborateur[] = FICHES_COLLABORATEURS.map(creerCollaborateur);

export const { soldes, transactions } = genererSoldesEtTransactions(collaborateurs, GRAINE_DEMO);

export const utilisateurs: Utilisateur[] = [
  {
    id: "ADM-001",
    email: "superadmin@ocp.ma",
    nom: "Karim Benmoussa",
    role: "super_admin",
    actif: true,
    dateCreation: "2025-01-06T08:30:00.000Z",
    motDePasse: "Admin123",
  },
  {
    id: "ADM-002",
    email: "admin@ocp.ma",
    nom: "Laila Ouahbi",
    role: "admin",
    actif: true,
    dateCreation: "2025-03-17T09:15:00.000Z",
    motDePasse: "Admin123",
  },
];
