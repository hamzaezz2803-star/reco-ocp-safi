"use client";

import { useState } from "react";
import type { CollaborateurPublic } from "@/types";
import { modifierCollaborateur } from "@/lib/api";
import { messageErreur } from "@/lib/navigation";
import { FenetreConfirmation } from "@/components/ui/FenetreConfirmation";
import { MessageErreur } from "@/components/ui/MessageErreur";
import { useNotifications } from "@/components/ui/notifications/ContexteNotifications";
import type { LigneCollaborateur } from "./useCollaborateurs";

interface ProprietesConfirmationStatut {
  collaborateur: LigneCollaborateur;
  fermer: () => void;
  apresChangement: (collaborateur: CollaborateurPublic) => void;
}

export function ConfirmationStatut({ collaborateur, fermer, apresChangement }: ProprietesConfirmationStatut) {
  const notifications = useNotifications();
  const [enCours, setEnCours] = useState(false);
  const [erreur, setErreur] = useState<string | null>(null);
  const desactiver = collaborateur.actif;
  const nomComplet = `${collaborateur.prenom} ${collaborateur.nom}`;

  async function confirmer() {
    setEnCours(true);
    setErreur(null);
    try {
      apresChangement(await modifierCollaborateur(collaborateur.matricule, { actif: !desactiver }));
      notifications.succes(`Le compte de ${nomComplet} est ${desactiver ? "désactivé" : "réactivé"}.`);
      fermer();
    } catch (exception) {
      // Affichée dans la fenêtre : une notification serait masquée par la modale ouverte.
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
      {desactiver ? (
        <p>
          <strong className="text-texte">{nomComplet}</strong> (matricule {collaborateur.matricule}) ne pourra plus se
          connecter ni être débité. Son solde est conservé et le compte pourra être réactivé.
        </p>
      ) : (
        <p>
          <strong className="text-texte">{nomComplet}</strong> (matricule {collaborateur.matricule}) pourra de nouveau se
          connecter et utiliser son solde.
        </p>
      )}
      {erreur && (
        <div className="mt-3">
          <MessageErreur message={erreur} />
        </div>
      )}
    </FenetreConfirmation>
  );
}
