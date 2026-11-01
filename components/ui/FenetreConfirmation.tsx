"use client";

import type { ReactNode } from "react";
import { Bouton } from "./Bouton";
import { Modale } from "./Modale";

interface ProprietesFenetreConfirmation {
  ouverte: boolean;
  titre: string;
  children: ReactNode;
  libelleConfirmer: string;
  // Action irréversible ou sensible : bouton rouge.
  danger?: boolean;
  chargement: boolean;
  confirmer: () => void;
  fermer: () => void;
}

export function FenetreConfirmation({
  ouverte,
  titre,
  children,
  libelleConfirmer,
  danger = false,
  chargement,
  confirmer,
  fermer,
}: ProprietesFenetreConfirmation) {
  return (
    <Modale
      ouverte={ouverte}
      titre={titre}
      fermer={fermer}
      pied={
        <>
          <Bouton variante="secondaire" onClick={fermer} disabled={chargement}>
            Annuler
          </Bouton>
          <Bouton variante={danger ? "danger" : "primaire"} onClick={confirmer} chargement={chargement}>
            {libelleConfirmer}
          </Bouton>
        </>
      }
    >
      <div className="text-sm text-texte-secondaire">{children}</div>
    </Modale>
  );
}
