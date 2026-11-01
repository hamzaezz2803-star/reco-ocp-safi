import { Wallet } from "lucide-react";
import type { Solde } from "@/types";
import { formaterDateHeure, formaterMontant } from "@/lib/format";
import { Squelette } from "@/components/ui/Squelette";

// Carte principale de l'accueil : le solde, en très grand, sur fond vert OCP.
export function CarteSolde({ solde }: { solde: Solde | null }) {
  return (
    <section aria-label="Mon solde" className="rounded-2xl bg-primaire p-6 text-primaire-texte shadow-sm sm:p-8">
      <div className="flex items-center gap-2 text-sm font-medium opacity-90">
        <Wallet className="size-5" aria-hidden />
        Solde disponible
      </div>
      {solde === null ? (
        <div role="status" aria-label="Chargement du solde" className="mt-4 flex flex-col gap-2">
          <Squelette className="h-11 w-3/5 bg-primaire-texte/20" />
          <Squelette className="h-4 w-2/5 bg-primaire-texte/20" />
        </div>
      ) : (
        <>
          <p className="mt-3 text-4xl font-bold tabular-nums sm:text-5xl">{formaterMontant(solde.solde)}</p>
          <p className="mt-2 text-sm opacity-90">Mis à jour le {formaterDateHeure(solde.derniereMaj)}</p>
        </>
      )}
    </section>
  );
}
