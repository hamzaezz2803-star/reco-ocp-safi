import type { ResultatConnexion, Session } from "@/types";
import { estErreurApi } from "@/lib/api";

export const CHEMIN_CONNEXION = "/login";
export const CHEMIN_ADMIN = "/admin";
export const CHEMIN_ESPACE = "/espace";
export const CHEMIN_CHANGER_MOT_DE_PASSE = "/espace/changer-mot-de-passe";

export function cheminAccueil(session: Session): string {
  return session.type === "admin" ? CHEMIN_ADMIN : CHEMIN_ESPACE;
}

// Un collaborateur avec un mot de passe provisoire doit d'abord le changer.
export function cheminApresConnexion({ session, doitChangerMotDePasse }: ResultatConnexion): string {
  if (session.type === "collaborateur" && doitChangerMotDePasse) return CHEMIN_CHANGER_MOT_DE_PASSE;
  return cheminAccueil(session);
}

export function messageErreur(erreur: unknown): string {
  return estErreurApi(erreur) ? erreur.message : "Une erreur inattendue est survenue. Veuillez réessayer.";
}
