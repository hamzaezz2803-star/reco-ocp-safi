"use client";

import { useState } from "react";
import type { UtilisateurPublic } from "@/types";
import { modifierUtilisateur } from "@/lib/api";
import { messageErreur } from "@/lib/navigation";
import { FenetreConfirmation } from "@/components/ui/FenetreConfirmation";
import { MessageErreur } from "@/components/ui/MessageErreur";
import { useNotifications } from "@/components/ui/notifications/ContexteNotifications";

interface ProprietesConfirmationStatutUtilisateur {
  utilisateur: UtilisateurPublic;
  fermer: () => void;
  apresChangement: (utilisateur: UtilisateurPublic) => void;
}

export function ConfirmationStatutUtilisateur({ utilisateur, fermer, apresChangement }: ProprietesConfirmationStatutUtilisateur) {
  const notifications = useNotifications();
  const [enCours, setEnCours] = useState(false);
  const [erreur, setErreur] = useState<string | null>(null);
  const desactiver = utilisateur.actif;

  async function confirmer() {
    setEnCours(true);
    setErreur(null);
    try {
      apresChangement(await modifierUtilisateur(utilisateur.id, { actif: !desactiver }));
      notifications.succes(`Le compte de ${utilisateur.nom} est ${desactiver ? "désactivé" : "réactivé"}.`);
      fermer();
    } catch (exception) {
      // Ex. dernier super administrateur actif : la raison s'affiche dans la fenêtre.
      setErreur(messageErreur(exception));
      setEnCours(false);
    }
  }

  return (
    <FenetreConfirmation
      ouverte
      titre={desactiver ? "Désactiver le compte" : "Réactiver le compte"}
      libelleConfirmer={desactiver ? "Désactiver" : "Réactiver"}
      danger={desactiver}
      chargement={enCours}
      confirmer={confirmer}
      fermer={fermer}
    >
      <p>
        {desactiver
          ? `${utilisateur.nom} (${utilisateur.email}) ne pourra plus se connecter à l'espace administrateur. Le compte pourra être réactivé.`
          : `${utilisateur.nom} (${utilisateur.email}) pourra de nouveau se connecter à l'espace administrateur.`}
      </p>
      {erreur && (
        <div className="mt-3">
          <MessageErreur message={erreur} />
        </div>
      )}
    </FenetreConfirmation>
  );
}
