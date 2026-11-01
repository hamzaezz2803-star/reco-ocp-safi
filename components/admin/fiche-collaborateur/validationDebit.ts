import { formaterMontant } from "@/lib/format";

export interface SaisieDebit {
  montant: string;
  libelle: string;
}

export type ResultatValidationDebit =
  | { valide: true; montant: number; libelle: string }
  | { valide: false; erreurs: Partial<Record<keyof SaisieDebit, string>> };

// Accepte la saisie française : « 25,50 », « 1 250 » ou « 25.5 ».
const FORMAT_MONTANT = /^\d+([.,]\d+)?$/;

function verifierMontant(saisie: string, soldeCentimes: number): { erreur: string } | { centimes: number } {
  const texte = saisie.replace(/\s/g, "");
  if (texte === "") return { erreur: "Saisissez un montant." };
  if (texte.startsWith("-")) return { erreur: "Le montant doit être supérieur à 0." };
  if (!FORMAT_MONTANT.test(texte)) return { erreur: "Le montant doit être un nombre, par exemple 25,50." };
  const decimales = texte.split(/[.,]/)[1] ?? "";
  if (decimales.length > 2) return { erreur: "Le montant ne peut pas avoir plus de 2 décimales." };

  const centimes = Math.round(Number(texte.replace(",", ".")) * 100);
  if (centimes === 0) return { erreur: "Le montant doit être supérieur à 0." };
  if (centimes > soldeCentimes) {
    return { erreur: `Solde insuffisant : le montant dépasse le solde actuel (${formaterMontant(soldeCentimes / 100)}).` };
  }
  return { centimes };
}

export function validerDebit(saisie: SaisieDebit, solde: number): ResultatValidationDebit {
  const montant = verifierMontant(saisie.montant, Math.round(solde * 100));
  const libelle = saisie.libelle.trim();
  const erreurs: Partial<Record<keyof SaisieDebit, string>> = {};
  if ("erreur" in montant) erreurs.montant = montant.erreur;
  if (libelle === "") erreurs.libelle = "Le libellé est obligatoire.";

  if ("erreur" in montant || erreurs.libelle) return { valide: false, erreurs };
  return { valide: true, montant: montant.centimes / 100, libelle };
}
