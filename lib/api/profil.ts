// Profil de l'administrateur connecté : accessible à tous les admins, pas seulement au super admin.
import type { Session, UtilisateurPublic } from "@/types";
import { exigerAdmin } from "./acces";
import { ErreurApi } from "./erreurs";
import { attendre, sansMotDePasseUtilisateur, texteNonVide } from "./outils";
import { enregistrerSession, lireDonnees, lireSession, modifierDonnees } from "./stockage";

export async function getMonProfil(): Promise<UtilisateurPublic> {
  await attendre();
  return sansMotDePasseUtilisateur(exigerAdmin(lireDonnees()));
}

// Seul le nom est modifiable par l'admin lui-même ; la session est mise à jour avec.
export async function modifierMonProfil(nom: string): Promise<Session> {
  await attendre();
  return modifierDonnees((donnees) => {
    const utilisateur = exigerAdmin(donnees);
    if (!texteNonVide(nom)) throw new ErreurApi("CHAMPS_INVALIDES");
    utilisateur.nom = nom.trim();

    const session = lireSession();
    if (session === null) throw new ErreurApi("NON_AUTHENTIFIE");
    const sessionMiseAJour: Session = { ...session, nom: utilisateur.nom };
    enregistrerSession(sessionMiseAJour);
    return sessionMiseAJour;
  });
}
