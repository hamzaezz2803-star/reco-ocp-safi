import { Inbox } from "lucide-react";

// Message affiché quand une liste ou un graphique n'a aucune donnée.
export function EtatVide({ message }: { message: string }) {
  return (
    <div className="flex flex-col items-center gap-2 py-10 text-center text-sm text-texte-secondaire">
      <Inbox className="size-6" aria-hidden />
      <p>{message}</p>
    </div>
  );
}
