import type { LucideIcon } from "lucide-react";
import { Squelette } from "@/components/ui/Squelette";

interface ProprietesPetiteCarte {
  icone: LucideIcon;
  titre: string;
  // null pendant le chargement.
  valeur: string | null;
  detail?: string;
}

export function PetiteCarte({ icone: Icone, titre, valeur, detail }: ProprietesPetiteCarte) {
  return (
    <div className="rounded-xl border border-bordure bg-surface p-4">
      <div className="flex items-center gap-2 text-xs font-medium text-texte-secondaire">
        <Icone className="size-4" aria-hidden />
        {titre}
      </div>
      {valeur === null ? (
        <div className="mt-2 flex flex-col gap-1.5">
          <Squelette className="h-6 w-3/4" />
          <Squelette className="h-3 w-1/2" />
        </div>
      ) : (
        <>
          <p className="mt-1.5 text-lg font-semibold tabular-nums text-texte">{valeur}</p>
          {detail && <p className="text-xs text-texte-secondaire">{detail}</p>}
        </>
      )}
    </div>
  );
}
