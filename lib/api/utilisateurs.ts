import type { ModificationUtilisateur, NouvelUtilisateur, Utilisateur, UtilisateurPublic } from "@/types";
import { genererMotDePasseProvisoire } from "@/lib/mot-de-passe";
import { exigerSuperAdmin } from "./acces";
import { ErreurApi } from "./erreurs";
import { attendre, sansMotDePasseUtilisateur, texteNonVide, verifierNouveauMotDePasse } from "./outils";
import { lireDonnees, modifierDonnees, type Donnees } from "./stockage";

const FORMAT_EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function trouverUtilisateur(donnees: Donnees, id: string): Utilisateur {
  const utilisateur = donnees.utilisateurs.find((u) => u.id === id);
  if (utilisateur === undefined) throw new ErreurApi("UTILISATEUR_INCONNU");
  return utilisateur;
}

function prochainId(utilisateurs: Utilisateur[]): string {
  const plusGrand = utilisateurs.reduce((max, u) => Math.max(max, Number(u.id.replace("ADM-", "")) || 0), 0);
  return `ADM-${String(plusGrand + 1).padStart(3, "0")}`;
}

export async function getUtilisateurs(): Promise<UtilisateurPublic[]> {
  await attendre();
  const donnees = lireDonnees();
  exigerSuperAdmin(donnees);
  return donnees.utilisateurs.map(sansMotDePasseUtilisateur);
}

export async function ajouterUtilisateur(nouveau: NouvelUtilisateur): Promise<UtilisateurPublic> {
  await attendre();
  return modifierDonnees((donnees) => {
    exigerSuperAdmin(donnees);
    const email = nouveau.email.trim().toLowerCase();
    if (!texteNonVide(nouveau.nom)) throw new ErreurApi("CHAMPS_INVALIDES");
    if (!FORMAT_EMAIL.test(email)) throw new ErreurApi("EMAIL_INVALIDE");
    if (donnees.utilisateurs.some((u) => u.email.toLowerCase() === email)) {
      throw new ErreurApi("EMAIL_EXISTANT");
    }
    verifierNouveauMotDePasse("", nouveau.motDePasse);

    const utilisateur: Utilisateur = {
      id: prochainId(donnees.utilisateurs),
      email,
      nom: nouveau.nom.trim(),
      role: nouveau.role,
      actif: true,
      dateCreation: new Date().toISOString(),
      motDePasse: nouveau.motDePasse,
    };
    donnees.utilisateurs.push(utilisateur);
    return sansMotDePasseUtilisateur(utilisateur);
  });
}

// Règles de sécurité : on ne touche ni à son propre rôle ni à son propre statut,
// et il reste toujours au moins un super admin actif pour gérer les comptes.
function verifierModificationAutorisee(
  donnees: Donnees,
  connecte: Utilisateur,
  cible: Utilisateur,
  { role, actif }: ModificationUtilisateur,
): void {
  const changeRole = role !== undefined && role !== cible.role;
  const changeStatut = actif !== undefined && actif !== cible.actif;
  if (cible.id === connecte.id && (changeRole || changeStatut)) throw new ErreurApi("AUTO_MODIFICATION_INTERDITE");

  const perdSesDroits = cible.role === "super_admin" && cible.actif && (role === "admin" || actif === false);
  const autresSuperAdminsActifs = donnees.utilisateurs.filter(
    (u) => u.id !== cible.id && u.role === "super_admin" && u.actif,
  ).length;
  if (perdSesDroits && autresSuperAdminsActifs === 0) throw new ErreurApi("DERNIER_SUPER_ADMIN");
}

export async function modifierUtilisateur(
  id: string,
  modifications: ModificationUtilisateur,
): Promise<UtilisateurPublic> {
  await attendre();
  return modifierDonnees((donnees) => {
    const connecte = exigerSuperAdmin(donnees);
    const utilisateur = trouverUtilisateur(donnees, id);
    const { nom, role, actif } = modifications;
    if (nom !== undefined && !texteNonVide(nom)) throw new ErreurApi("CHAMPS_INVALIDES");
    verifierModificationAutorisee(donnees, connecte, utilisateur, modifications);

    if (nom !== undefined) utilisateur.nom = nom.trim();
    if (role !== undefined) utilisateur.role = role;
    if (actif !== undefined) utilisateur.actif = actif;
    return sansMotDePasseUtilisateur(utilisateur);
  });
}

// Renvoie le mot de passe provisoire une seule fois : il n'est plus jamais redonné ensuite.
export async function reinitialiserMotDePasseUtilisateur(id: string): Promise<string> {
  await attendre();
  return modifierDonnees((donnees) => {
    exigerSuperAdmin(donnees);
    const utilisateur = trouverUtilisateur(donnees, id);
    const provisoire = genererMotDePasseProvisoire();
    utilisateur.motDePasse = provisoire;
    return provisoire;
  });
}
