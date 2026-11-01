import type { LucideIcon } from "lucide-react";
import { Squelette } from "@/components/ui/Squelette";

interface ProprietesCarteIndicateur {
  icone: LucideIcon;
  libelle: string;
  valeur: string;
  // Information complémentaire sous la valeur (ex. montant total).
  detail?: string;
  chargement: boolean;
}

export function CarteIndicateur({ icone: Icone, libelle, valeur, detail, chargement }: ProprietesCarteIndicateur) {
  return (
    <div className="flex flex-col gap-3 rounded-xl border border-bordure bg-surface p-4 sm:p-5">
      <div className="flex items-center gap-3">
        <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primaire-doux text-primaire">
          <Icone className="size-5" aria-hidden />
        </span>
        <p className="text-sm font-medium text-texte-secondaire">{libelle}</p>
      </div>
      {chargement ? (
        <div className="flex flex-col gap-2" role="status" aria-label={`Chargement : ${libelle}`}>
          <Squelette className="h-8 w-3/4" />
          {detail !== undefined && <Squelette className="h-4 w-1/2" />}
        </div>
      ) : (
        <div>
          <p className="text-2xl font-semibold tabular-nums text-texte">{valeur}</p>
          {detail !== undefined && <p className="mt-1 text-sm tabular-nums text-texte-secondaire">{detail}</p>}
        </div>
      )}
    </div>
  );
}
