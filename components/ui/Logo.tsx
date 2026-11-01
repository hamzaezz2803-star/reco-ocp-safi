import { Wallet } from "lucide-react";

// `compact` n'affiche que l'icône, pour les espaces étroits.
export function Logo({ compact = false }: { compact?: boolean }) {
  return (
    <div className="flex items-center gap-3">
      <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-primaire text-primaire-texte">
        <Wallet className="size-5" aria-hidden />
      </span>
      {compact ? (
        <span className="sr-only">Reco Solde, OCP Safi</span>
      ) : (
        <div className="leading-tight">
          <p className="font-semibold text-texte">Reco Solde</p>
          <p className="text-sm text-texte-secondaire">OCP Safi</p>
        </div>
      )}
    </div>
  );
}
