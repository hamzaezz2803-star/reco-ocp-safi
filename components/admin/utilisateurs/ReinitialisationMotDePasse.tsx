"use client";

import { useState } from "react";
import type { UtilisateurPublic } from "@/types";
import { reinitialiserMotDePasseUtilisateur } from "@/lib/api";
import { messageErreur } from "@/lib/navigation";
import { Bouton } from "@/components/ui/Bouton";
import { BoutonCopier } from "@/components/ui/BoutonCopier";
import { FenetreConfirmation } from "@/components/ui/FenetreConfirmation";
import { MessageErreur } from "@/components/ui/MessageErreur";
import { Modale } from "@/components/ui/Modale";

interface ProprietesReinitialisation {
  utilisateur: UtilisateurPublic;
  fermer: () => void;
}

// Deux temps : confirmation, puis affichage unique du mot de passe provisoire (jamais redonné ensuite).
export function ReinitialisationMotDePasse({ utilisateur, fermer }: ProprietesReinitialisation) {
  const [enCours, setEnCours] = useState(false);
  const [erreur, setErreur] = useState<string | null>(null);
  const [motDePasse, setMotDePasse] = useState<string | null>(null);

  async function confirmer() {
    setEnCours(true);
    setErreur(null);
    try {
      setMotDePasse(await reinitialiserMotDePasseUtilisateur(utilisateur.id));
    } catch (exception) {
      setErreur(messageErreur(exception));
    } finally {
      setEnCours(false);
    }
  }

  if (motDePasse) {
    return (
      <Modale ouverte titre="Nouveau mot de passe provisoire" fermer={fermer} pied={<Bouton onClick={fermer}>J&apos;ai noté le mot de passe</Bouton>}>
        <div className="flex flex-col gap-3 text-sm text-texte-secondaire">
          <p>
            Communiquez ce mot de passe à <strong className="text-texte">{utilisateur.nom}</strong>. Il ne sera plus affiché
            après la fermeture de cette fenêtre.
          </p>
          <label htmlFor="mot-de-passe-provisoire" className="sr-only">
            Mot de passe provisoire
          </label>
          <input
            id="mot-de-passe-provisoire"
            readOnly
            value={motDePasse}
            onFocus={(evenement) => evenement.target.select()}
            className="w-full rounded-lg border border-bordure bg-fond px-3 py-2.5 text-center font-mono text-lg tracking-wider text-texte"
          />
          <BoutonCopier texte={motDePasse} libelle="Copier le mot de passe" />
        </div>
      </Modale>
    );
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
        Un nouveau mot de passe provisoire va être généré pour <strong className="text-texte">{utilisateur.nom}</strong> (
        {utilisateur.email}). L&apos;ancien ne fonctionnera plus.
      </p>
      {erreur && (
        <div className="mt-3">
          <MessageErreur message={erreur} />
        </div>
      )}
    </FenetreConfirmation>
  );
}
