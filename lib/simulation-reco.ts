// Simulation du webhook RECO : envoie un rechargement via crediter() et présente le résultat
// comme la future API HTTP le renverra (code HTTP + corps JSON).
import type { CodeErreur } from "@/types";
import { crediter, estErreurApi } from "@/lib/api";
import { cleJour } from "./dates";

export interface RequeteRechargement {
  transactionId: string;
  matricule: string;
  // NaN si la saisie n'est pas un nombre : l'API répond alors 400.
  montant: number;
}

export type NatureReponse = "succes" | "dejaTraite" | "erreur";

export interface ReponseSimulee {
  codeHttp: number;
  nature: NatureReponse;
  corps: Record<string, unknown>;
  // Solde à afficher après l'appel, connu seulement en cas de succès ou de doublon.
  nouveauSolde?: number;
}

// Codes HTTP et codes d'erreur exposés à RECO (noms côté contrat d'API, pas côté application).
const ERREURS_HTTP: Partial<Record<CodeErreur, { codeHttp: number; code: string }>> = {
  MATRICULE_INCONNU: { codeHttp: 404, code: "COLLABORATEUR_INCONNU" },
  MONTANT_INVALIDE: { codeHttp: 400, code: "MONTANT_INVALIDE" },
  CHAMPS_INVALIDES: { codeHttp: 400, code: "CHAMPS_INVALIDES" },
  COMPTE_DESACTIVE: { codeHttp: 403, code: "COMPTE_DESACTIVE" },
  NON_AUTHENTIFIE: { codeHttp: 401, code: "NON_AUTHENTIFIE" },
  ACCES_REFUSE: { codeHttp: 403, code: "ACCES_REFUSE" },
};

const CARACTERES_ID = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

// « RECO-20261101-A7K2P » : date du jour et 5 caractères aléatoires sans ambiguïté (ni O/0 ni I/1).
export function genererTransactionId(): string {
  const aleatoires = crypto.getRandomValues(new Uint8Array(5));
  const suffixe = Array.from(aleatoires, (octet) => CARACTERES_ID[octet % CARACTERES_ID.length]).join("");
  return `RECO-${cleJour(new Date()).replaceAll("-", "")}-${suffixe}`;
}

// Accepte « 250 », « 250,50 » ou « 1 250.5 » ; toute autre saisie devient NaN.
export function lireMontant(saisie: string): number {
  const texte = saisie.replace(/\s/g, "").replace(",", ".");
  return /^-?\d+(\.\d+)?$/.test(texte) ? Number(texte) : Number.NaN;
}

function versCentimes(montant: number): number {
  return Math.round(montant * 100);
}

export async function envoyerRechargement(requete: RequeteRechargement): Promise<ReponseSimulee> {
  try {
    const { transaction, dejaTraite } = await crediter(requete);
    const ancienSolde = (versCentimes(transaction.soldeApres) - versCentimes(transaction.montant)) / 100;
    const commun = { transaction_id: transaction.reference, matricule: transaction.matricule, montant: transaction.montant };

    if (dejaTraite) {
      // Le crédit d'origine est renvoyé tel quel : le solde n'a pas bougé une seconde fois.
      return {
        codeHttp: 200,
        nature: "dejaTraite",
        corps: { statut: "deja_traite", dejaTraite: true, ...commun, credite_le: transaction.date },
      };
    }
    return {
      codeHttp: 200,
      nature: "succes",
      nouveauSolde: transaction.soldeApres,
      corps: {
        statut: "credite",
        dejaTraite: false,
        ...commun,
        ancien_solde: ancienSolde,
        nouveau_solde: transaction.soldeApres,
        date: transaction.date,
      },
    };
  } catch (exception) {
    const erreur = estErreurApi(exception) ? ERREURS_HTTP[exception.code] : undefined;
    const message = estErreurApi(exception) ? exception.message : "Erreur interne du serveur.";
    return {
      codeHttp: erreur?.codeHttp ?? 500,
      nature: "erreur",
      corps: { erreur: erreur?.code ?? "ERREUR_INTERNE", message },
    };
  }
}
