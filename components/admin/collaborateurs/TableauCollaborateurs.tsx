"use client";

import { useMemo } from "react";
import { useRouter } from "next/navigation";
import { SearchX, Users } from "lucide-react";
import { useTable } from "@tanstack/react-table";
import type { etatTableauUrl } from "@/lib/useEtatTableauUrl";
import { fonctionnalitesTableau } from "@/components/ui/tableau/fonctionnalites";
import { TableauDonnees } from "@/components/ui/tableau/TableauDonnees";
import { cheminCollaborateur, creerColonnes, type ActionsLigne } from "./colonnesCollaborateurs";
import type { LigneCollaborateur } from "./useCollaborateurs";

// Repli stable : un nouveau [] à chaque rendu invaliderait les calculs du tableau.
const AUCUNE_LIGNE: LigneCollaborateur[] = [];

interface ProprietesTableauCollaborateurs {
  // null pendant le chargement.
  lignes: LigneCollaborateur[] | null;
  actions: ActionsLigne;
  // Tri et pagination, lus et écrits dans l'URL.
  etat: ReturnType<typeof etatTableauUrl>;
  messageVide: string;
  // Liste vide à cause des filtres (et non faute de collaborateurs) : icône adaptée.
  filtreActif: boolean;
}

export function TableauCollaborateurs({ lignes, actions, etat, messageVide, filtreActif }: ProprietesTableauCollaborateurs) {
  const router = useRouter();
  const colonnes = useMemo(() => creerColonnes(actions), [actions]);
  const table = useTable({
    features: fonctionnalitesTableau,
    columns: colonnes,
    data: lignes ?? AUCUNE_LIGNE,
    getRowId: (ligne) => ligne.matricule,
    ...etat,
  });

  return (
    <TableauDonnees
      table={table}
      chargement={lignes === null}
      messageVide={messageVide}
      iconeVide={filtreActif ? SearchX : Users}
      colonnesADroite={["solde"]}
      surClicLigne={(ligne) => router.push(cheminCollaborateur(ligne.matricule))}
    />
  );
}
