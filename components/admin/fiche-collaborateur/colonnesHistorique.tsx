import { createColumnHelper } from "@tanstack/react-table";
import type { Transaction } from "@/types";
import { formaterDateHeure, formaterMontant, libelleSource } from "@/lib/format";
import { BadgeTypeTransaction } from "@/components/admin/BadgeTypeTransaction";
import type { FonctionnalitesTableau } from "@/components/ui/tableau/fonctionnalites";

const helper = createColumnHelper<FonctionnalitesTableau, Transaction>();

export const COLONNES_MONTANTS = ["montant", "soldeApres"];

// Tri sur la date et le montant ; les autres colonnes n'ont pas d'ordre utile.
export const colonnesHistorique = helper.columns([
  helper.accessor("date", {
    header: "Date",
    sortFn: "basic",
    cell: (info) => <span className="whitespace-nowrap tabular-nums text-texte-secondaire">{formaterDateHeure(info.getValue())}</span>,
  }),
  helper.accessor("type", { header: "Type", enableSorting: false, cell: (info) => <BadgeTypeTransaction type={info.getValue()} /> }),
  helper.accessor("montant", {
    header: "Montant",
    sortFn: "basic",
    cell: (info) => <span className="whitespace-nowrap font-medium tabular-nums">{formaterMontant(info.getValue())}</span>,
  }),
  helper.accessor("soldeApres", {
    header: "Solde après",
    enableSorting: false,
    cell: (info) => <span className="whitespace-nowrap tabular-nums">{formaterMontant(info.getValue())}</span>,
  }),
  helper.accessor("source", { header: "Source", enableSorting: false, cell: (info) => libelleSource(info.getValue()) }),
  helper.accessor("reference", {
    header: "Référence",
    enableSorting: false,
    cell: (info) => <span className="whitespace-nowrap font-mono text-xs text-texte-secondaire">{info.getValue()}</span>,
  }),
  helper.accessor("libelle", { header: "Libellé", enableSorting: false }),
]);
