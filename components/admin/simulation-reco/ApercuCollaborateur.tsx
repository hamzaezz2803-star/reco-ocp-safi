import { UserX } from "lucide-react";
import { formaterMontant } from "@/lib/format";
import { Avatar } from "@/components/ui/Avatar";
import { BadgeStatut } from "@/components/admin/collaborateurs/BadgeStatut";
import type { LigneCollaborateur } from "@/components/admin/collaborateurs/useCollaborateurs";

// Rappel du collaborateur visé, pour vérifier la cible avant d'envoyer.
export function ApercuCollaborateur({ matricule, collaborateur }: { matricule: string; collaborateur?: LigneCollaborateur }) {
  if (matricule.trim() === "") return null;

  if (!collaborateur) {
    return (
      <div className="flex items-center gap-2 rounded-lg border border-dashed border-bordure px-3 py-2.5 text-sm text-texte-secondaire">
        <UserX className="size-4 shrink-0" aria-hidden />
        Aucun collaborateur ne porte ce matricule : l&apos;envoi recevra une réponse 404.
      </div>
    );
  }

  const nomComplet = `${collaborateur.prenom} ${collaborateur.nom}`;
  return (
    <div className="flex items-center gap-3 rounded-lg border border-bordure px-3 py-2.5" aria-live="polite">
      <Avatar nom={nomComplet} />
      <div className="min-w-0 flex-1 leading-tight">
        <p className="truncate text-sm font-medium text-texte">{nomComplet}</p>
        <p className="text-xs text-texte-secondaire">{collaborateur.service}</p>
      </div>
      <div className="flex flex-col items-end gap-1">
        <span className="text-sm font-semibold tabular-nums text-texte">{formaterMontant(collaborateur.solde)}</span>
        <BadgeStatut actif={collaborateur.actif} />
      </div>
    </div>
  );
}
