import { Wallet } from "lucide-react";

export function Logo() {
  return (
    <div className="flex items-center gap-3">
      <span className="flex size-10 items-center justify-center rounded-lg bg-primaire text-primaire-texte">
        <Wallet className="size-5" aria-hidden />
      </span>
      <div className="leading-tight">
        <p className="font-semibold text-texte">Reco Solde</p>
        <p className="text-sm text-texte-secondaire">OCP Safi</p>
      </div>
    </div>
  );
}
