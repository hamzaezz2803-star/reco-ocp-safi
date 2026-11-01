"use client";

import { useMemo } from "react";
import { useRouter } from "next/navigation";
import { useTable } from "@tanstack/react-table";
import { fonctionnalitesTableau } from "@/components/ui/tableau/fonctionnalites";
import { TableauDonnees } from "@/components/ui/tableau/TableauDonnees";
import { cheminCollaborateur, creerColonnes, type ActionsLigne } from "./colonnesCollaborateurs";
import type { LigneCollaborateur } from "./useCollaborateurs";

const ETAT_INITIAL = {
  pagination: { pageIndex: 0, pageSize: 10 },
  sorting: [{ id: "nom", desc: false }],
};
// Repli stable : un nouveau [] à chaque rendu invaliderait les calculs du tableau.
const AUCUNE_LIGNE: LigneCollaborateur[] = [];

interface ProprietesTableauCollaborateurs {
  // null pendant le chargement.
  lignes: LigneCollaborateur[] | null;
  actions: ActionsLigne;
  messageVide: string;
}

export function TableauCollaborateurs({ lignes, actions, messageVide }: ProprietesTableauCollaborateurs) {
  const router = useRouter();
  const colonnes = useMemo(() => creerColonnes(actions), [actions]);
  const table = useTable({
    features: fonctionnalitesTableau,
    columns: colonnes,
    data: lignes ?? AUCUNE_LIGNE,
    getRowId: (ligne) => ligne.matricule,
    initialState: ETAT_INITIAL,
  });

  return (
    <TableauDonnees
      table={table}
      chargement={lignes === null}
      messageVide={messageVide}
      colonnesADroite={["solde"]}
      surClicLigne={(ligne) => router.push(cheminCollaborateur(ligne.matricule))}
    />
  );
}
