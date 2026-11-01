"use client";

import { useMemo, useState } from "react";
import { CalendarX, FileDown, ReceiptText } from "lucide-react";
import { useTable } from "@tanstack/react-table";
import type { CollaborateurPublic, Transaction } from "@/types";
import { exporterReleveCollaborateur, nomFichierReleve } from "@/lib/releve-collaborateur";
import { avecPremierePage, etatTableauUrl } from "@/lib/useEtatTableauUrl";
import { useParametresUrl } from "@/lib/useParametresUrl";
import { telechargerFichier } from "@/lib/telechargement";
import { Bouton } from "@/components/ui/Bouton";
import { Carte } from "@/components/ui/Carte";
import { useNotifications } from "@/components/ui/notifications/ContexteNotifications";
import { useSessionCourante } from "@/components/protection/ContexteSession";
import { fonctionnalitesTableau } from "@/components/ui/tableau/fonctionnalites";
import { TableauDonnees } from "@/components/ui/tableau/TableauDonnees";
import { colonnesHistorique, COLONNES_MONTANTS } from "./colonnesHistorique";
import {
  BarreFiltresHistorique,
  filtrerHistorique,
  lireFiltresHistorique,
  PARAMETRES_HISTORIQUE,
  periodeInvalide,
  type FiltresHistorique,
} from "./FiltresHistorique";

interface ProprietesHistorique {
  collaborateur: CollaborateurPublic;
  solde: number;
  transactions: Transaction[];
}

export function HistoriqueTransactions({ collaborateur, solde, transactions }: ProprietesHistorique) {
  const notifications = useNotifications();
  const session = useSessionCourante();
  // Période, type, tri et page vivent dans l'URL de la fiche.
  const [parametres, modifierParametres] = useParametresUrl(PARAMETRES_HISTORIQUE);
  const filtres = useMemo(() => lireFiltresHistorique(parametres), [parametres]);
  const [exportEnCours, setExportEnCours] = useState(false);
  const filtrees = useMemo(() => filtrerHistorique(transactions, filtres), [transactions, filtres]);
  const table = useTable({
    features: fonctionnalitesTableau,
    columns: colonnesHistorique,
    data: filtrees,
    getRowId: (transaction) => transaction.id,
    ...etatTableauUrl(parametres, modifierParametres),
  });

  function changerFiltres({ dateDebut, dateFin, type }: Partial<FiltresHistorique>) {
    modifierParametres(avecPremierePage({ du: dateDebut, au: dateFin, type }));
  }

  // Exporte toutes les lignes filtrées (pas seulement la page affichée), dans l'ordre du tri.
  async function exporter() {
    setExportEnCours(true);
    try {
      const lignes = table.getPrePaginatedRowModel().rows.map((ligne) => ligne.original);
      // Une période incohérente n'est pas appliquée à l'écran : elle ne figure donc pas dans le relevé.
      const periode = periodeInvalide(filtres) ? { dateDebut: "", dateFin: "" } : filtres;
      const fichier = await exporterReleveCollaborateur({
        version: "admin",
        collaborateur,
        solde,
        transactions: lignes,
        dateDebut: periode.dateDebut,
        dateFin: periode.dateFin,
        type: filtres.type,
        exportePar: session.nom,
      });
      telechargerFichier(fichier, nomFichierReleve(collaborateur));
      notifications.succes(`Relevé exporté : ${lignes.length} opération(s).`);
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
        <BarreFiltresHistorique filtres={filtres} changer={changerFiltres} />
      </div>
      <TableauDonnees
        table={table}
        chargement={false}
        colonnesADroite={COLONNES_MONTANTS}
        iconeVide={transactions.length === 0 ? ReceiptText : CalendarX}
        messageVide={
          transactions.length === 0 ? "Aucune transaction pour ce collaborateur." : "Aucune transaction sur cette période."
        }
      />
    </Carte>
  );
}
