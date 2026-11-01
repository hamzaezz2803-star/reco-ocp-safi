import { Search } from "lucide-react";
import { SERVICES } from "@/types";
import { ChampSelection } from "@/components/ui/ChampSelection";

export type FiltreStatut = "tous" | "actifs" | "desactives";

export interface Filtres {
  recherche: string;
  service: string;
  statut: FiltreStatut;
}

export const FILTRES_INITIAUX: Filtres = { recherche: "", service: "", statut: "tous" };

const OPTIONS_SERVICES = SERVICES.map((service) => ({ valeur: service, libelle: service }));
export const OPTIONS_STATUT = [
  { valeur: "tous", libelle: "Tous les statuts" },
  { valeur: "actifs", libelle: "Actifs" },
  { valeur: "desactives", libelle: "Désactivés" },
];

interface ProprietesFiltresCollaborateurs {
  filtres: Filtres;
  changer: (modification: Partial<Filtres>) => void;
}

export function FiltresCollaborateurs({ filtres, changer }: ProprietesFiltresCollaborateurs) {
  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-[minmax(0,1fr)_12rem_12rem]">
      <div className="relative">
        <label htmlFor="recherche-collaborateurs" className="sr-only">
          Rechercher par matricule, nom ou prénom
        </label>
        <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-texte-secondaire" aria-hidden />
        <input
          id="recherche-collaborateurs"
          type="search"
          value={filtres.recherche}
          onChange={(evenement) => changer({ recherche: evenement.target.value })}
          placeholder="Matricule, nom ou prénom"
          className="w-full rounded-lg border border-bordure bg-surface py-2.5 pl-9 pr-3 text-base text-texte placeholder:text-texte-secondaire focus:border-primaire focus:outline-2 focus:outline-primaire/30"
        />
      </div>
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
