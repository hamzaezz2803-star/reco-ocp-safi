import { Inbox, type LucideIcon } from "lucide-react";

interface ProprietesEtatVide {
  message: string;
  // Icône évocatrice du contenu attendu (ex. SearchX pour une recherche sans résultat).
  icone?: LucideIcon;
}

// Message affiché quand une liste ou un graphique n'a aucune donnée.
export function EtatVide({ message, icone: Icone = Inbox }: ProprietesEtatVide) {
  return (
    <div className="flex flex-col items-center gap-3 py-10 text-center text-sm text-texte-secondaire">
      <span className="flex size-12 items-center justify-center rounded-full bg-fond">
        <Icone className="size-6" aria-hidden />
      </span>
      <p className="max-w-xs">{message}</p>
    </div>
  );
}
