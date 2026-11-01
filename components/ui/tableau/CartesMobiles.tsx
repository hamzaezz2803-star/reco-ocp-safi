"use client";

import type { ReactTable, RowData } from "@tanstack/react-table";
import { Squelette } from "@/components/ui/Squelette";
import type { FonctionnalitesTableau } from "./fonctionnalites";

const CARTES_SQUELETTE = 4;
// Colonne d'actions : rendue en pied de carte, sans libellé.
const ID_ACTIONS = "actions";

interface ProprietesCartesMobiles<TData extends RowData> {
  table: ReactTable<FonctionnalitesTableau, TData>;
  chargement: boolean;
  surClicLigne?: (ligne: TData) => void;
}

// Libellé texte d'une colonne, pour le menu de tri et les étiquettes des cartes.
export function libelleColonne(entete: unknown, id: string): string {
  return typeof entete === "string" ? entete : id;
}

// Version mobile d'un tableau : une carte par ligne, première colonne en titre,
// les autres en paires « libellé : valeur », les actions en bas.
export function CartesMobiles<TData extends RowData>({ table, chargement, surClicLigne }: ProprietesCartesMobiles<TData>) {
  const entetes = new Map(table.getFlatHeaders().map((entete) => [entete.column.id, entete]));

  if (chargement) {
    return (
      <ul aria-hidden className="flex flex-col gap-3">
        {Array.from({ length: CARTES_SQUELETTE }, (_, index) => (
          <li key={index} className="flex flex-col gap-2 rounded-xl border border-bordure p-4">
            <Squelette className="h-5 w-1/2" />
            <Squelette className="h-4 w-3/4" />
            <Squelette className="h-4 w-2/3" />
          </li>
        ))}
      </ul>
    );
  }

  return (
    <ul className="flex flex-col gap-3">
      {table.getRowModel().rows.map((ligne) => {
        const [titre, ...autres] = ligne.getAllCells();
        const details = autres.filter((cellule) => cellule.column.id !== ID_ACTIONS);
        const actions = autres.find((cellule) => cellule.column.id === ID_ACTIONS);
        return (
          <li key={ligne.id}>
            <article
              onClick={surClicLigne ? () => surClicLigne(ligne.original) : undefined}
              className={`flex flex-col gap-3 rounded-xl border border-bordure bg-surface p-4 text-sm text-texte ${
                surClicLigne ? "cursor-pointer hover:bg-primaire-doux/40" : ""
              }`}
            >
              <div className="font-semibold">{titre && <table.FlexRender cell={titre} />}</div>
              <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1.5">
                {details.map((cellule) => (
                  <div key={cellule.id} className="contents">
                    <dt className="text-texte-secondaire">
                      {libelleColonne(entetes.get(cellule.column.id)?.column.columnDef.header, cellule.column.id)}
                    </dt>
                    <dd className="min-w-0 text-right [&>*]:ml-auto">
                      <table.FlexRender cell={cellule} />
                    </dd>
                  </div>
                ))}
              </dl>
              {actions && (
                <div className="border-t border-bordure pt-2">
                  <table.FlexRender cell={actions} />
                </div>
              )}
            </article>
          </li>
        );
      })}
    </ul>
  );
}
