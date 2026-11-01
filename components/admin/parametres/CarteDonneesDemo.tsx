"use client";

import { useState } from "react";
import { RotateCcw } from "lucide-react";
import { reinitialiserDonnees } from "@/lib/api";
import { messageErreur } from "@/lib/navigation";
import { Bouton } from "@/components/ui/Bouton";
import { Carte } from "@/components/ui/Carte";
import { FenetreConfirmation } from "@/components/ui/FenetreConfirmation";
import { MessageErreur } from "@/components/ui/MessageErreur";

// Réservée au super admin (la page ne l'affiche qu'à lui, et l'API le vérifie aussi).
export function CarteDonneesDemo() {
  const [confirmation, setConfirmation] = useState(false);
  const [enCours, setEnCours] = useState(false);
  const [erreur, setErreur] = useState<string | null>(null);

  async function reinitialiser() {
    setEnCours(true);
    setErreur(null);
    try {
      await reinitialiserDonnees();
      // Rechargement complet : chaque page repart des données d'origine.
      window.location.reload();
    } catch (exception) {
      setErreur(messageErreur(exception));
      setEnCours(false);
    }
  }

  return (
    <Carte titre="Données de démonstration">
      <p className="text-sm text-texte-secondaire">
        Remet les collaborateurs, soldes, transactions et comptes administrateurs fictifs dans leur état d&apos;origine.
      </p>
      <Bouton variante="danger" onClick={() => setConfirmation(true)} className="mt-4">
        <RotateCcw className="size-4" aria-hidden />
        Réinitialiser les données
      </Bouton>
      {confirmation && (
        <FenetreConfirmation
          ouverte
          titre="Réinitialiser les données"
          libelleConfirmer="Tout réinitialiser"
          danger
          chargement={enCours}
          confirmer={reinitialiser}
          fermer={() => setConfirmation(false)}
        >
          <p>
            <strong className="text-texte">Toutes les modifications seront perdues</strong> : collaborateurs ajoutés,
            débits, rechargements, comptes et mots de passe modifiés. Cette action est irréversible.
          </p>
          {erreur && (
            <div className="mt-3">
              <MessageErreur message={erreur} />
            </div>
          )}
        </FenetreConfirmation>
      )}
    </Carte>
  );
}
