// SEUL point d'accès aux données pour toutes les pages : `import { ... } from "@/lib/api"`.
//
// Version de démonstration : les données partent de lib/mock-data.ts et sont
// conservées dans le localStorage du navigateur, avec un délai simulé de 300 ms.
// Ces fonctions seront remplacées par des fetch vers les vraies API, en gardant
// les mêmes signatures, sans toucher aux pages.
//
// En cas d'échec, les fonctions rejettent une ErreurApi dont `code` est un
// CodeErreur (ex. SOLDE_INSUFFISANT) et `message` un texte clair en français.
import { attendre } from "./outils";
import { enregistrerSession, remettreDonneesInitiales } from "./stockage";

export { ErreurApi, estErreurApi } from "./erreurs";
export { changerMotDePasse, getSession, loginAdmin, loginCollaborateur, logout } from "./auth";
export {
  ajouterCollaborateur,
  getCollaborateur,
  getCollaborateurs,
  modifierCollaborateur,
  reinitialiserMotDePasse,
} from "./collaborateurs";
export { importerCollaborateurs } from "./import-collaborateurs";
export { getSolde, getSoldes } from "./soldes";
export { getStats } from "./statistiques";
export { crediter, debiter, getTransactions } from "./transactions";
export { ajouterUtilisateur, getUtilisateurs, modifierUtilisateur } from "./utilisateurs";
export { getMesTransactions, getMonSolde } from "./espace-collaborateur";

// Outil de démo : remet les données fictives d'origine et ferme la session.
export async function reinitialiserDonnees(): Promise<void> {
  await attendre();
  remettreDonneesInitiales();
  enregistrerSession(null);
}
