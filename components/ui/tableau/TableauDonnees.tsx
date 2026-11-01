"use client";

import { useEffect } from "react";
import { ChevronDown, ChevronsUpDown, ChevronUp, type LucideIcon } from "lucide-react";
import type { ReactTable, RowData } from "@tanstack/react-table";
import { EtatVide } from "@/components/ui/EtatVide";
import { Pagination } from "@/components/ui/Pagination";
import { Squelette } from "@/components/ui/Squelette";
import { CartesMobiles, libelleColonne } from "./CartesMobiles";
import type { FonctionnalitesTableau } from "./fonctionnalites";

const LIGNES_SQUELETTE = 8;
const ARIA_TRI = { asc: "ascending", desc: "descending" } as const;

interface ProprietesTableauDonnees<TData extends RowData> {
  table: ReactTable<FonctionnalitesTableau, TData>;
  chargement: boolean;
  // Message quand aucune ligne n'est affichée (liste vide ou filtres sans résultat).
  messageVide: string;
  iconeVide?: LucideIcon;
  // Identifiants des colonnes de montants, alignées à droite.
  colonnesADroite?: string[];
  surClicLigne?: (ligne: TData) => void;
}

// Tri au doigt sur mobile : les en-têtes de colonnes ne sont pas affichés en mode cartes.
function MenuTriMobile<TData extends RowData>({ table }: { table: ReactTable<FonctionnalitesTableau, TData> }) {
  const colonnes = table.getAllLeafColumns().filter((colonne) => colonne.getCanSort());
  const actuel = table.state.sorting[0];
  const valeur = actuel ? `${actuel.id}:${actuel.desc ? "desc" : "asc"}` : "";

  return (
    <label className="flex items-center gap-2 text-sm text-texte-secondaire md:hidden">
      Trier par
      <select
        value={valeur}
        onChange={(evenement) => {
          const [id, sens] = evenement.target.value.split(":");
          table.setSorting(id ? [{ id, desc: sens === "desc" }] : []);
        }}
        className="flex-1 rounded-lg border border-bordure bg-surface px-2 py-2 text-texte focus:outline-2 focus:outline-primaire/30"
      >
        {colonnes.flatMap((colonne) => {
          const libelle = libelleColonne(colonne.columnDef.header, colonne.id);
          return [
            <option key={`${colonne.id}:asc`} value={`${colonne.id}:asc`}>{`${libelle} (croissant)`}</option>,
            <option key={`${colonne.id}:desc`} value={`${colonne.id}:desc`}>{`${libelle} (décroissant)`}</option>,
          ];
        })}
      </select>
    </label>
  );
}

// Rendu commun des tableaux TanStack : tableau triable sur ordinateur, cartes sur mobile,
// squelettes, état vide et pagination.
export function TableauDonnees<TData extends RowData>({
  table,
  chargement,
  messageVide,
  iconeVide,
  colonnesADroite = [],
  surClicLigne,
}: ProprietesTableauDonnees<TData>) {
  const { pageIndex, pageSize } = table.state.pagination;
  const totalLignes = table.getPrePaginatedRowModel().rows.length;
  const nombrePages = table.getPageCount();
  const colonnes = table.getAllLeafColumns();

  // Page lue dans l'URL devenue trop grande (ex. après un filtrage) : retour à la dernière page.
  useEffect(() => {
    if (!chargement && nombrePages > 0 && pageIndex >= nombrePages) table.setPageIndex(nombrePages - 1);
  }, [chargement, nombrePages, pageIndex, table]);

  if (!chargement && totalLignes === 0) return <EtatVide message={messageVide} icone={iconeVide} />;

  return (
    <div className="flex flex-col gap-4">
      {!chargement && <MenuTriMobile table={table} />}
      <div className="md:hidden">
        <CartesMobiles table={table} chargement={chargement} surClicLigne={surClicLigne} />
      </div>

      {/* Ordinateur : vrai tableau, avec défilement horizontal si la largeur manque. */}
      <div className="-mx-4 hidden overflow-x-auto sm:-mx-5 md:block">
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
          nombrePages={nombrePages}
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
