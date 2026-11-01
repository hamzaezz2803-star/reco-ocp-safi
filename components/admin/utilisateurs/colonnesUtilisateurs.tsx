import { KeyRound, Pencil, Power, PowerOff } from "lucide-react";
import { createColumnHelper } from "@tanstack/react-table";
import type { UtilisateurPublic } from "@/types";
import { formaterDate } from "@/lib/format";
import type { FonctionnalitesTableau } from "@/components/ui/tableau/fonctionnalites";
import { BadgeStatut } from "@/components/admin/collaborateurs/BadgeStatut";
import { BadgeRole } from "./BadgeRole";

const helper = createColumnHelper<FonctionnalitesTableau, UtilisateurPublic>();

export interface ActionsUtilisateur {
  modifier: (utilisateur: UtilisateurPublic) => void;
  reinitialiserMotDePasse: (utilisateur: UtilisateurPublic) => void;
  basculerStatut: (utilisateur: UtilisateurPublic) => void;
}

const STYLE_ACTION =
  "rounded-lg p-1.5 text-texte-secondaire hover:bg-primaire-doux hover:text-texte focus-visible:outline-2 focus-visible:outline-primaire disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-transparent";

function BoutonsActions({ utilisateur, actions, estMoi }: { utilisateur: UtilisateurPublic; actions: ActionsUtilisateur; estMoi: boolean }) {
  const IconeStatut = utilisateur.actif ? PowerOff : Power;
  const verbeStatut = utilisateur.actif ? "Désactiver" : "Activer";
  return (
    <div className="flex justify-end gap-1">
      <button type="button" onClick={() => actions.modifier(utilisateur)} aria-label={`Modifier ${utilisateur.nom}`} title="Modifier" className={STYLE_ACTION}>
        <Pencil className="size-4" aria-hidden />
      </button>
      <button
        type="button"
        onClick={() => actions.reinitialiserMotDePasse(utilisateur)}
        aria-label={`Réinitialiser le mot de passe de ${utilisateur.nom}`}
        title="Réinitialiser le mot de passe"
        className={STYLE_ACTION}
      >
        <KeyRound className="size-4" aria-hidden />
      </button>
      {/* Son propre compte ne se désactive pas : bouton grisé, avec la raison au survol. */}
      <button
        type="button"
        onClick={() => actions.basculerStatut(utilisateur)}
        disabled={estMoi}
        aria-label={`${verbeStatut} ${utilisateur.nom}`}
        title={estMoi ? "Vous ne pouvez pas désactiver votre propre compte" : verbeStatut}
        className={STYLE_ACTION}
      >
        <IconeStatut className="size-4" aria-hidden />
      </button>
    </div>
  );
}

// `actions` doit être stable ; `idConnecte` repère la ligne du super admin connecté.
export function creerColonnesUtilisateurs(actions: ActionsUtilisateur, idConnecte: string) {
  return helper.columns([
    helper.accessor("nom", {
      header: "Nom",
      sortFn: "text",
      cell: (info) => (
        <span className="font-medium">
          {info.getValue()}
          {info.row.original.id === idConnecte && <span className="ml-1.5 text-xs font-normal text-texte-secondaire">(vous)</span>}
        </span>
      ),
    }),
    helper.accessor("email", { header: "Email", sortFn: "text" }),
    helper.accessor("role", { header: "Rôle", sortFn: "text", cell: (info) => <BadgeRole role={info.getValue()} /> }),
    helper.accessor("actif", { header: "Statut", sortFn: "basic", cell: (info) => <BadgeStatut actif={info.getValue()} /> }),
    helper.accessor("dateCreation", {
      header: "Créé le",
      sortFn: "basic",
      cell: (info) => <span className="whitespace-nowrap tabular-nums text-texte-secondaire">{formaterDate(new Date(info.getValue()))}</span>,
    }),
    helper.display({
      id: "actions",
      header: () => <span className="sr-only">Actions</span>,
      cell: ({ row }) => <BoutonsActions utilisateur={row.original} actions={actions} estMoi={row.original.id === idConnecte} />,
    }),
  ]);
}
