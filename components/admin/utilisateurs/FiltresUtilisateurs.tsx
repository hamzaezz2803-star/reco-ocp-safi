import { Search } from "lucide-react";
import type { RoleAdmin, UtilisateurPublic } from "@/types";
import { contientTexte } from "@/lib/recherche";
import { ChampSelection } from "@/components/ui/ChampSelection";
import { OPTIONS_STATUT, type FiltreStatut } from "@/components/admin/collaborateurs/FiltresCollaborateurs";

export interface FiltresUtilisateurs {
  recherche: string;
  role: RoleAdmin | "";
  statut: FiltreStatut;
}

export const FILTRES_UTILISATEURS_INITIAUX: FiltresUtilisateurs = { recherche: "", role: "", statut: "tous" };

const OPTIONS_ROLE = [
  { valeur: "super_admin", libelle: "Super administrateurs" },
  { valeur: "admin", libelle: "Administrateurs" },
];

export function filtrerUtilisateurs(utilisateurs: UtilisateurPublic[], { recherche, role, statut }: FiltresUtilisateurs) {
  return utilisateurs.filter(
    (u) =>
      contientTexte([u.nom, u.email], recherche) &&
      (role === "" || u.role === role) &&
      (statut === "tous" || u.actif === (statut === "actifs")),
  );
}

interface ProprietesBarreFiltres {
  filtres: FiltresUtilisateurs;
  changer: (modification: Partial<FiltresUtilisateurs>) => void;
}

export function BarreFiltresUtilisateurs({ filtres, changer }: ProprietesBarreFiltres) {
  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-[minmax(0,1fr)_14rem_12rem]">
      <div className="relative">
        <label htmlFor="recherche-utilisateurs" className="sr-only">
          Rechercher par nom ou email
        </label>
        <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-texte-secondaire" aria-hidden />
        <input
          id="recherche-utilisateurs"
          type="search"
          value={filtres.recherche}
          onChange={(evenement) => changer({ recherche: evenement.target.value })}
          placeholder="Nom ou email"
          className="w-full rounded-lg border border-bordure bg-surface py-2.5 pl-9 pr-3 text-base text-texte placeholder:text-texte-secondaire focus:border-primaire focus:outline-2 focus:outline-primaire/30"
        />
      </div>
      <ChampSelection
        id="filtre-role"
        libelle="Filtrer par rôle"
        libelleMasque
        optionVide="Tous les rôles"
        options={OPTIONS_ROLE}
        value={filtres.role}
        onChange={(evenement) => changer({ role: evenement.target.value as FiltresUtilisateurs["role"] })}
      />
      <ChampSelection
        id="filtre-statut-utilisateurs"
        libelle="Filtrer par statut"
        libelleMasque
        options={OPTIONS_STATUT}
        value={filtres.statut}
        onChange={(evenement) => changer({ statut: evenement.target.value as FiltreStatut })}
      />
    </div>
  );
}
