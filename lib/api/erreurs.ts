import type { CodeErreur } from "@/types";

const MESSAGES: Record<CodeErreur, string> = {
  NON_AUTHENTIFIE: "Votre session a expiré. Veuillez vous reconnecter.",
  ACCES_REFUSE: "Vous n'avez pas les droits pour effectuer cette action.",
  IDENTIFIANTS_INVALIDES: "Identifiant ou mot de passe incorrect.",
  COMPTE_DESACTIVE: "Ce compte est désactivé. Contactez votre administrateur.",
  MOT_DE_PASSE_INCORRECT: "Le mot de passe actuel est incorrect.",
  MOT_DE_PASSE_INVALIDE:
    "Le mot de passe doit contenir au moins 8 caractères dont une lettre et un chiffre, et être différent de l'ancien mot de passe et du matricule.",
  MATRICULE_INCONNU: "Aucun collaborateur ne correspond à ce matricule.",
  MATRICULE_EXISTANT: "Un collaborateur possède déjà ce matricule.",
  UTILISATEUR_INCONNU: "Cet administrateur n'existe pas.",
  EMAIL_EXISTANT: "Un administrateur utilise déjà cette adresse e-mail.",
  EMAIL_INVALIDE: "L'adresse e-mail n'est pas valide.",
  CHAMPS_INVALIDES: "Certains champs obligatoires sont vides ou invalides.",
  MONTANT_INVALIDE: "Le montant doit être un nombre positif avec au plus 2 décimales.",
  SOLDE_INSUFFISANT: "Le solde est insuffisant pour effectuer ce débit.",
  ACTION_INTERDITE: "Cette action n'est pas autorisée.",
  AUTO_MODIFICATION_INTERDITE: "Vous ne pouvez ni changer votre propre rôle, ni désactiver votre propre compte.",
  DERNIER_SUPER_ADMIN: "Il doit toujours rester au moins un super administrateur actif.",
};

// Les pages testent `erreur.code` et affichent `erreur.message`.
export class ErreurApi extends Error {
  readonly code: CodeErreur;

  constructor(code: CodeErreur) {
    super(MESSAGES[code]);
    this.name = "ErreurApi";
    this.code = code;
  }
}

export function estErreurApi(erreur: unknown): erreur is ErreurApi {
  return erreur instanceof ErreurApi;
}
