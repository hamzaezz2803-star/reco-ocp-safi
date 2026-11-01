import type { Transaction, TypeTransaction } from "@/types";
import { cleJour } from "@/lib/dates";
import { ChampSelection } from "@/components/ui/ChampSelection";
import { ChampTexte } from "@/components/ui/ChampTexte";

export interface FiltresHistorique {
  // Dates AAAA-MM-JJ incluses, ou vides.
  dateDebut: string;
  dateFin: string;
  type: TypeTransaction | "";
}

export const FILTRES_HISTORIQUE_INITIAUX: FiltresHistorique = { dateDebut: "", dateFin: "", type: "" };

const OPTIONS_TYPE = [
  { valeur: "CREDIT", libelle: "Crédits" },
  { valeur: "DEBIT", libelle: "Débits" },
];

export function periodeInvalide({ dateDebut, dateFin }: FiltresHistorique): boolean {
  return dateDebut !== "" && dateFin !== "" && dateDebut > dateFin;
}

// Compare les jours locaux : une transaction de 23 h reste sur sa journée affichée.
export function filtrerHistorique(transactions: Transaction[], filtres: FiltresHistorique): Transaction[] {
  const periodeValide = !periodeInvalide(filtres);
  return transactions.filter((transaction) => {
    const jour = cleJour(new Date(transaction.date));
    return (
      (filtres.type === "" || transaction.type === filtres.type) &&
      (!periodeValide || filtres.dateDebut === "" || jour >= filtres.dateDebut) &&
      (!periodeValide || filtres.dateFin === "" || jour <= filtres.dateFin)
    );
  });
}

interface ProprietesFiltres {
  filtres: FiltresHistorique;
  changer: (modification: Partial<FiltresHistorique>) => void;
}

export function BarreFiltresHistorique({ filtres, changer }: ProprietesFiltres) {
  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
      <ChampTexte
        id="historique-debut"
        libelle="Du"
        type="date"
        value={filtres.dateDebut}
        max={filtres.dateFin || undefined}
        onChange={(evenement) => changer({ dateDebut: evenement.target.value })}
      />
      <ChampTexte
        id="historique-fin"
        libelle="Au"
        type="date"
        value={filtres.dateFin}
        min={filtres.dateDebut || undefined}
        erreur={periodeInvalide(filtres) ? "La date de fin doit être après la date de début." : undefined}
        onChange={(evenement) => changer({ dateFin: evenement.target.value })}
      />
      <ChampSelection
        id="historique-type"
        libelle="Type"
        optionVide="Tous les types"
        options={OPTIONS_TYPE}
        value={filtres.type}
        onChange={(evenement) => changer({ type: evenement.target.value as FiltresHistorique["type"] })}
      />
    </div>
  );
}
