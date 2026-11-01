import Link from "next/link";
import { Pencil, Power, PowerOff } from "lucide-react";
import {
  createColumnHelper,
  createPaginatedRowModel,
  createSortedRowModel,
  rowPaginationFeature,
  rowSortingFeature,
  sortFn_alphanumeric,
  sortFn_basic,
  sortFn_text,
  tableFeatures,
} from "@tanstack/react-table";
import { formaterDateHeure, formaterMontant } from "@/lib/format";
import { BadgeStatut } from "./BadgeStatut";
import type { LigneCollaborateur } from "./useCollaborateurs";

// Tri et pagination faits dans le navigateur : la liste complète est déjà chargée.
export const fonctionnalitesTableau = tableFeatures({
  rowSortingFeature,
  sortedRowModel: createSortedRowModel(),
  rowPaginationFeature,
  paginatedRowModel: createPaginatedRowModel(),
  sortFns: { alphanumeric: sortFn_alphanumeric, text: sortFn_text, basic: sortFn_basic },
});

const helper = createColumnHelper<typeof fonctionnalitesTableau, LigneCollaborateur>();

export function cheminCollaborateur(matricule: string): string {
  return `/admin/collaborateurs/${encodeURIComponent(matricule)}`;
}

export interface ActionsLigne {
  modifier: (ligne: LigneCollaborateur) => void;
  basculerStatut: (ligne: LigneCollaborateur) => void;
}

const STYLE_ACTION =
  "rounded-lg p-1.5 text-texte-secondaire hover:bg-primaire-doux hover:text-texte focus-visible:outline-2 focus-visible:outline-primaire";

// Les boutons d'action n'ouvrent pas la fiche : le clic ne remonte pas jusqu'à la ligne.
function ActionsCollaborateur({ ligne, actions }: { ligne: LigneCollaborateur; actions: ActionsLigne }) {
  const IconeStatut = ligne.actif ? PowerOff : Power;
  const libelleStatut = `${ligne.actif ? "Désactiver" : "Activer"} ${ligne.prenom} ${ligne.nom}`;
  return (
    <div className="flex justify-end gap-1" onClick={(evenement) => evenement.stopPropagation()}>
      <button
        type="button"
        onClick={() => actions.modifier(ligne)}
        aria-label={`Modifier ${ligne.prenom} ${ligne.nom}`}
        title="Modifier"
        className={STYLE_ACTION}
      >
        <Pencil className="size-4" aria-hidden />
      </button>
      <button
        type="button"
        onClick={() => actions.basculerStatut(ligne)}
        aria-label={libelleStatut}
        title={ligne.actif ? "Désactiver" : "Activer"}
        className={STYLE_ACTION}
      >
        <IconeStatut className="size-4" aria-hidden />
      </button>
    </div>
  );
}

// `actions` doit être stable (fonctions setState) : les colonnes sont créées une seule fois.
export function creerColonnes(actions: ActionsLigne) {
  return helper.columns([
    helper.accessor("matricule", {
      header: "Matricule",
      sortFn: "alphanumeric",
      cell: (info) => (
        <Link
          href={cheminCollaborateur(info.getValue())}
          onClick={(evenement) => evenement.stopPropagation()}
          className="font-medium tabular-nums text-texte hover:underline focus-visible:outline-2 focus-visible:outline-primaire"
        >
          {info.getValue()}
        </Link>
      ),
    }),
    helper.accessor("nom", { header: "Nom", sortFn: "text" }),
    helper.accessor("prenom", { header: "Prénom", sortFn: "text" }),
    helper.accessor("service", { header: "Service", sortFn: "text" }),
    helper.accessor("solde", {
      header: "Solde",
      sortFn: "basic",
      cell: (info) => <span className="block whitespace-nowrap text-right tabular-nums">{formaterMontant(info.getValue())}</span>,
    }),
    helper.accessor("actif", { header: "Statut", sortFn: "basic", cell: (info) => <BadgeStatut actif={info.getValue()} /> }),
    // Chaîne vide pour « jamais connecté » : trié avant toute date en ordre croissant.
    helper.accessor((ligne) => ligne.derniereConnexion ?? "", {
      id: "derniereConnexion",
      header: "Dernière connexion",
      sortFn: "basic",
      cell: (info) => (
        <span className="whitespace-nowrap text-texte-secondaire">
          {info.getValue() ? formaterDateHeure(info.getValue()) : "Jamais"}
        </span>
      ),
    }),
    helper.display({
      id: "actions",
      header: () => <span className="sr-only">Actions</span>,
      cell: ({ row }) => <ActionsCollaborateur ligne={row.original} actions={actions} />,
    }),
  ]);
}
