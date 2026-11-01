"use client";

import { useMemo } from "react";
import { useRouter } from "next/navigation";
import { ChevronDown, ChevronsUpDown, ChevronUp } from "lucide-react";
import { useTable } from "@tanstack/react-table";
import { EtatVide } from "@/components/ui/EtatVide";
import { Pagination } from "@/components/ui/Pagination";
import { Squelette } from "@/components/ui/Squelette";
import { cheminCollaborateur, creerColonnes, fonctionnalitesTableau, type ActionsLigne } from "./colonnesCollaborateurs";
import type { LigneCollaborateur } from "./useCollaborateurs";

const LIGNES_SQUELETTE = 8;
const ETAT_INITIAL = {
  pagination: { pageIndex: 0, pageSize: 10 },
  sorting: [{ id: "nom", desc: false }],
};
const ARIA_TRI = { asc: "ascending", desc: "descending" } as const;
// Repli stable : un nouveau [] à chaque rendu invaliderait les calculs du tableau.
const AUCUNE_LIGNE: LigneCollaborateur[] = [];

interface ProprietesTableauCollaborateurs {
  // null pendant le chargement.
  lignes: LigneCollaborateur[] | null;
  actions: ActionsLigne;
  // Message quand aucune ligne n'est affichée (liste vide ou filtres sans résultat).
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
  const { pageIndex, pageSize } = table.state.pagination;
  const totalLignes = table.getPrePaginatedRowModel().rows.length;

  if (lignes !== null && lignes.length === 0) {
    return <EtatVide message={messageVide} />;
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="-mx-4 overflow-x-auto sm:-mx-5">
        <table className="w-full min-w-200 text-left text-sm">
          <thead className="text-xs text-texte-secondaire">
            {table.getHeaderGroups().map((groupe) => (
              <tr key={groupe.id}>
                {groupe.headers.map((entete) => {
                  const tri = entete.column.getIsSorted();
                  const IconeTri = tri === "asc" ? ChevronUp : tri === "desc" ? ChevronDown : ChevronsUpDown;
                  return (
                    <th
                      key={entete.id}
                      scope="col"
                      aria-sort={tri ? ARIA_TRI[tri] : undefined}
                      className={`whitespace-nowrap px-3 py-2 font-medium ${entete.column.id === "solde" ? "text-right" : ""}`}
                    >
                      {entete.column.getCanSort() ? (
                        <button
                          type="button"
                          onClick={entete.column.getToggleSortingHandler()}
                          className="inline-flex items-center gap-1 rounded hover:text-texte focus-visible:outline-2 focus-visible:outline-primaire"
                        >
                          <table.FlexRender header={entete} />
                          <IconeTri className={`size-3.5 ${tri ? "text-primaire" : ""}`} aria-hidden />
                        </button>
                      ) : (
                        <table.FlexRender header={entete} />
                      )}
                    </th>
                  );
                })}
              </tr>
            ))}
          </thead>
          <tbody aria-busy={lignes === null}>
            {lignes === null
              ? Array.from({ length: LIGNES_SQUELETTE }, (_, index) => (
                  <tr key={index} className="border-t border-bordure">
                    {colonnes.map((colonne, position) => (
                      <td key={colonne.id ?? position} className="px-3 py-3">
                        <Squelette className="h-4 w-full max-w-24" />
                      </td>
                    ))}
                  </tr>
                ))
              : table.getRowModel().rows.map((ligne) => (
                  <tr
                    key={ligne.id}
                    onClick={() => router.push(cheminCollaborateur(ligne.original.matricule))}
                    className="cursor-pointer border-t border-bordure text-texte transition-colors hover:bg-primaire-doux/60"
                  >
                    {ligne.getAllCells().map((cellule) => (
                      <td key={cellule.id} className="px-3 py-2.5">
                        <table.FlexRender cell={cellule} />
                      </td>
                    ))}
                  </tr>
                ))}
          </tbody>
        </table>
      </div>
      {lignes !== null && (
        <Pagination
          pageIndex={pageIndex}
          nombrePages={table.getPageCount()}
          taillePage={pageSize}
          totalLignes={totalLignes}
          changerTaillePage={(taille) => table.setPageSize(taille)}
          pagePrecedente={() => table.previousPage()}
          pageSuivante={() => table.nextPage()}
        />
      )}
    </div>
  );
}
