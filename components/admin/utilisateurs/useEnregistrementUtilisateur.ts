"use client";

import type { RoleAdmin, UtilisateurPublic } from "@/types";
import { ajouterUtilisateur, estErreurApi, modifierUtilisateur } from "@/lib/api";
import { messageErreur } from "@/lib/navigation";
import { useNotifications } from "@/components/ui/notifications/ContexteNotifications";
import type { ErreursUtilisateur, FormulaireUtilisateur } from "./validationUtilisateur";

export interface EchecUtilisateur {
  champs?: ErreursUtilisateur;
  message?: string;
}

// Envoie le formulaire à l'API ; en cas de succès, ferme la modale et notifie.
export function useEnregistrementUtilisateur(
  utilisateur: UtilisateurPublic | undefined,
  apresEnregistrement: (utilisateur: UtilisateurPublic) => void,
  fermer: () => void,
) {
  const notifications = useNotifications();

  return async function enregistrer(formulaire: FormulaireUtilisateur): Promise<EchecUtilisateur | void> {
    const role = formulaire.role as RoleAdmin;
    try {
      const resultat = utilisateur
        ? await modifierUtilisateur(utilisateur.id, { nom: formulaire.nom, role })
        : await ajouterUtilisateur({ nom: formulaire.nom, email: formulaire.email, role, motDePasse: formulaire.motDePasse });
      apresEnregistrement(resultat);
      notifications.succes(utilisateur ? `${resultat.nom} a été modifié.` : `Le compte de ${resultat.nom} a été créé.`);
      fermer();
    } catch (exception) {
      // Les erreurs liées à un champ s'affichent sous ce champ ; les autres dans la modale.
      if (estErreurApi(exception) && (exception.code === "EMAIL_EXISTANT" || exception.code === "EMAIL_INVALIDE")) {
        return { champs: { email: exception.message } };
      }
      if (estErreurApi(exception) && exception.code === "MOT_DE_PASSE_INVALIDE") {
        return { champs: { motDePasse: exception.message } };
      }
      return { message: messageErreur(exception) };
    }
  };
}
