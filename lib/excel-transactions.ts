// Export Excel d'un historique de transactions.
import type { Transaction } from "@/types";
import { chargerExcel, TYPE_XLSX } from "./excel";
import { libelleSource, libelleTypeTransaction } from "./format";

const FORMAT_MONTANT = '#,##0.00 "MAD"';
const FORMAT_DATE = "dd/mm/yyyy hh:mm";

// exceljs écrit les dates en UTC : on les décale pour qu'Excel affiche l'heure locale, comme l'écran.
function dateLocalePourExcel(dateIso: string): Date {
  const date = new Date(dateIso);
  return new Date(date.getTime() - date.getTimezoneOffset() * 60_000);
}

// Montants et dates gardent leur type Excel : l'utilisateur peut trier et additionner.
export async function exporterTransactions(transactions: Transaction[]): Promise<Blob> {
  const Workbook = await chargerExcel();
  const classeur = new Workbook();
  const feuille = classeur.addWorksheet("Historique");
  feuille.columns = [
    { header: "Date", key: "date", width: 18, style: { numFmt: FORMAT_DATE } },
    { header: "Type", key: "type", width: 10 },
    { header: "Montant", key: "montant", width: 16, style: { numFmt: FORMAT_MONTANT } },
    { header: "Solde après", key: "soldeApres", width: 16, style: { numFmt: FORMAT_MONTANT } },
    { header: "Source", key: "source", width: 12 },
    { header: "Référence", key: "reference", width: 26 },
    { header: "Libellé", key: "libelle", width: 32 },
  ];
  feuille.getRow(1).font = { bold: true };

  for (const transaction of transactions) {
    feuille.addRow({
      date: dateLocalePourExcel(transaction.date),
      type: libelleTypeTransaction(transaction.type),
      montant: transaction.montant,
      soldeApres: transaction.soldeApres,
      source: libelleSource(transaction.source),
      reference: transaction.reference,
      libelle: transaction.libelle,
    });
  }
  return new Blob([await classeur.xlsx.writeBuffer()], { type: TYPE_XLSX });
}
