// Types partagés de l'application.
// Les dates sont des chaînes ISO 8601 : elles restent sérialisables
// (localStorage aujourd'hui, réponses JSON de la future API demain).

export type Devise = "MAD";

export type Service =
  | "Production"
  | "Maintenance"
  | "Logistique"
  | "RH"
  | "Sécurité"
  | "Qualité"
  | "Finance";

export type TypeTransaction = "CREDIT" | "DEBIT";

// RECO alimente le solde, la plateforme enregistre les consommations.
export type SourceTransaction = "RECO" | "PLATEFORME";

export type RoleAdmin = "super_admin" | "admin";

export type TypeSession = "admin" | "collaborateur";

export interface Collaborateur {
  matricule: string;
  nom: string;
  prenom: string;
  service: Service;
  actif: boolean;
  // En clair uniquement pour la démo : sera remplacé par un hash bcrypt côté serveur.
  motDePasse: string;
  doitChangerMotDePasse: boolean;
  derniereConnexion: string | null;
}

export interface Solde {
  matricule: string;
  solde: number;
  devise: Devise;
  derniereMaj: string;
}

export interface Transaction {
  id: string;
  matricule: string;
  type: TypeTransaction;
  montant: number;
  soldeApres: number;
  source: SourceTransaction;
  reference: string;
  libelle: string;
  date: string;
}

export interface Utilisateur {
  id: string;
  email: string;
  nom: string;
  role: RoleAdmin;
  actif: boolean;
  // En clair uniquement pour la démo : sera remplacé par un hash bcrypt côté serveur.
  motDePasse: string;
}

export interface Session {
  type: TypeSession;
  // Identifiant de l'admin, ou matricule du collaborateur.
  id: string;
  nom: string;
  // Présent uniquement pour une session admin.
  role?: RoleAdmin;
}

// Versions sans mot de passe : les seules renvoyées aux pages.
export type CollaborateurPublic = Omit<Collaborateur, "motDePasse">;
export type UtilisateurPublic = Omit<Utilisateur, "motDePasse">;

export interface ResultatConnexion {
  session: Session;
  doitChangerMotDePasse: boolean;
}

export type NouveauCollaborateur = Pick<Collaborateur, "matricule" | "nom" | "prenom" | "service"> &
  Partial<Pick<Collaborateur, "actif">>;

export type ModificationCollaborateur = Partial<Pick<Collaborateur, "nom" | "prenom" | "service" | "actif">>;

export type NouvelUtilisateur = Pick<Utilisateur, "email" | "nom" | "role" | "motDePasse">;

export type ModificationUtilisateur = Partial<Pick<Utilisateur, "nom" | "role" | "actif">>;

export interface FiltresTransactions {
  matricule?: string;
  type?: TypeTransaction;
  source?: SourceTransaction;
  // Dates ISO incluses (AAAA-MM-JJ ou date complète).
  dateDebut?: string;
  dateFin?: string;
  // Recherche libre sur le libellé ou la référence.
  recherche?: string;
}

export type FiltresMesTransactions = Omit<FiltresTransactions, "matricule">;

export interface OperationCredit {
  // Identifiant envoyé par RECO : garantit qu'un même crédit n'est appliqué qu'une fois.
  transactionId: string;
  matricule: string;
  montant: number;
  libelle?: string;
}

export interface ResultatCredit {
  transaction: Transaction;
  // Vrai si RECO a renvoyé un crédit déjà appliqué : le solde n'a pas bougé.
  dejaTraite: boolean;
}

export interface OperationDebit {
  matricule: string;
  montant: number;
  libelle: string;
}

export interface Statistiques {
  nombreCollaborateurs: number;
  collaborateursActifs: number;
  soldeTotal: number;
  soldeMoyen: number;
  totalCredits30Jours: number;
  totalDebits30Jours: number;
  nombreTransactions30Jours: number;
}

export type CodeErreur =
  | "NON_AUTHENTIFIE"
  | "ACCES_REFUSE"
  | "IDENTIFIANTS_INVALIDES"
  | "COMPTE_DESACTIVE"
  | "MOT_DE_PASSE_INCORRECT"
  | "MOT_DE_PASSE_INVALIDE"
  | "MATRICULE_INCONNU"
  | "MATRICULE_EXISTANT"
  | "UTILISATEUR_INCONNU"
  | "EMAIL_EXISTANT"
  | "EMAIL_INVALIDE"
  | "CHAMPS_INVALIDES"
  | "MONTANT_INVALIDE"
  | "SOLDE_INSUFFISANT"
  | "ACTION_INTERDITE";
