import { ArrowDownLeft, ArrowUpRight } from "lucide-react";
import type { TypeTransaction } from "@/types";
import { libelleTypeTransaction } from "@/lib/format";

// Icône + libellé : le type ne dépend jamais de la seule couleur.
export function BadgeTypeTransaction({ type }: { type: TypeTransaction }) {
  const estCredit = type === "CREDIT";
  const Icone = estCredit ? ArrowDownLeft : ArrowUpRight;

  return (
    <span
      className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-xs font-medium ${
        estCredit ? "bg-primaire-doux text-primaire" : "bg-debit-doux text-debit"
      }`}
    >
      <Icone className="size-3.5" aria-hidden />
      {libelleTypeTransaction(type)}
    </span>
  );
}
