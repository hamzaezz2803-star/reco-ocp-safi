"use client";

import { changerMotDePasse, estErreurApi } from "@/lib/api";
import { messageErreur } from "@/lib/navigation";
import { Carte } from "@/components/ui/Carte";
import { FormulaireMotDePasse, type ResultatChangement } from "@/components/ui/FormulaireMotDePasse";
import { useNotifications } from "@/components/ui/notifications/ContexteNotifications";

export function CarteMotDePasse() {
  const notifications = useNotifications();

  async function changer(ancien: string, nouveau: string): Promise<ResultatChangement> {
    try {
      await changerMotDePasse(ancien, nouveau);
      notifications.succes("Votre mot de passe a été changé.");
      return { reussi: true };
    } catch (exception) {
      if (estErreurApi(exception) && exception.code === "MOT_DE_PASSE_INCORRECT") {
        return { reussi: false, erreurAncien: exception.message };
      }
      notifications.erreur(messageErreur(exception));
      return { reussi: false };
    }
  }

  return (
    <Carte titre="Changer mon mot de passe">
      <FormulaireMotDePasse
        prefixeId="mot-de-passe"
        libelleAncien="Mot de passe actuel"
        libelleBouton="Changer le mot de passe"
        changer={changer}
      />
    </Carte>
  );
}
