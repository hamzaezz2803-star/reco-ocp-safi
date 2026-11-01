import { ArrowDownLeft, ArrowUpRight, type LucideIcon } from "lucide-react";
import type { Solde, Transaction, TypeTransaction } from "@/types";
import { cleJour } from "@/lib/dates";
import { formaterDateHeure, formaterMois, formaterMontant } from "@/lib/format";
import { Carte } from "@/components/ui/Carte";

// Somme en centimes pour éviter les erreurs d'arrondi des nombres à virgule.
function totalDuMois(transactions: Transaction[], type: TypeTransaction, mois: string): number {
  const centimes = transactions
    .filter((t) => t.type === type && cleJour(new Date(t.date)).startsWith(mois))
    .reduce((total, t) => total + Math.round(t.montant * 100), 0);
  return centimes / 100;
}

function TotalMois({ icone: Icone, libelle, montant }: { icone: LucideIcon; libelle: string; montant: number }) {
  return (
    <div className="flex items-center gap-3 rounded-lg border border-bordure px-3 py-2.5">
      <Icone className="size-5 shrink-0 text-texte-secondaire" aria-hidden />
      <div>
        <p className="text-xs text-texte-secondaire">{libelle}</p>
        <p className="font-semibold tabular-nums text-texte">{formaterMontant(montant)}</p>
      </div>
    </div>
  );
}

export function CarteSolde({ solde, transactions }: { solde: Solde; transactions: Transaction[] }) {
  const maintenant = new Date();
  const mois = cleJour(maintenant).slice(0, 7);

  return (
    <Carte titre="Solde">
      <p className="text-3xl font-semibold tabular-nums text-texte">{formaterMontant(solde.solde)}</p>
      <p className="mt-1 text-sm text-texte-secondaire">Mis à jour le {formaterDateHeure(solde.derniereMaj)}</p>
      <h3 className="mb-2 mt-5 text-sm font-medium text-texte first-letter:uppercase">{formaterMois(maintenant)}</h3>
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
        <TotalMois icone={ArrowDownLeft} libelle="Total rechargé" montant={totalDuMois(transactions, "CREDIT", mois)} />
        <TotalMois icone={ArrowUpRight} libelle="Total dépensé" montant={totalDuMois(transactions, "DEBIT", mois)} />
      </div>
    </Carte>
  );
}
