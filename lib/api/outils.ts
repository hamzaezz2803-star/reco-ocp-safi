import type { Collaborateur, CollaborateurPublic, Utilisateur, UtilisateurPublic } from "@/types";
import { ErreurApi } from "./erreurs";

const DELAI_SIMULE_MS = 300;
const LONGUEUR_MINIMALE_MOT_DE_PASSE = 8;

// Simule la latence réseau pour que les pages gèrent déjà les états de chargement.
export function attendre(): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, DELAI_SIMULE_MS));
}

// Calculs en centimes pour éviter les erreurs d'arrondi des nombres à virgule.
export function versCentimes(montant: number): number {
  return Math.round(montant * 100);
}

export function depuisCentimes(centimes: number): number {
  return centimes / 100;
}

export function verifierMontant(montant: number): void {
  const estValide =
    Number.isFinite(montant) && montant > 0 && Math.abs(versCentimes(montant) - montant * 100) < 1e-6;
  if (!estValide) throw new ErreurApi("MONTANT_INVALIDE");
}

export function verifierNouveauMotDePasse(ancien: string, nouveau: string): void {
  if (nouveau.length < LONGUEUR_MINIMALE_MOT_DE_PASSE || nouveau === ancien) {
    throw new ErreurApi("MOT_DE_PASSE_INVALIDE");
  }
}

export function texteNonVide(valeur: string | undefined): boolean {
  return valeur !== undefined && valeur.trim().length > 0;
}

export function sansMotDePasseCollaborateur(collaborateur: Collaborateur): CollaborateurPublic {
  const copie: Partial<Collaborateur> = { ...collaborateur };
  delete copie.motDePasse;
  return copie as CollaborateurPublic;
}

export function sansMotDePasseUtilisateur(utilisateur: Utilisateur): UtilisateurPublic {
  const copie: Partial<Utilisateur> = { ...utilisateur };
  delete copie.motDePasse;
  return copie as UtilisateurPublic;
}
