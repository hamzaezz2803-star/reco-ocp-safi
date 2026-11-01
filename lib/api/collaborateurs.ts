import {
  SERVICES,
  type Collaborateur,
  type CollaborateurPublic,
  type ModificationCollaborateur,
  type NouveauCollaborateur,
  type Service,
} from "@/types";
import { exigerAdmin, trouverCollaborateur } from "./acces";
import { ErreurApi } from "./erreurs";
import { attendre, sansMotDePasseCollaborateur, texteNonVide } from "./outils";
import { lireDonnees, modifierDonnees, type Donnees } from "./stockage";

export async function getCollaborateurs(): Promise<CollaborateurPublic[]> {
  await attendre();
  const donnees = lireDonnees();
  exigerAdmin(donnees);
  return donnees.collaborateurs.map(sansMotDePasseCollaborateur);
}

export async function getCollaborateur(matricule: string): Promise<CollaborateurPublic> {
  await attendre();
  const donnees = lireDonnees();
  exigerAdmin(donnees);
  return sansMotDePasseCollaborateur(trouverCollaborateur(donnees, matricule));
}

export function estServiceValide(valeur: string): valeur is Service {
  return (SERVICES as readonly string[]).includes(valeur);
}

// Le nouveau collaborateur démarre avec un solde nul et son matricule comme mot de passe.
// Partagé avec l'import Excel ; les champs doivent déjà être validés.
export function creerCollaborateur(donnees: Donnees, nouveau: NouveauCollaborateur): Collaborateur {
  const matricule = nouveau.matricule.trim();
  const collaborateur: Collaborateur = {
    matricule,
    nom: nouveau.nom.trim(),
    prenom: nouveau.prenom.trim(),
    service: nouveau.service,
    actif: nouveau.actif ?? true,
    motDePasse: matricule,
    doitChangerMotDePasse: true,
    derniereConnexion: null,
  };
  donnees.collaborateurs.push(collaborateur);
  donnees.soldes.push({ matricule, solde: 0, devise: "MAD", derniereMaj: new Date().toISOString() });
  return collaborateur;
}

export async function ajouterCollaborateur(nouveau: NouveauCollaborateur): Promise<CollaborateurPublic> {
  await attendre();
  return modifierDonnees((donnees) => {
    exigerAdmin(donnees);
    const matricule = nouveau.matricule.trim();
    const champsRemplis = [matricule, nouveau.nom, nouveau.prenom].every(texteNonVide);
    if (!champsRemplis || !estServiceValide(nouveau.service)) throw new ErreurApi("CHAMPS_INVALIDES");
    if (donnees.collaborateurs.some((c) => c.matricule === matricule)) {
      throw new ErreurApi("MATRICULE_EXISTANT");
    }
    return sansMotDePasseCollaborateur(creerCollaborateur(donnees, nouveau));
  });
}

// Le matricule n'est pas modifiable : il relie le collaborateur à son solde et à RECO.
export async function modifierCollaborateur(
  matricule: string,
  modifications: ModificationCollaborateur,
): Promise<CollaborateurPublic> {
  await attendre();
  return modifierDonnees((donnees) => {
    exigerAdmin(donnees);
    const collaborateur = trouverCollaborateur(donnees, matricule);
    const { nom, prenom, service, actif } = modifications;
    const nomsValides = [nom, prenom].every((valeur) => valeur === undefined || texteNonVide(valeur));
    if (!nomsValides) throw new ErreurApi("CHAMPS_INVALIDES");

    if (nom !== undefined) collaborateur.nom = nom.trim();
    if (prenom !== undefined) collaborateur.prenom = prenom.trim();
    if (service !== undefined) collaborateur.service = service;
    if (actif !== undefined) collaborateur.actif = actif;
    return sansMotDePasseCollaborateur(collaborateur);
  });
}

// Remet le mot de passe au matricule et force son changement à la prochaine connexion.
export async function reinitialiserMotDePasse(matricule: string): Promise<void> {
  await attendre();
  modifierDonnees((donnees) => {
    exigerAdmin(donnees);
    const collaborateur = trouverCollaborateur(donnees, matricule);
    collaborateur.motDePasse = collaborateur.matricule;
    collaborateur.doitChangerMotDePasse = true;
  });
}
