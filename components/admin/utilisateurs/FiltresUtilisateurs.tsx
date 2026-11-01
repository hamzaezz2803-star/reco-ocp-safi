import type { RoleAdmin, UtilisateurPublic } from "@/types";
import { contientTexte } from "@/lib/recherche";
import { ChampRecherche } from "@/components/ui/ChampRecherche";
import { ChampSelection } from "@/components/ui/ChampSelection";
import { lireStatut, OPTIONS_STATUT, type FiltreStatut } from "@/components/admin/collaborateurs/FiltresCollaborateurs";

export interface FiltresUtilisateurs {
  recherche: string;
  role: RoleAdmin | "";
  statut: FiltreStatut;
}

// Paramètres d'URL de la page (valeurs par défaut absentes de l'URL).
export const PARAMETRES_UTILISATEURS = { recherche: "", role: "", statut: "tous", tri: "nom", page: "1", taille: "10" };

export function lireFiltresUtilisateurs(parametres: typeof PARAMETRES_UTILISATEURS): FiltresUtilisateurs {
  const role = parametres.role === "admin" || parametres.role === "super_admin" ? parametres.role : "";
  return { recherche: parametres.recherche, role, statut: lireStatut(parametres.statut) };
}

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
      <ChampRecherche
        id="recherche-utilisateurs"
        libelle="Rechercher par nom ou email"
        placeholder="Nom ou email"
        valeur={filtres.recherche}
        changer={(recherche) => changer({ recherche })}
      />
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
