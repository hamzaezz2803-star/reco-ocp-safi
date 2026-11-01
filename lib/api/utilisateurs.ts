import type { ModificationUtilisateur, NouvelUtilisateur, Utilisateur, UtilisateurPublic } from "@/types";
import { exigerSuperAdmin } from "./acces";
import { ErreurApi } from "./erreurs";
import { attendre, sansMotDePasseUtilisateur, texteNonVide, verifierNouveauMotDePasse } from "./outils";
import { lireDonnees, modifierDonnees, type Donnees } from "./stockage";

const FORMAT_EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function trouverUtilisateur(donnees: Donnees, id: string): Utilisateur {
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
    if (!FORMAT_EMAIL.test(email)) throw new ErreurApi("EMAIL_INVALIDE");
    if (!texteNonVide(nouveau.nom)) throw new ErreurApi("CHAMPS_INVALIDES");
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
      motDePasse: nouveau.motDePasse,
    };
    donnees.utilisateurs.push(utilisateur);
    return sansMotDePasseUtilisateur(utilisateur);
  });
}

// Un super admin ne peut ni se désactiver ni se retirer ses droits :
// cela évite de se retrouver sans aucun super admin.
export async function modifierUtilisateur(
  id: string,
  modifications: ModificationUtilisateur,
): Promise<UtilisateurPublic> {
  await attendre();
  return modifierDonnees((donnees) => {
    const connecte = exigerSuperAdmin(donnees);
    const utilisateur = trouverUtilisateur(donnees, id);
    const { nom, role, actif } = modifications;

    const seRetireSesDroits = utilisateur.id === connecte.id && (actif === false || role === "admin");
    if (seRetireSesDroits) throw new ErreurApi("ACTION_INTERDITE");
    if (nom !== undefined && !texteNonVide(nom)) throw new ErreurApi("CHAMPS_INVALIDES");

    if (nom !== undefined) utilisateur.nom = nom.trim();
    if (role !== undefined) utilisateur.role = role;
    if (actif !== undefined) utilisateur.actif = actif;
    return sansMotDePasseUtilisateur(utilisateur);
  });
}
