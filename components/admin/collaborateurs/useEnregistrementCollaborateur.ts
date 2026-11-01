"use client";

import type { CollaborateurPublic, Service } from "@/types";
import { ajouterCollaborateur, estErreurApi, modifierCollaborateur } from "@/lib/api";
import { messageErreur } from "@/lib/navigation";
import { useNotifications } from "@/components/ui/notifications/ContexteNotifications";
import type { LigneCollaborateur } from "./useCollaborateurs";
import type { ErreursFormulaire, FormulaireCollaborateur } from "./validationCollaborateur";

// Erreurs à afficher dans la modale restée ouverte : sous un champ ou au-dessus des boutons.
export interface EchecEnregistrement {
  champs?: ErreursFormulaire;
  message?: string;
}

// Envoie le formulaire à l'API ; en cas de succès, ferme la modale et notifie.
export function useEnregistrementCollaborateur(
  collaborateur: LigneCollaborateur | undefined,
  apresEnregistrement: (collaborateur: CollaborateurPublic) => void,
  fermer: () => void,
) {
  const notifications = useNotifications();

  return async function enregistrer(formulaire: FormulaireCollaborateur): Promise<EchecEnregistrement | void> {
    const donnees = { nom: formulaire.nom, prenom: formulaire.prenom, service: formulaire.service as Service };
    try {
      const resultat = collaborateur
        ? await modifierCollaborateur(collaborateur.matricule, donnees)
        : await ajouterCollaborateur({ ...donnees, matricule: formulaire.matricule });
      apresEnregistrement(resultat);
      notifications.succes(
        collaborateur
          ? `${resultat.prenom} ${resultat.nom} a été modifié.`
          : `${resultat.prenom} ${resultat.nom} a été ajouté (matricule ${resultat.matricule}).`,
      );
      fermer();
    } catch (exception) {
      // Un matricule pris entre-temps s'affiche sous son champ.
      if (estErreurApi(exception) && exception.code === "MATRICULE_EXISTANT") {
        return { champs: { matricule: exception.message } };
      }
      return { message: messageErreur(exception) };
    }
  };
}
