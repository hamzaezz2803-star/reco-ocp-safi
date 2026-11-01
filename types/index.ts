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
