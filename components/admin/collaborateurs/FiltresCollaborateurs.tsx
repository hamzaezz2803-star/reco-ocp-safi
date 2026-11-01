import { SERVICES } from "@/types";
import { ChampRecherche } from "@/components/ui/ChampRecherche";
import { ChampSelection } from "@/components/ui/ChampSelection";

export type FiltreStatut = "tous" | "actifs" | "desactives";

export interface Filtres {
  recherche: string;
  service: string;
  statut: FiltreStatut;
}

// Paramètres d'URL de la page : filtres, tri, page et taille de page (valeurs par défaut absentes de l'URL).
export const PARAMETRES_COLLABORATEURS = {
  recherche: "",
  service: "",
  statut: "tous",
  tri: "nom",
  page: "1",
  taille: "10",
};

const OPTIONS_SERVICES = SERVICES.map((service) => ({ valeur: service, libelle: service }));
export const OPTIONS_STATUT = [
  { valeur: "tous", libelle: "Tous les statuts" },
  { valeur: "actifs", libelle: "Actifs" },
  { valeur: "desactives", libelle: "Désactivés" },
];

// Une valeur d'URL modifiée à la main et inconnue retombe sur « tous ».
export function lireStatut(valeur: string): FiltreStatut {
  return valeur === "actifs" || valeur === "desactives" ? valeur : "tous";
}

interface ProprietesFiltresCollaborateurs {
  filtres: Filtres;
  changer: (modification: Partial<Filtres>) => void;
}

export function FiltresCollaborateurs({ filtres, changer }: ProprietesFiltresCollaborateurs) {
  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-[minmax(0,1fr)_12rem_12rem]">
      <ChampRecherche
        id="recherche-collaborateurs"
        libelle="Rechercher par matricule, nom ou prénom"
        placeholder="Matricule, nom ou prénom"
        valeur={filtres.recherche}
        changer={(recherche) => changer({ recherche })}
      />
      <ChampSelection
        id="filtre-service"
        libelle="Filtrer par service"
        libelleMasque
        optionVide="Tous les services"
        options={OPTIONS_SERVICES}
        value={filtres.service}
        onChange={(evenement) => changer({ service: evenement.target.value })}
      />
      <ChampSelection
        id="filtre-statut"
        libelle="Filtrer par statut"
        libelleMasque
        options={OPTIONS_STATUT}
        value={filtres.statut}
        onChange={(evenement) => changer({ statut: evenement.target.value as FiltreStatut })}
      />
    </div>
  );
}
