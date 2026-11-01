import { SERVICES } from "@/types";

export interface FormulaireCollaborateur {
  matricule: string;
  nom: string;
  prenom: string;
  service: string;
}

export type ErreursFormulaire = Partial<Record<keyof FormulaireCollaborateur, string>>;

const FORMAT_MATRICULE = /^[A-Za-z0-9-]+$/;

function verifierMatricule(matricule: string, matriculesExistants: ReadonlySet<string>): string | undefined {
  if (!matricule) return "Le matricule est obligatoire.";
  if (!FORMAT_MATRICULE.test(matricule)) return "Le matricule ne doit contenir que des lettres, des chiffres ou des tirets.";
  if (matriculesExistants.has(matricule)) return "Ce matricule est déjà attribué à un collaborateur.";
  return undefined;
}

// Le matricule n'est vérifié qu'à la création : il n'est pas modifiable ensuite.
export function validerFormulaire(
  formulaire: FormulaireCollaborateur,
  matriculesExistants: ReadonlySet<string> | null,
): ErreursFormulaire {
  const erreurs: ErreursFormulaire = {
    matricule: matriculesExistants ? verifierMatricule(formulaire.matricule.trim(), matriculesExistants) : undefined,
    nom: formulaire.nom.trim() ? undefined : "Le nom est obligatoire.",
    prenom: formulaire.prenom.trim() ? undefined : "Le prénom est obligatoire.",
    service: (SERVICES as readonly string[]).includes(formulaire.service) ? undefined : "Choisissez un service.",
  };
  // Ne garde que les champs réellement en erreur.
  return Object.fromEntries(Object.entries(erreurs).filter(([, message]) => message !== undefined));
}
