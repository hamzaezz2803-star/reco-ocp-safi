import type { Collaborateur, ErreurImport, LigneImportCollaborateur, RapportImport } from "@/types";
import { exigerAdmin } from "./acces";
import { creerCollaborateur, estServiceValide } from "./collaborateurs";
import { attendre, texteNonVide } from "./outils";
import { modifierDonnees, type Donnees } from "./stockage";

const NOMS_CHAMPS: Record<"matricule" | "nom" | "prenom" | "service", string> = {
  matricule: "matricule",
  nom: "nom",
  prenom: "prénom",
  service: "service",
};

// Renvoie la raison du rejet d'une ligne, ou null si elle est valide.
function raisonRejet(ligne: LigneImportCollaborateur, dejaVus: Map<string, number>): string | null {
  const manquants = (Object.keys(NOMS_CHAMPS) as (keyof typeof NOMS_CHAMPS)[]).filter((champ) => !texteNonVide(ligne[champ]));
  if (manquants.length > 0) {
    return `Champ obligatoire manquant : ${manquants.map((champ) => NOMS_CHAMPS[champ]).join(", ")}.`;
  }
  if (!estServiceValide(ligne.service.trim())) return `Service inconnu : « ${ligne.service.trim()} ».`;
  const premiereLigne = dejaVus.get(ligne.matricule.trim());
  if (premiereLigne !== undefined) return `Matricule en double dans le fichier (déjà présent ligne ${premiereLigne}).`;
  return null;
}

// Ligne déjà validée : mise à jour si le matricule existe, création sinon.
function appliquerLigne(donnees: Donnees, ligne: LigneImportCollaborateur): "cree" | "misAJour" {
  const matricule = ligne.matricule.trim();
  const service = ligne.service.trim() as Collaborateur["service"];
  const existant = donnees.collaborateurs.find((c) => c.matricule === matricule);

  if (existant === undefined) {
    creerCollaborateur(donnees, { matricule, nom: ligne.nom, prenom: ligne.prenom, service });
    return "cree";
  }
  existant.nom = ligne.nom.trim();
  existant.prenom = ligne.prenom.trim();
  existant.service = service;
  return "misAJour";
}

// Import en un seul appel, comme le fera le backend : les lignes valides sont
// appliquées, les autres sont listées dans le rapport sans bloquer l'import.
export async function importerCollaborateurs(lignes: LigneImportCollaborateur[]): Promise<RapportImport> {
  await attendre();
  return modifierDonnees((donnees) => {
    exigerAdmin(donnees);
    const rapport: RapportImport = { crees: 0, misAJour: 0, erreurs: [] };
    const dejaVus = new Map<string, number>();

    for (const ligne of lignes) {
      const raison = raisonRejet(ligne, dejaVus);
      if (raison !== null) {
        const erreur: ErreurImport = { numeroLigne: ligne.numeroLigne, matricule: ligne.matricule.trim(), raison };
        rapport.erreurs.push(erreur);
        continue;
      }
      dejaVus.set(ligne.matricule.trim(), ligne.numeroLigne);
      if (appliquerLigne(donnees, ligne) === "cree") rapport.crees++;
      else rapport.misAJour++;
    }
    return rapport;
  });
}
