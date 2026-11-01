"use client";

import { ChevronDown, ChevronsUpDown, ChevronUp } from "lucide-react";
import type { ReactTable, RowData } from "@tanstack/react-table";
import { EtatVide } from "@/components/ui/EtatVide";
import { Pagination } from "@/components/ui/Pagination";
import { Squelette } from "@/components/ui/Squelette";
import type { FonctionnalitesTableau } from "./fonctionnalites";

const LIGNES_SQUELETTE = 8;
const ARIA_TRI = { asc: "ascending", desc: "descending" } as const;

interface ProprietesTableauDonnees<TData extends RowData> {
  table: ReactTable<FonctionnalitesTableau, TData>;
  chargement: boolean;
  // Message quand aucune ligne n'est affichée (liste vide ou filtres sans résultat).
  messageVide: string;
  // Identifiants des colonnes de montants, alignées à droite.
  colonnesADroite?: string[];
  surClicLigne?: (ligne: TData) => void;
}

// Rendu commun des tableaux TanStack : en-têtes triables, squelettes, état vide et pagination.
export function TableauDonnees<TData extends RowData>({
  table,
  chargement,
  messageVide,
  colonnesADroite = [],
  surClicLigne,
}: ProprietesTableauDonnees<TData>) {
  const { pageIndex, pageSize } = table.state.pagination;
  const totalLignes = table.getPrePaginatedRowModel().rows.length;
  const colonnes = table.getAllLeafColumns();

  if (!chargement && totalLignes === 0) return <EtatVide message={messageVide} />;

  return (
    <div className="flex flex-col gap-4">
      {/* Défilement horizontal sur petit écran plutôt qu'un tableau écrasé. */}
      <div className="-mx-4 overflow-x-auto sm:-mx-5">
        <table className="w-full min-w-200 text-left text-sm">
          <thead className="text-xs text-texte-secondaire">
            {table.getHeaderGroups().map((groupe) => (
              <tr key={groupe.id}>
                {groupe.headers.map((entete) => {
                  const tri = entete.column.getIsSorted();
                  const IconeTri = tri === "asc" ? ChevronUp : tri === "desc" ? ChevronDown : ChevronsUpDown;
                  const aDroite = colonnesADroite.includes(entete.column.id);
                  return (
                    <th
                      key={entete.id}
                      scope="col"
                      aria-sort={tri ? ARIA_TRI[tri] : undefined}
                      className={`whitespace-nowrap px-3 py-2 font-medium ${aDroite ? "text-right" : ""}`}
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
          <tbody aria-busy={chargement}>
            {chargement
              ? Array.from({ length: LIGNES_SQUELETTE }, (_, index) => (
                  <tr key={index} className="border-t border-bordure">
                    {colonnes.map((colonne) => (
                      <td key={colonne.id} className="px-3 py-3">
                        <Squelette className="h-4 w-full max-w-24" />
                      </td>
                    ))}
                  </tr>
                ))
              : table.getRowModel().rows.map((ligne) => (
                  <tr
                    key={ligne.id}
                    onClick={surClicLigne ? () => surClicLigne(ligne.original) : undefined}
                    className={`border-t border-bordure text-texte transition-colors ${
                      surClicLigne ? "cursor-pointer hover:bg-primaire-doux/60" : ""
                    }`}
                  >
                    {ligne.getAllCells().map((cellule) => (
                      <td
                        key={cellule.id}
                        className={`px-3 py-2.5 ${colonnesADroite.includes(cellule.column.id) ? "text-right" : ""}`}
                      >
                        <table.FlexRender cell={cellule} />
                      </td>
                    ))}
                  </tr>
                ))}
          </tbody>
        </table>
      </div>
      {!chargement && (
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
