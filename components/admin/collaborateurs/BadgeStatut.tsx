import { CircleCheck, CircleX } from "lucide-react";

// Icône + libellé : le statut ne dépend jamais de la seule couleur.
export function BadgeStatut({ actif }: { actif: boolean }) {
  const Icone = actif ? CircleCheck : CircleX;
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-xs font-medium ${
        actif ? "bg-primaire-doux text-primaire" : "bg-erreur-fond text-erreur"
      }`}
    >
      <Icone className="size-3.5" aria-hidden />
      {actif ? "Actif" : "Désactivé"}
    </span>
  );
}
