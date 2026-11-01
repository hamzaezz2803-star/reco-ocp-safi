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
import { exigerSuperAdmin } from "./acces";
import { lireDonnees, remettreDonneesInitiales } from "./stockage";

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
export { getMonProfil, modifierMonProfil } from "./profil";
export {
  ajouterUtilisateur,
  getUtilisateurs,
  modifierUtilisateur,
  reinitialiserMotDePasseUtilisateur,
} from "./utilisateurs";
export { getMesTransactions, getMonCompte, getMonSolde } from "./espace-collaborateur";

// Outil de démo réservé au super admin : remet les données fictives d'origine.
// La session est conservée ; elle sera refusée si le compte n'existe plus dans ces données.
export async function reinitialiserDonnees(): Promise<void> {
  await attendre();
  exigerSuperAdmin(lireDonnees());
  remettreDonneesInitiales();
}
