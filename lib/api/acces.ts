// Contrôles d'accès : chaque fonction de l'API vérifie la session elle-même,
// comme le fera le backend, au lieu de faire confiance aux pages.
import type { Collaborateur, Utilisateur } from "@/types";
import { ErreurApi } from "./erreurs";
import { enregistrerSession, lireSession, type Donnees } from "./stockage";

// Une session dont le compte a été supprimé ou désactivé entre-temps est fermée.
function fermerSessionEtRefuser(code: "NON_AUTHENTIFIE" | "COMPTE_DESACTIVE"): never {
  enregistrerSession(null);
  throw new ErreurApi(code);
}

export function exigerAdmin(donnees: Donnees): Utilisateur {
  const session = lireSession();
  if (session === null) throw new ErreurApi("NON_AUTHENTIFIE");
  if (session.type !== "admin") throw new ErreurApi("ACCES_REFUSE");

  const utilisateur = donnees.utilisateurs.find((u) => u.id === session.id);
  if (utilisateur === undefined) fermerSessionEtRefuser("NON_AUTHENTIFIE");
  if (!utilisateur.actif) fermerSessionEtRefuser("COMPTE_DESACTIVE");
  return utilisateur;
}

export function exigerSuperAdmin(donnees: Donnees): Utilisateur {
  const utilisateur = exigerAdmin(donnees);
  if (utilisateur.role !== "super_admin") throw new ErreurApi("ACCES_REFUSE");
  return utilisateur;
}

// Le matricule vient uniquement de la session, jamais d'un paramètre.
export function exigerCollaborateur(donnees: Donnees): Collaborateur {
  const session = lireSession();
  if (session === null) throw new ErreurApi("NON_AUTHENTIFIE");
  if (session.type !== "collaborateur") throw new ErreurApi("ACCES_REFUSE");

  const collaborateur = donnees.collaborateurs.find((c) => c.matricule === session.id);
  if (collaborateur === undefined) fermerSessionEtRefuser("NON_AUTHENTIFIE");
  if (!collaborateur.actif) fermerSessionEtRefuser("COMPTE_DESACTIVE");
  return collaborateur;
}

export function trouverCollaborateur(donnees: Donnees, matricule: string): Collaborateur {
  const collaborateur = donnees.collaborateurs.find((c) => c.matricule === matricule);
  if (collaborateur === undefined) throw new ErreurApi("MATRICULE_INCONNU");
  return collaborateur;
}
