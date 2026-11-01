"use client";

import { useMemo, useState } from "react";
import { FileDown } from "lucide-react";
import { useTable } from "@tanstack/react-table";
import type { Transaction } from "@/types";
import { cleJour } from "@/lib/dates";
import { exporterTransactions } from "@/lib/excel-transactions";
import { telechargerFichier } from "@/lib/telechargement";
import { Bouton } from "@/components/ui/Bouton";
import { Carte } from "@/components/ui/Carte";
import { useNotifications } from "@/components/ui/notifications/ContexteNotifications";
import { fonctionnalitesTableau } from "@/components/ui/tableau/fonctionnalites";
import { TableauDonnees } from "@/components/ui/tableau/TableauDonnees";
import { colonnesHistorique, COLONNES_MONTANTS } from "./colonnesHistorique";
import {
  BarreFiltresHistorique,
  filtrerHistorique,
  FILTRES_HISTORIQUE_INITIAUX,
  type FiltresHistorique,
} from "./FiltresHistorique";

const ETAT_INITIAL = {
  pagination: { pageIndex: 0, pageSize: 10 },
  sorting: [{ id: "date", desc: true }],
};

interface ProprietesHistorique {
  matricule: string;
  transactions: Transaction[];
}

export function HistoriqueTransactions({ matricule, transactions }: ProprietesHistorique) {
  const notifications = useNotifications();
  const [filtres, setFiltres] = useState<FiltresHistorique>(FILTRES_HISTORIQUE_INITIAUX);
  const [exportEnCours, setExportEnCours] = useState(false);
  const filtrees = useMemo(() => filtrerHistorique(transactions, filtres), [transactions, filtres]);
  const table = useTable({
    features: fonctionnalitesTableau,
    columns: colonnesHistorique,
    data: filtrees,
    getRowId: (transaction) => transaction.id,
    initialState: ETAT_INITIAL,
  });

  // Exporte toutes les lignes filtrées (pas seulement la page affichée), dans l'ordre du tri.
  async function exporter() {
    setExportEnCours(true);
    try {
      const lignes = table.getPrePaginatedRowModel().rows.map((ligne) => ligne.original);
      telechargerFichier(await exporterTransactions(lignes), `historique-${matricule}-${cleJour(new Date())}.xlsx`);
      notifications.succes(`${lignes.length} transaction(s) exportée(s).`);
    } catch {
      notifications.erreur("L'export n'a pas pu être généré. Veuillez réessayer.");
    } finally {
      setExportEnCours(false);
    }
  }

  return (
    <Carte
      titre="Historique des transactions"
      action={
        <Bouton variante="secondaire" onClick={exporter} chargement={exportEnCours} disabled={filtrees.length === 0}>
          {!exportEnCours && <FileDown className="size-4" aria-hidden />}
          Exporter Excel
        </Bouton>
      }
    >
      <div className="mb-4">
        <BarreFiltresHistorique filtres={filtres} changer={(modif) => setFiltres((actuels) => ({ ...actuels, ...modif }))} />
      </div>
      <TableauDonnees
        table={table}
        chargement={false}
        colonnesADroite={COLONNES_MONTANTS}
        messageVide={
          transactions.length === 0 ? "Aucune transaction pour ce collaborateur." : "Aucune transaction sur cette période."
        }
      />
    </Carte>
  );
}
