"use client";

import { useState } from "react";
import type { CollaborateurPublic } from "@/types";
import { reinitialiserMotDePasse } from "@/lib/api";
import { messageErreur } from "@/lib/navigation";
import { FenetreConfirmation } from "@/components/ui/FenetreConfirmation";
import { MessageErreur } from "@/components/ui/MessageErreur";
import { useNotifications } from "@/components/ui/notifications/ContexteNotifications";

interface ProprietesConfirmationMotDePasse {
  collaborateur: CollaborateurPublic;
  fermer: () => void;
}

export function ConfirmationMotDePasse({ collaborateur, fermer }: ProprietesConfirmationMotDePasse) {
  const notifications = useNotifications();
  const [enCours, setEnCours] = useState(false);
  const [erreur, setErreur] = useState<string | null>(null);
  const nomComplet = `${collaborateur.prenom} ${collaborateur.nom}`;

  async function confirmer() {
    setEnCours(true);
    setErreur(null);
    try {
      await reinitialiserMotDePasse(collaborateur.matricule);
      notifications.succes(`Le mot de passe de ${nomComplet} est réinitialisé à son matricule.`);
      fermer();
    } catch (exception) {
      setErreur(messageErreur(exception));
      setEnCours(false);
    }
  }

  return (
    <FenetreConfirmation
      ouverte
      titre="Réinitialiser le mot de passe"
      libelleConfirmer="Réinitialiser"
      chargement={enCours}
      confirmer={confirmer}
      fermer={fermer}
    >
      <p>
        Le mot de passe de <strong className="text-texte">{nomComplet}</strong> redeviendra son matricule (
        <strong className="text-texte">{collaborateur.matricule}</strong>). Il devra le changer à sa prochaine connexion.
      </p>
      {erreur && (
        <div className="mt-3">
          <MessageErreur message={erreur} />
        </div>
      )}
    </FenetreConfirmation>
  );
}
