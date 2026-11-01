// Outils communs aux fichiers Excel, générés et lus entièrement dans le navigateur.

export const TYPE_XLSX = "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet";

// exceljs est chargé à la demande : il n'alourdit pas les pages qui ne l'utilisent pas.
export async function chargerExcel() {
  const { Workbook } = await import("exceljs");
  return Workbook;
}
