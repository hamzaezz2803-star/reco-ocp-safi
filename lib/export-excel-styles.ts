// Charte visuelle des exports Excel : mêmes couleurs, bordures et formats pour tous les rapports.
import type { Borders, Cell, Fill, Font } from "exceljs";

// Couleurs au format ARGB attendu par exceljs.
export const COULEURS = {
  vertOcp: "FF007A39",
  vertTexte: "FF00632E",
  rougeTexte: "FFB42318",
  blanc: "FFFFFFFF",
  grisLigne: "FFF3F5F4",
  grisBordure: "FFD3DDD7",
  grisTexte: "FF56665D",
} as const;

// Codes de format Excel : le séparateur des milliers et la virgule suivent la langue
// d'Excel (« 1 234,56 MAD » sur un poste en français).
export const FORMAT_MONTANT = '#,##0.00 "MAD"';
export const FORMAT_DATE = "dd/mm/yyyy hh:mm";

const BORDURE_FINE = { style: "thin" as const, color: { argb: COULEURS.grisBordure } };
export const BORDURES: Partial<Borders> = { top: BORDURE_FINE, left: BORDURE_FINE, bottom: BORDURE_FINE, right: BORDURE_FINE };

export const POLICE_TITRE: Partial<Font> = { size: 16, bold: true, color: { argb: COULEURS.vertOcp } };
export const POLICE_SOUS_TITRE: Partial<Font> = { size: 11, color: { argb: COULEURS.vertOcp } };
export const POLICE_SECTION: Partial<Font> = { size: 12, bold: true, color: { argb: COULEURS.vertOcp } };
export const POLICE_ENTETE_TABLEAU: Partial<Font> = { bold: true, color: { argb: COULEURS.blanc } };
export const POLICE_DISCRETE: Partial<Font> = { size: 9, italic: true, color: { argb: COULEURS.grisTexte } };

export function remplissage(argb: string): Fill {
  return { type: "pattern", pattern: "solid", fgColor: { argb } };
}

// Variantes de mise en valeur d'une valeur : solde en grand, crédits en vert, débits en rouge.
export type StyleValeur = "normal" | "grand" | "credit" | "debit";

export function appliquerStyleValeur(cellule: Cell, style: StyleValeur): void {
  if (style === "grand") cellule.font = { size: 14, bold: true };
  if (style === "credit") cellule.font = { bold: true, color: { argb: COULEURS.vertTexte } };
  if (style === "debit") cellule.font = { bold: true, color: { argb: COULEURS.rougeTexte } };
}

// exceljs écrit les dates en UTC : on les décale pour qu'Excel affiche l'heure locale, comme l'écran.
export function dateLocalePourExcel(dateIso: string): Date {
  const date = new Date(dateIso);
  return new Date(date.getTime() - date.getTimezoneOffset() * 60_000);
}
