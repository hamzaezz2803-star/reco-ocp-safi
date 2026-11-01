import { Briefcase, Clock, IdCard } from "lucide-react";
import type { CollaborateurPublic } from "@/types";
import { formaterDateHeure } from "@/lib/format";
import { Avatar } from "@/components/ui/Avatar";
import { BadgeStatut } from "@/components/admin/collaborateurs/BadgeStatut";

function Information({ icone: Icone, texte }: { icone: typeof IdCard; texte: string }) {
  return (
    <span className="inline-flex items-center gap-1.5">
      <Icone className="size-4" aria-hidden />
      {texte}
    </span>
  );
}

export function EnTeteFiche({ collaborateur }: { collaborateur: CollaborateurPublic }) {
  const nomComplet = `${collaborateur.prenom} ${collaborateur.nom}`;
  const connexion = collaborateur.derniereConnexion
    ? `Dernière connexion : ${formaterDateHeure(collaborateur.derniereConnexion)}`
    : "Jamais connecté";

  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
      <Avatar nom={nomComplet} taille="grande" />
      <div className="flex min-w-0 flex-col gap-1.5">
        <div className="flex flex-wrap items-center gap-2">
          <h2 className="text-xl font-semibold text-texte">{nomComplet}</h2>
          <BadgeStatut actif={collaborateur.actif} />
        </div>
        <div className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-texte-secondaire">
          <Information icone={IdCard} texte={`Matricule ${collaborateur.matricule}`} />
          <Information icone={Briefcase} texte={collaborateur.service} />
          <Information icone={Clock} texte={connexion} />
        </div>
      </div>
    </div>
  );
}
