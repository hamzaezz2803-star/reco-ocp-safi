import type { Collaborateur, ResultatConnexion, Session } from "@/types";
import { exigerAdmin, exigerCollaborateur } from "./acces";
import { ErreurApi, estErreurApi } from "./erreurs";
import { attendre, verifierNouveauMotDePasse } from "./outils";
import { enregistrerSession, lireDonnees, lireSession, modifierDonnees } from "./stockage";

// Compte inconnu et mauvais mot de passe donnent la même erreur, pour ne pas
// révéler quels identifiants existent. Le statut désactivé n'est indiqué
// qu'une fois le mot de passe vérifié.
export async function loginAdmin(email: string, motDePasse: string): Promise<ResultatConnexion> {
  await attendre();
  const emailNormalise = email.trim().toLowerCase();
  const utilisateur = lireDonnees().utilisateurs.find((u) => u.email.toLowerCase() === emailNormalise);

  if (utilisateur === undefined || utilisateur.motDePasse !== motDePasse) {
    throw new ErreurApi("IDENTIFIANTS_INVALIDES");
  }
  if (!utilisateur.actif) throw new ErreurApi("COMPTE_DESACTIVE");

  const session: Session = { type: "admin", id: utilisateur.id, nom: utilisateur.nom, role: utilisateur.role };
  enregistrerSession(session);
  return { session, doitChangerMotDePasse: false };
}

export async function loginCollaborateur(matricule: string, motDePasse: string): Promise<ResultatConnexion> {
  await attendre();
  return modifierDonnees((donnees) => {
    const collaborateur = donnees.collaborateurs.find((c) => c.matricule === matricule.trim());

    if (collaborateur === undefined || collaborateur.motDePasse !== motDePasse) {
      throw new ErreurApi("IDENTIFIANTS_INVALIDES");
    }
    if (!collaborateur.actif) throw new ErreurApi("COMPTE_DESACTIVE");

    collaborateur.derniereConnexion = new Date().toISOString();
    const session = sessionCollaborateur(collaborateur);
    enregistrerSession(session);
    return { session, doitChangerMotDePasse: collaborateur.doitChangerMotDePasse };
  });
}

export async function logout(): Promise<void> {
  await attendre();
  enregistrerSession(null);
}

// Renvoie null si le compte de la session n'existe plus ou a été désactivé.
// Pour un collaborateur, l'obligation de changer de mot de passe est relue dans les données :
// une réinitialisation faite par un admin s'applique donc dès la page suivante.
export async function getSession(): Promise<Session | null> {
  await attendre();
  const session = lireSession();
  if (session === null) return null;

  try {
    const donnees = lireDonnees();
    if (session.type === "admin") {
      exigerAdmin(donnees);
      return session;
    }
    return sessionCollaborateur(exigerCollaborateur(donnees));
  } catch (erreur) {
    if (estErreurApi(erreur)) return null;
    throw erreur;
  }
}

// Change le mot de passe du compte connecté (admin ou collaborateur).
export async function changerMotDePasse(ancien: string, nouveau: string): Promise<void> {
  await attendre();
  modifierDonnees((donnees) => {
    const session = lireSession();
    if (session === null) throw new ErreurApi("NON_AUTHENTIFIE");

    if (session.type === "admin") {
      const utilisateur = exigerAdmin(donnees);
      if (utilisateur.motDePasse !== ancien) throw new ErreurApi("MOT_DE_PASSE_INCORRECT");
      verifierNouveauMotDePasse(ancien, nouveau);
      utilisateur.motDePasse = nouveau;
      return;
    }

    const collaborateur = exigerCollaborateur(donnees);
    if (collaborateur.motDePasse !== ancien) throw new ErreurApi("MOT_DE_PASSE_INCORRECT");
    verifierNouveauMotDePasse(ancien, nouveau);
    // Le matricule est connu de tous : il ne peut pas servir de mot de passe.
    if (nouveau === collaborateur.matricule) throw new ErreurApi("MOT_DE_PASSE_INVALIDE");
    collaborateur.motDePasse = nouveau;
    collaborateur.doitChangerMotDePasse = false;
    enregistrerSession(sessionCollaborateur(collaborateur));
  });
}

function sessionCollaborateur(collaborateur: Collaborateur): Session {
  return {
    type: "collaborateur",
    id: collaborateur.matricule,
    nom: `${collaborateur.prenom} ${collaborateur.nom}`,
    prenom: collaborateur.prenom,
    doitChangerMotDePasse: collaborateur.doitChangerMotDePasse,
  };
}
