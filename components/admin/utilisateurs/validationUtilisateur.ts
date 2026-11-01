import { REGLE_MOT_DE_PASSE, respecteRegleMotDePasse } from "@/lib/mot-de-passe";

export interface FormulaireUtilisateur {
  nom: string;
  email: string;
  role: string;
  motDePasse: string;
}

export type ErreursUtilisateur = Partial<Record<keyof FormulaireUtilisateur, string>>;

const FORMAT_EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function verifierEmail(email: string, emailsExistants: ReadonlySet<string>): string | undefined {
  if (!email) return "L'email est obligatoire.";
  if (!FORMAT_EMAIL.test(email)) return "L'email n'est pas valide (exemple : prenom.nom@ocp.ma).";
  if (emailsExistants.has(email)) return "Cet email est déjà utilisé par un autre administrateur.";
  return undefined;
}

// En modification, seuls le nom et le rôle sont vérifiés : email et mot de passe ne changent pas.
export function validerUtilisateur(
  formulaire: FormulaireUtilisateur,
  creation: boolean,
  emailsExistants: ReadonlySet<string>,
): ErreursUtilisateur {
  const email = formulaire.email.trim().toLowerCase();
  const erreurs: ErreursUtilisateur = {
    nom: formulaire.nom.trim() ? undefined : "Le nom est obligatoire.",
    role: formulaire.role ? undefined : "Choisissez un rôle.",
    email: creation ? verifierEmail(email, emailsExistants) : undefined,
    motDePasse: creation && !respecteRegleMotDePasse(formulaire.motDePasse) ? REGLE_MOT_DE_PASSE : undefined,
  };
  return Object.fromEntries(Object.entries(erreurs).filter(([, message]) => message !== undefined));
}
