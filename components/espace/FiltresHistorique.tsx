import type { Transaction, TypeTransaction } from "@/types";
import { cleJour } from "@/lib/dates";
import { ChampSelection } from "@/components/ui/ChampSelection";
import { ChampTexte } from "@/components/ui/ChampTexte";

export type Periode = "ce-mois" | "mois-dernier" | "trois-mois" | "personnalisee";

export interface FiltresHistorique {
  periode: Periode;
  // Utilisées seulement pour une période personnalisée (AAAA-MM-JJ).
  dateDebut: string;
  dateFin: string;
  type: TypeTransaction | "";
}

// Paramètres d'URL de l'historique (valeurs par défaut absentes de l'URL).
export const PARAMETRES_HISTORIQUE = { periode: "ce-mois", du: "", au: "", type: "" };

const PERIODES: Periode[] = ["ce-mois", "mois-dernier", "trois-mois", "personnalisee"];
const FORMAT_JOUR = /^\d{4}-\d{2}-\d{2}$/;

// Les valeurs d'URL invalides (modifiées à la main) retombent sur les valeurs par défaut.
export function lireFiltres(parametres: typeof PARAMETRES_HISTORIQUE): FiltresHistorique {
  return {
    periode: PERIODES.find((periode) => periode === parametres.periode) ?? "ce-mois",
    dateDebut: FORMAT_JOUR.test(parametres.du) ? parametres.du : "",
    dateFin: FORMAT_JOUR.test(parametres.au) ? parametres.au : "",
    type: parametres.type === "CREDIT" || parametres.type === "DEBIT" ? parametres.type : "",
  };
}

const OPTIONS_PERIODE = [
  { valeur: "ce-mois", libelle: "Ce mois-ci" },
  { valeur: "mois-dernier", libelle: "Le mois dernier" },
  { valeur: "trois-mois", libelle: "Les 3 derniers mois" },
  { valeur: "personnalisee", libelle: "Période personnalisée" },
];

const OPTIONS_TYPE: { valeur: TypeTransaction | ""; libelle: string }[] = [
  { valeur: "", libelle: "Tout" },
  { valeur: "CREDIT", libelle: "Rechargements" },
  { valeur: "DEBIT", libelle: "Dépenses" },
];

function premierDuMois(decalageMois: number): Date {
  const aujourdHui = new Date();
  return new Date(aujourdHui.getFullYear(), aujourdHui.getMonth() + decalageMois, 1);
}

export function periodePersonnaliseeInvalide({ periode, dateDebut, dateFin }: FiltresHistorique): boolean {
  return periode === "personnalisee" && dateDebut !== "" && dateFin !== "" && dateDebut > dateFin;
}

// Bornes incluses de la période (jours locaux) ; chaîne vide = pas de borne.
export function bornesPeriode(filtres: FiltresHistorique): { dateDebut: string; dateFin: string } {
  const aujourdHui = cleJour(new Date());
  switch (filtres.periode) {
    case "ce-mois":
      return { dateDebut: cleJour(premierDuMois(0)), dateFin: aujourdHui };
    case "mois-dernier": {
      const dernierJour = premierDuMois(0);
      dernierJour.setDate(0);
      return { dateDebut: cleJour(premierDuMois(-1)), dateFin: cleJour(dernierJour) };
    }
    case "trois-mois":
      return { dateDebut: cleJour(premierDuMois(-2)), dateFin: aujourdHui };
    case "personnalisee":
      return periodePersonnaliseeInvalide(filtres)
        ? { dateDebut: "", dateFin: "" }
        : { dateDebut: filtres.dateDebut, dateFin: filtres.dateFin };
  }
}

export function dansPeriode(operation: Transaction, { dateDebut, dateFin }: { dateDebut: string; dateFin: string }): boolean {
  const jour = cleJour(new Date(operation.date));
  return (dateDebut === "" || jour >= dateDebut) && (dateFin === "" || jour <= dateFin);
}

interface ProprietesFiltres {
  filtres: FiltresHistorique;
  changer: (modification: Partial<FiltresHistorique>) => void;
}

export function BarreFiltresHistorique({ filtres, changer }: ProprietesFiltres) {
  return (
    <div className="flex flex-col gap-3">
      <ChampSelection
        id="historique-periode"
        libelle="Période"
        options={OPTIONS_PERIODE}
        value={filtres.periode}
        onChange={(evenement) => changer({ periode: evenement.target.value as Periode })}
      />
      {filtres.periode === "personnalisee" && (
        <div className="grid grid-cols-2 gap-3">
          <ChampTexte
            id="historique-du"
            libelle="Du"
            type="date"
            value={filtres.dateDebut}
            max={filtres.dateFin || undefined}
            onChange={(evenement) => changer({ dateDebut: evenement.target.value })}
          />
          <ChampTexte
            id="historique-au"
            libelle="Au"
            type="date"
            value={filtres.dateFin}
            min={filtres.dateDebut || undefined}
            erreur={periodePersonnaliseeInvalide(filtres) ? "Doit être après la date de début." : undefined}
            onChange={(evenement) => changer({ dateFin: evenement.target.value })}
          />
        </div>
      )}
      {/* Choix du type en boutons : plus rapide au doigt qu'une liste déroulante. */}
      <div role="radiogroup" aria-label="Type d'opérations" className="grid grid-cols-3 gap-1 rounded-lg bg-fond p-1">
        {OPTIONS_TYPE.map(({ valeur, libelle }) => {
          const actif = filtres.type === valeur;
          return (
            <button
              key={libelle}
              type="button"
              role="radio"
              aria-checked={actif}
              onClick={() => changer({ type: valeur })}
              className={`rounded-md px-2 py-2 text-sm font-medium focus-visible:outline-2 focus-visible:outline-primaire ${
                actif ? "bg-surface text-primaire shadow-sm" : "text-texte-secondaire hover:text-texte"
              }`}
            >
              {libelle}
            </button>
          );
        })}
      </div>
    </div>
  );
}
