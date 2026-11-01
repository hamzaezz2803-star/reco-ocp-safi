"use client";

import { useState } from "react";
import { FileDown } from "lucide-react";
import type { Transaction, TypeTransaction } from "@/types";
import { getMonCompte } from "@/lib/api";
import { exporterReleveCollaborateur, nomFichierReleve } from "@/lib/releve-collaborateur";
import { telechargerFichier } from "@/lib/telechargement";
import { Bouton } from "@/components/ui/Bouton";
import { useNotifications } from "@/components/ui/notifications/ContexteNotifications";

interface ProprietesBoutonReleve {
  solde: number;
  // Opérations affichées (période et type appliqués), des plus récentes aux plus anciennes.
  operations: Transaction[];
  dateDebut: string;
  dateFin: string;
  type: TypeTransaction | "";
}

// Même mise en page que le relevé admin, en version collaborateur (termes simples, sans données internes).
export function BoutonReleve({ solde, operations, dateDebut, dateFin, type }: ProprietesBoutonReleve) {
  const notifications = useNotifications();
  const [enCours, setEnCours] = useState(false);

  async function telecharger() {
    setEnCours(true);
    try {
      // Identité lue au moment de l'export, depuis la session : jamais un matricule passé par la page.
      const collaborateur = await getMonCompte();
      const fichier = await exporterReleveCollaborateur({
        version: "collaborateur",
        collaborateur,
        solde,
        transactions: operations,
        dateDebut,
        dateFin,
        type,
        exportePar: `${collaborateur.prenom} ${collaborateur.nom}`,
      });
      telechargerFichier(fichier, nomFichierReleve(collaborateur));
      notifications.succes("Votre relevé a été téléchargé.");
    } catch {
      notifications.erreur("Le relevé n'a pas pu être généré. Veuillez réessayer.");
    } finally {
      setEnCours(false);
    }
  }

  return (
    <Bouton variante="secondaire" onClick={telecharger} chargement={enCours} disabled={operations.length === 0} className="w-full sm:w-auto">
      {!enCours && <FileDown className="size-4" aria-hidden />}
      Télécharger mon relevé
    </Bouton>
  );
}
