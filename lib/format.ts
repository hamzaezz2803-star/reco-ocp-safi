// Formatage partagé des montants et des dates, toujours en français.
import type { SourceTransaction, TypeTransaction } from "@/types";
import { dateDepuisCle } from "./dates";

const FORMAT_MONTANT = new Intl.NumberFormat("fr-FR", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const FORMAT_COMPACT = new Intl.NumberFormat("fr-FR", { notation: "compact", maximumFractionDigits: 1 });
const FORMAT_NOMBRE = new Intl.NumberFormat("fr-FR");
const FORMAT_DATE_HEURE = new Intl.DateTimeFormat("fr-FR", {
  day: "2-digit",
  month: "short",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
});
const FORMAT_JOUR_COURT = new Intl.DateTimeFormat("fr-FR", { weekday: "short", day: "numeric", month: "short" });
const FORMAT_JOUR_LONG = new Intl.DateTimeFormat("fr-FR", {
  weekday: "long",
  day: "numeric",
  month: "long",
  year: "numeric",
});

// « 12 345,50 MAD » : toujours 2 décimales.
export function formaterMontant(montant: number): string {
  return `${FORMAT_MONTANT.format(montant)} MAD`;
}

// « 12,5 k » : pour les axes de graphique, où la place manque.
export function formaterMontantCompact(montant: number): string {
  return FORMAT_COMPACT.format(montant);
}

export function formaterNombre(nombre: number): string {
  return FORMAT_NOMBRE.format(nombre);
}

// « 01 nov. 2026, 09:52 »
export function formaterDateHeure(dateIso: string): string {
  return FORMAT_DATE_HEURE.format(new Date(dateIso));
}

// « dim. 1 nov. » à partir d'une clé AAAA-MM-JJ.
export function formaterJourCourt(cleJour: string): string {
  return FORMAT_JOUR_COURT.format(dateDepuisCle(cleJour));
}

// « dimanche 1 novembre 2026 » à partir d'une clé AAAA-MM-JJ.
export function formaterJourLong(cleJour: string): string {
  return FORMAT_JOUR_LONG.format(dateDepuisCle(cleJour));
}

const FORMAT_DATE = new Intl.DateTimeFormat("fr-FR", { day: "2-digit", month: "2-digit", year: "numeric" });
const FORMAT_HEURE = new Intl.DateTimeFormat("fr-FR", { hour: "2-digit", minute: "2-digit" });

// « 01/11/2026 »
export function formaterDate(date: Date): string {
  return FORMAT_DATE.format(date);
}

// « 10:45 »
export function formaterHeure(date: Date): string {
  return FORMAT_HEURE.format(date);
}

const FORMAT_MOIS =new Intl.DateTimeFormat("fr-FR", { month: "long", year: "numeric" });

// « novembre 2026 »
export function formaterMois(date: Date): string {
  return FORMAT_MOIS.format(date);
}

export function libelleTypeTransaction(type: TypeTransaction): string {
  return type === "CREDIT" ? "Crédit" : "Débit";
}

// Termes de l'espace collaborateur, plus parlants que Crédit / Débit.
export function libelleOperation(type: TypeTransaction): string {
  return type === "CREDIT" ? "Rechargement" : "Dépense";
}

export function libelleSource(source: SourceTransaction): string {
  return source === "RECO" ? "RECO" : "Plateforme";
}
